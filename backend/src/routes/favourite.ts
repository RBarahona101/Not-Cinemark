import { Router } from "express";
import Favorite from "../models/Favourite";
import { AuthedRequest, requireAuth } from "../middleware/auth";
import { HttpError } from "../middleware/errorHandler";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthedRequest;
    res.json(await Favorite.find({ userId }).sort({ createdAt: -1 }));
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthedRequest;
    const { movieId, title, posterPath, voteAverage } = req.body ?? {};
    if (!Number.isInteger(movieId) || typeof title !== "string" || !title) {
      throw new HttpError(400, "movieId (number) and title (string) are required");
    }
    const favorite = await Favorite.findOneAndUpdate(
      { userId, movieId },
      { userId, movieId, title, posterPath, voteAverage },
      { upsert: true, new: true }
    );
    res.status(201).json(favorite);
  })
);

router.delete(
  "/:movieId",
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthedRequest;
    await Favorite.deleteOne({ userId, movieId: Number(req.params.movieId) });
    res.status(204).end();
  })
);

export default router;