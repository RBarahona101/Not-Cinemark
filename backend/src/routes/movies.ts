import { Router } from "express";
import { getCategory, getMovieDetails } from "../services/tmdb";

const router = Router();

const CATEGORIES: Record<string, string> = {
  "now-playing": "now_playing",
  upcoming: "upcoming",
  "top-rated": "top_rated",
};

router.get("/category/:name", async (req, res) => {
  const category = CATEGORIES[req.params.name];
  if (!category) return res.status(404).json({ error: "Unknown category" });
  try {
    const page = Number(req.query.page) || 1;
    res.json(await getCategory(category, page));
  } catch (err: any) {
    console.error("TMDB error:",
      err.response?.status,
      err.response?.data || err.message,
    );
    res.status(502).json({ error: "Failed to fetch from TMDB" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    res.json(await getMovieDetails(req.params.id));
  } catch (err: any) {
    console.error(
      "TMDB error:",
      err.response?.status,
      err.response?.data || err.message,
    );
    res.status(502).json({ error: "Failed to fetch from TMDB" });
  }
});

export default router;
