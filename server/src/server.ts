import "dotenv/config";
import { app } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { environment } from "./config/environment.js";

async function startServer(): Promise<void> {
  await connectDatabase(environment.MONGODB_URI);

  app.listen(environment.PORT, () => {
    console.info(`Railway Ticket API listening on port ${environment.PORT}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("Failed to start the API server:", error);
  process.exitCode = 1;
});
