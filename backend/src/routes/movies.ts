import { Router } from "express";
import { getCategory, getMovieDetails, searchMovies } from "../services/tmdb";
import { asyncHandler } from "../utils/asyncHandler";
import { HttpError } from "../middleware/errorHandler";

const router = Router();

const CATEGORIES: Record<string, string> = {
  "now-playing": "now_playing",
  upcoming: "upcoming",
  "top-rated": "top_rated",
};

const parsePage = (value: unknown) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 500 ? n : 1;
};

router.get(
  "/category/:name",
  asyncHandler(async (req, res) => {
    const category = CATEGORIES[req.params.name];
    if (!category) throw new HttpError(404, "Unknown category");
    res.json(await getCategory(category, parsePage(req.query.page)));
  })
);

router.get(
  "/search",
  asyncHandler(async (req, res) => {
    const q = String(req.query.q ?? "").trim();
    if (!q) throw new HttpError(400, "Query parameter q is required");
    res.json(await searchMovies(q, parsePage(req.query.page)));
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!/^\d+$/.test(req.params.id)) throw new HttpError(400, "Movie id must be a number");
    res.json(await getMovieDetails(req.params.id));
  })
);
export default router;