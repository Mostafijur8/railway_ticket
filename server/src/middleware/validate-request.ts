import type { Request, RequestHandler } from "express";
import type { ZodType } from "zod";

type RequestPart = "body" | "params" | "query";

/** Validate and replace one part of an Express request with its parsed value. */
export function validateRequest<T>(schema: ZodType<T>, part: RequestPart = "body"): RequestHandler {
  return (request, _response, next) => {
    const result = schema.safeParse(request[part]);

    if (!result.success) {
      next(new RequestValidationError(result.error.issues.map(({ path, message }) => ({
        path: path.join("."),
        message,
      }))));
      return;
    }

    // Express exposes query/params as getter-backed values. Replace the request
    // object property so handlers receive Zod's normalized/transformed data.
    Object.defineProperty(request, part, {
      configurable: true,
      enumerable: true,
      writable: true,
      value: result.data,
    });
    next();
  };
}

export class RequestValidationError extends Error {
  constructor(readonly issues: Array<{ path: string; message: string }>) {
    super("Request validation failed");
    this.name = "RequestValidationError";
  }
}

export type ValidatedRequest<T> = Request & { body: T };
