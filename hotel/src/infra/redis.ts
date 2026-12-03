
import Redis from "ioredis";
import { env } from "../config/env";

export const redis = new Redis(env.redisUrl, {
  maxRetriesPerRequest: 3,
  lazyConnect: false
});

redis.on("error", (error) => {
  console.error("[Redis] Connection error:", error.message);
});

export function cityRedisKeys(city: string) {
  const normalizedCity = city.trim().toLowerCase();

  return {
    hotels: `hotels:${normalizedCity}:data`,
    prices: `hotels:${normalizedCity}:prices`
  };
}
