import type { ErrorRequestHandler, RequestHandler } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { RequestValidationError } from "./validate-request.js";
import { ServiceError } from "../utils/service-error.js";

export const notFoundHandler: RequestHandler = (request, response) => {
  response.status(404).json({
    status: "error",
    error: { code: "NOT_FOUND", message: `No route found for ${request.method} ${request.path}` },
  });
};

export const errorHandler: ErrorRequestHandler = (error: unknown, request, response, _next) => {
  if (response.headersSent) return;

  if (error instanceof ServiceError) {
    response.status(error.statusCode).json({
      status: "error",
      error: { code: error.code, message: error.message },
    });
    return;
  }

  if (error instanceof RequestValidationError || error instanceof ZodError) {
    const issues = error instanceof RequestValidationError
      ? error.issues
      : error.issues.map(({ path, message }) => ({ path: path.join("."), message }));
    response.status(400).json({
      status: "error",
      error: { code: "VALIDATION_ERROR", message: "Request validation failed", issues },
    });
    return;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    response.status(400).json({
      status: "error",
      error: { code: "VALIDATION_ERROR", message: "Data validation failed" },
    });
    return;
  }

  if (error instanceof mongoose.Error.CastError) {
    response.status(400).json({
      status: "error",
      error: { code: "INVALID_ID", message: "A supplied identifier is invalid" },
    });
    return;
  }

  if (isDuplicateKeyError(error)) {
    response.status(409).json({
      status: "error",
      error: { code: "DUPLICATE_RESOURCE", message: "A record with this value already exists" },
    });
    return;
  }

  if (error instanceof SyntaxError && "body" in error) {
    response.status(400).json({
      status: "error",
      error: { code: "INVALID_JSON", message: "Request body must contain valid JSON" },
    });
    return;
  }

  request.log.error({ err: error }, "Unhandled API error");
  response.status(500).json({
    status: "error",
    error: { code: "INTERNAL_SERVER_ERROR", message: "An unexpected error occurred" },
  });
};

function isDuplicateKeyError(error: unknown): error is { code: number } {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}
