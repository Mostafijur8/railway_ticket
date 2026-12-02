import cors from "cors";
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import { pinoHttp } from "pino-http";
import { environment } from "./config/environment.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: environment.CLIENT_ORIGIN }));
app.use(express.json());
app.use(pinoHttp());

app.get("/api/v1/health", (_request, response) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  response.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "unavailable",
    service: "railway-ticket-api",
    database: databaseConnected ? "connected" : "disconnected",
  });
});
