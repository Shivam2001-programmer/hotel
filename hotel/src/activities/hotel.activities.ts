
import { redis, cityRedisKeys } from "../infra/redis";
import { HotelOffer, SupplierHotel } from "../types/hotel";

function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

export function selectBestOffers(
  supplierA: SupplierHotel[],
  supplierB: SupplierHotel[]
): HotelOffer[] {

  const bestByName = new Map<string, HotelOffer>();

  const addOffers = (
    hotels: SupplierHotel[],
    supplier: "Supplier A" | "Supplier B"
  ) => {
    for (const hotel of hotels) {
      if (
        !hotel.name?.trim() ||
        !Number.isFinite(hotel.price) ||
        hotel.price < 0
      ) {
        console.warn(`Invalid hotel skipped: ${hotel.name}`);
        continue;
      }

      const key = normalizeName(hotel.name);

      const candidate: HotelOffer = {
        name: hotel.name.trim(),
        price: hotel.price,
        supplier,
        commissionPct: hotel.commissionPct
      };

      const existing = bestByName.get(key);

      if (!existing || candidate.price < existing.price) {
        bestByName.set(key, candidate);
      }
    }
  };

  addOffers(supplierA, "Supplier A");
  addOffers(supplierB, "Supplier B");

  return [...bestByName.values()].sort(
    (a, b) => a.price - b.price
  );
}

export async function saveHotelsToRedis(
  city: string,
  hotels: HotelOffer[]
): Promise<void> {

  const keys = cityRedisKeys(city);

  const pipeline = redis.pipeline();

  pipeline.del(keys.hotels);
  pipeline.del(keys.prices);

  for (const hotel of hotels) {
    const member = normalizeName(hotel.name);

    pipeline.hset(
      keys.hotels,
      member,
      JSON.stringify(hotel)
    );

    pipeline.zadd(
      keys.prices,
      hotel.price,
      member
    );
  }

  pipeline.expire(keys.hotels, 3600);
  pipeline.expire(keys.prices, 3600);

  const results = await pipeline.exec();

  if (!results) {
    throw new Error("Redis pipeline execution failed");
  }

  for (const [error] of results) {
    if (error) throw error;
  }

  console.info(
    `[Redis] Saved ${hotels.length} hotels for ${city}`
  );
}

export async function getHotelsFromRedis(
  city: string,
  minPrice?: number,
  maxPrice?: number
): Promise<HotelOffer[]> {

  const keys = cityRedisKeys(city);

  const min = minPrice ?? "-inf";
  const max = maxPrice ?? "+inf";

  // Redis performs the actual price filtering.
  const members = await redis.zrangebyscore(
    keys.prices,
    min,
    max
  );

  if (members.length === 0) {
    return [];
  }

  const records = await redis.hmget(
    keys.hotels,
    ...members
  );

  return records
    .filter((record): record is string => record !== null)
    .map((record) => JSON.parse(record) as HotelOffer)
    .sort((a, b) => a.price - b.price);
}
