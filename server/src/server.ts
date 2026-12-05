import "dotenv/config";
import { app } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { environment } from "./config/environment.js";
import { expireStaleBookings } from "./modules/bookings/booking.service.js";

export default app;

async function startServer(): Promise<void> {
  await connectDatabase(environment.MONGODB_URI);

  const expiryTimer = setInterval(() => {
    expireStaleBookings().catch((error: unknown) => {
      console.error("Failed to expire stale bookings:", error instanceof Error ? error.message : error);
    });
  }, 60_000);
  expiryTimer.unref();

  expireStaleBookings().catch((error: unknown) => {
    console.error("Failed to expire stale bookings:", error instanceof Error ? error.message : error);
  });

  app.listen(environment.PORT, () => {
    console.info(`Railway Ticket API listening on port ${environment.PORT}`);
  });
}

if (process.env.VERCEL !== "1") {
  startServer().catch((error: unknown) => {
    console.error(
      "Failed to start the API server:",
      error instanceof Error ? error.name : "UnknownError",
    );
    process.exitCode = 1;
  });
}
