
import { proxyActivities } from "@temporalio/workflow";

import type * as supplierActivities from "../activities/supplier.activities";
import type * as hotelActivities from "../activities/hotel.activities";

import { HotelOffer } from "../types/hotel";

const supplier = proxyActivities<
  typeof supplierActivities
>({
  startToCloseTimeout: "15 seconds",

  retry: {
    maximumAttempts: 3,
    initialInterval: "1 second"
  }
});

const hotel = proxyActivities<
  typeof hotelActivities
>({
  startToCloseTimeout: "15 seconds",

  retry: {
    maximumAttempts: 3,
    initialInterval: "1 second"
  }
});

export async function aggregateHotelOffers(
  city: string
): Promise<HotelOffer[]> {

  console.info(`[Workflow] Started for city=${city}`);


  const [supplierA, supplierB] = await Promise.all([
    supplier.getSupplierAHotels(city),
    supplier.getSupplierBHotels(city)
  ]);

  console.info(
    `[Workflow] Supplier A: ${supplierA.length}, Supplier B: ${supplierB.length}`
  );

 
  const offers = hotel.selectBestOffers(
    supplierA,
    supplierB
  );


  await hotel.saveHotelsToRedis(city, offers);

  console.info(
    `[Workflow] Completed with ${offers.length} unique hotels`
  );

  return offers;
}
