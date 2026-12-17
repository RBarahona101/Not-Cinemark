import { Schema, model } from "mongoose";

const UserSchema = new Schema(
  {
    uid: { type: String, required: true, unique: true },
    email: { type: String, default: null },
    displayName: { type: String, default: "" },
  },
  { timestamps: true }
);

export default model("User", UserSchema);
