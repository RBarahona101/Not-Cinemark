import { NextFunction, Request, Response } from "express";
import { isAxiosError } from "axios";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: "Route not found" });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (isAxiosError(err)) {
    console.error("TMDB error:", err.response?.status, err.response?.data || err.message);
    if (err.response?.status === 404) return res.status(404).json({ error: "Not found" });
    return res.status(502).json({ error: "Failed to fetch from TMDB" });
  }
  console.error("Unexpected error:", err);
  res.status(500).json({ error: "Internal server error" });
}
