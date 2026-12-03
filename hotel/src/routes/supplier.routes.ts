
import { Router, Request, Response } from "express";

import {
  supplierAHotels,
  supplierBHotels
} from "../data/mockHotels";

const router = Router();

router.get(
  "/supplierA/hotels",
  (req: Request, res: Response) => {

    const city = String(req.query.city ?? "")
      .trim()
      .toLowerCase();

    if (!city) {
      return res.status(400).json({
        error: "city query parameter is required"
      });
    }

    const hotels = supplierAHotels.filter(
      hotel => hotel.city === city
    );

    return res.json(hotels);
  }
);

router.get(
  "/supplierB/hotels",
  (req: Request, res: Response) => {

    const city = String(req.query.city ?? "")
      .trim()
      .toLowerCase();

    if (!city) {
      return res.status(400).json({
        error: "city query parameter is required"
      });
    }

    const hotels = supplierBHotels.filter(
      hotel => hotel.city === city
    );

    return res.json(hotels);
  }
);

export default router;
