
import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT ?? 3000),

  temporalAddress:
    process.env.TEMPORAL_ADDRESS ?? "localhost:7233",

  temporalNamespace:
    process.env.TEMPORAL_NAMESPACE ?? "default",

  temporalTaskQueue:
    process.env.TEMPORAL_TASK_QUEUE ?? "hotel-offer-task-queue",

  redisUrl:
    process.env.REDIS_URL ?? "redis://localhost:6379",

  supplierBaseUrl:
    process.env.SUPPLIER_BASE_URL ?? "http://localhost:3000",

  supplierAEnabled:
    process.env.SUPPLIER_A_ENABLED !== "false",

  supplierBEnabled:
    process.env.SUPPLIER_B_ENABLED !== "false"
};
