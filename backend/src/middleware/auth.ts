import { NextFunction, Request, Response } from "express";
import { firebaseAuth } from "../firebase";
import { HttpError } from "./errorHandler";

export interface AuthedRequest extends Request {
  userId: string;
  email?: string;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const [scheme, token] = (req.header("authorization") || "").split(" ");
    if (scheme !== "Bearer" || !token) throw new HttpError(401, "Missing Bearer token");
    let decoded;
    try {
      decoded = await firebaseAuth.verifyIdToken(token);
    } catch {
      throw new HttpError(401, "Invalid or expired token");
    }
    const authed = req as AuthedRequest;
    authed.userId = decoded.uid;
    authed.email = decoded.email;
    next();
  } catch (err) {
    next(err);
  }
}
