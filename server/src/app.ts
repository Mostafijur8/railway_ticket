import cors from "cors";
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import { pinoHttp } from "pino-http";
import { connectDatabase } from "./config/database.js";
import { environment } from "./config/environment.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { adminRouter } from "./modules/admin/admin.routes.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { betterAuthInstance } from "./modules/auth/auth.better.js";
import { toNodeHandler } from "better-auth/node";

export const app = express();

export default app;

app.use(helmet());
app.use(cors({ origin: environment.CLIENT_ORIGINS, credentials: true }));
app.use(
  pinoHttp({
    redact: {
      paths: [
        "req.headers['authorization']",
        "req.headers['cookie']",
        "req.headers['x-api-key']",
        "res.headers['set-cookie']",
      ],
      censor: "[REDACTED]",
    },
  }),
);

app.all("/api/auth/*splat", toNodeHandler(betterAuthInstance.handler));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_request, response) => {
  response.json({
    status: "ok",
    service: "railway-ticket-api",
    health: "/api/v1/health",
  });
});

app.use("/api", async (request, response, next) => {
  try {
    await connectDatabase(environment.MONGODB_URI);
    next();
  } catch (error) {
    request.log.error({ err: error }, "Database connection failed");
    response.status(503).json({
      status: "unavailable",
      service: "railway-ticket-api",
      error: { code: "DATABASE_UNAVAILABLE", message: "The service is temporarily unavailable" },
    });
  }
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/admin", adminRouter);

app.get("/api/v1/health", (_request, response) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  response.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "unavailable",
    service: "railway-ticket-api",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

app.use(notFoundHandler);
app.use(errorHandler);
