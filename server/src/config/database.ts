import mongoose from "mongoose";

let connectionAttempt: Promise<void> | undefined;

export async function connectDatabase(uri: string): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!connectionAttempt) {
    connectionAttempt = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 10_000 })
      .then(() => {
        console.info("MongoDB connection established");
      })
      .finally(() => {
        connectionAttempt = undefined;
      });
  }

  await connectionAttempt;
}
