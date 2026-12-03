
import axios from "axios";
import { env } from "../config/env";
import { SupplierHotel } from "../types/hotel";

async function fetchSupplier(
  supplier: "A" | "B",
  city: string
): Promise<SupplierHotel[]> {

  const enabled =
    supplier === "A"
      ? env.supplierAEnabled
      : env.supplierBEnabled;

  if (!enabled) {
    throw new Error(`Supplier ${supplier} is disabled`);
  }

  const endpoint =
    `${env.supplierBaseUrl}/supplier${supplier}/hotels`;

  console.info(
    `[Activity] Fetching Supplier ${supplier}, city=${city}`
  );

  const response = await axios.get<SupplierHotel[]>(
    endpoint,
    {
      params: { city },
      timeout: 5000
    }
  );

  return response.data;
}

export const getSupplierAHotels = (city: string) =>
  fetchSupplier("A", city);

export const getSupplierBHotels = (city: string) =>
  fetchSupplier("B", city);
