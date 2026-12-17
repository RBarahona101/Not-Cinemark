import { Router } from "express";
import User from "../models/User";
import { AuthedRequest, requireAuth } from "../middleware/auth";
import { HttpError } from "../middleware/errorHandler";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
router.use(requireAuth);
router.get(
  "/me",
  asyncHandler(async (req, res) => {
    const { userId, email } = req as AuthedRequest;
    const user = await User.findOneAndUpdate(
      { uid: userId },
      { $setOnInsert: { uid: userId, email: email ?? null, displayName: email?.split("@")[0] ?? "" } },
      { upsert: true, new: true }
    );
    res.json(user);
  })
);

router.patch(
  "/me",
  asyncHandler(async (req, res) => {
    const { userId } = req as AuthedRequest;
    const { displayName } = req.body ?? {};
    if (typeof displayName !== "string" || !displayName.trim() || displayName.length > 50) {
      throw new HttpError(400, "displayName must be a non-empty string of at most 50 characters");
    }
    const user = await User.findOneAndUpdate(
      { uid: userId },
      { displayName: displayName.trim() },
      { new: true }
    );
    if (!user) throw new HttpError(404, "Profile not found. Call GET /users/me first");
    res.json(user);
  })
);

export default router;
