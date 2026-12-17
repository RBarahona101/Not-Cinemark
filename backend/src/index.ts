import { config } from "./config";
import { connectDB } from "./db";
import app from "./app";

connectDB()
  .then(() => app.listen(config.port, () => console.log(`API running on port ${config.port}`)))
  .catch((err) => {
    console.error("Failed to start:", err.message);
    process.exit(1);
  });