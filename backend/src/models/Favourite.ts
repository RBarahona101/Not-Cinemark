import { Schema, model } from "mongoose";

const FavoriteSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    movieId: { type: Number, required: true },
    title: { type: String, required: true },
    posterPath: { type: String, default: null },
    voteAverage: { type: Number, default: 0 },
  },
  { timestamps: true }
);
// 1 Favourite per user per movie
FavoriteSchema.index({ userId: 1, movieId: 1 }, { unique: true });
export default model("Favorite", FavoriteSchema);
