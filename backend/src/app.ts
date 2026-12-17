import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import movies from "./routes/movies";
import favorites from "./routes/favourite";
import users from "./routes/users";
import { errorHandler, notFound } from "./middleware/errorHandler";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) =>
  res.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  })
);

app.use("/movies", movies);
app.use("/users", users);
app.use("/favorites", favorites);

app.use(notFound);
app.use(errorHandler);

export default app;
