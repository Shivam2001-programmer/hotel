
import express, {
  NextFunction,
  Request,
  Response
} from "express";

import hotelRoutes from "./routes/hotel.routes";
import supplierRoutes from "./routes/supplier.routes";
import healthRoutes from "./routes/health.routes";

export const app = express();

app.use(express.json());

app.use(hotelRoutes);
app.use(supplierRoutes);
app.use(healthRoutes);


app.use((_req, res) => {
  res.status(404).json({
    error: "Route not found"
  });
});


app.use((
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {

  console.error("[API] Request failed:", error);

  res.status(500).json({
    error: "Internal server error",
    message:
      error instanceof Error
        ? error.message
        : "Unknown error"
  });
});
