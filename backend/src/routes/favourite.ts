import { Router } from "express";
import Favourite from "../models/Favourite";

const router = Router();
const getUserId = (req: any): string | undefined => req.header("x-user-id");

router.get("/", async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Missing x-user-id header" });
  try {
    const favorites = await Favourite.find({ userId }).sort({ createdAt: -1 });
    res.json(favorites);
  } catch (err: any) {
    console.error(err.message);
    res.status(500).json({ error: "Database error" });
  }
});

router.post("/", async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Missing x-user-id header" });
  const { movieId, title, posterPath, voteAverage } = req.body;
  if (!movieId || !title) return res.status(400).json({ error: "movieId and title are required" });
  try {
    const favorite = await Favourite.findOneAndUpdate(
      { userId, movieId },
      { userId, movieId, title, posterPath, voteAverage },
      { upsert: true, new: true }
    );
    res.status(201).json(favorite);
  } catch (err: any) {
    console.error(err.message);
    res.status(500).json({ error: "Database error" });
  }
});

router.delete("/:movieId", async (req, res) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Missing x-user-id header" });
  try {
    await Favourite.deleteOne({ userId, movieId: Number(req.params.movieId) });
    res.status(204).end();
  } catch (err: any) {
    console.error(err.message);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;