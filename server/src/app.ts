import cors from "cors";
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import { pinoHttp } from "pino-http";
import { connectDatabase } from "./config/database.js";
import { environment } from "./config/environment.js";

export const app = express();

export default app;

app.use(helmet());
app.use(cors({ origin: environment.CLIENT_ORIGIN }));
app.use(express.json());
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

app.get("/", (_request, response) => {
  response.json({
    status: "ok",
    service: "railway-ticket-api",
    health: "/api/v1/health",
  });
});

app.use("/api", async (_request, response, next) => {
  try {
    await connectDatabase(environment.MONGODB_URI);
    next();
  } catch (error) {
    console.error(
      "Database connection failed:",
      error instanceof Error ? error.name : "UnknownError",
    );
    response.status(503).json({
      status: "unavailable",
      service: "railway-ticket-api",
      error: "DATABASE_UNAVAILABLE",
    });
  }
});

app.get("/api/v1/health", (_request, response) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  response.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "unavailable",
    service: "railway-ticket-api",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  console.error(
    "Unhandled API error:",
    error instanceof Error ? error.name : "UnknownError",
  );
  response.status(500).json({
    status: "error",
    service: "railway-ticket-api",
    error: "INTERNAL_SERVER_ERROR",
  });
});
