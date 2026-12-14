import "dotenv/config";
import express from "express";
import cors from "cors";
import movies from "./routes/movies";
import favourites from "./routes/favourite";
import { connectDB } from "./db";
import mongoose from "mongoose";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) =>
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" })
);
app.use("/movies", movies);
app.use("/favourites", favourites);

const port = process.env.PORT || 3000;
connectDB()
  .then(() => app.listen(port, () => console.log(`API running on port ${port}`)))
  .catch((err) => {
    console.error("Failed to start:", err.message);
    process.exit(1);
  });
