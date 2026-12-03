
import { Router } from "express";
import axios from "axios";

import { env } from "../config/env";
import { redis } from "../infra/redis";

const router = Router();

async function checkSupplier(path: string) {

  try {

    await axios.get(
      `${env.supplierBaseUrl}${path}`,
      {
        params: { city: "delhi" },
        timeout: 2500
      }
    );

    return { status: "UP" as const };

  } catch (error) {

    return {
      status: "DOWN" as const,
      message:
        error instanceof Error
          ? error.message
          : "Unknown error"
    };
  }
}

router.get("/health", async (_req, res) => {

  const [
    supplierA,
    supplierB,
    redisStatus
  ] = await Promise.all([

    checkSupplier("/supplierA/hotels"),

    checkSupplier("/supplierB/hotels"),

    redis.ping()
      .then(() => "UP")
      .catch(() => "DOWN")
  ]);

  const healthy =
    supplierA.status === "UP" &&
    supplierB.status === "UP" &&
    redisStatus === "UP";

  return res.status(healthy ? 200 : 503).json({

    status: healthy ? "healthy" : "degraded",

    dependencies: {
      supplierA,
      supplierB,
      redis: redisStatus
    },

    timestamp: new Date().toISOString()
  });
});

export default router;
