import { z } from "zod";
import { randomBytes } from "node:crypto";

const environmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_ORIGIN: z.string().url().default("http://localhost:3000"),
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must contain at least 32 characters").optional(),
  JWT_EXPIRES_IN: z.coerce.number().int().positive().max(86_400).default(900),
}).superRefine((value, context) => {
  if (value.NODE_ENV === "production" && !value.JWT_SECRET) {
    context.addIssue({ code: "custom", path: ["JWT_SECRET"], message: "JWT_SECRET is required in production" });
  }
});

const parsedEnvironment = environmentSchema.parse(process.env);
export const environment = {
  ...parsedEnvironment,
  // Local development can run without editing .env. Tokens expire when the
  // server restarts unless a stable development secret is configured.
  JWT_SECRET: parsedEnvironment.JWT_SECRET ?? randomBytes(32).toString("base64url"),
};
