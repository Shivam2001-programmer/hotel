
import {
  Router,
  Request,
  Response,
  NextFunction
} from "express";

import { z } from "zod";

import { getTemporalClient } from "../infra/temporal";
import { env } from "../config/env";
import { getHotelsFromRedis } from "../activities/hotel.activities";

const router = Router();

const querySchema = z.object({
  city: z.string().trim().min(1),

  minPrice: z.coerce.number()
    .finite()
    .nonnegative()
    .optional(),

  maxPrice: z.coerce.number()
    .finite()
    .nonnegative()
    .optional()

}).refine(
  query =>
    query.minPrice === undefined ||
    query.maxPrice === undefined ||
    query.minPrice <= query.maxPrice,
  {
    message: "minPrice must be <= maxPrice"
  }
);

router.get(
  "/api/hotels",
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {

    try {

      const parsed = querySchema.safeParse(req.query);

      if (!parsed.success) {
        return res.status(400).json({
          error: "Invalid query parameters",
          details: parsed.error.flatten()
        });
      }

      const {
        city,
        minPrice,
        maxPrice
      } = parsed.data;

      const client = await getTemporalClient();

      const workflowId =
        `hotel-offers-${city.toLowerCase()}-${Date.now()}`;

      const handle = await client.workflow.start(
        "aggregateHotelOffers",
        {
          taskQueue: env.temporalTaskQueue,
          workflowId,
          args: [city.toLowerCase()]
        }
      );

    
      await handle.result();

  
      const hotels = await getHotelsFromRedis(
        city,
        minPrice,
        maxPrice
      );

      return res.status(200).json(hotels);

    } catch (error) {
      next(error);
    }
  }
);

export default router;
