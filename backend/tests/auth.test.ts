import request from "supertest";
import app from "../src/app";
import Favorite from "../src/models/Favourite";
import { authHeader, loginAs, verifyIdToken } from "./helpers";

describe("authentication middleware", () => {
  it("rejects requests without an Authorization header", async () => {
    const res = await request(app).get("/favorites");
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Missing Bearer token" });
  });

  it("rejects a scheme other than Bearer", async () => {
    const res = await request(app).get("/favorites").set("Authorization", "Basic abc123");
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Missing Bearer token" });
  });

  it("rejects a token that Firebase refuses", async () => {
    verifyIdToken.mockRejectedValue(new Error("token expired"));
    const res = await request(app).get("/favorites").set(authHeader);
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Invalid or expired token" });
  });

  it("protects the users routes too", async () => {
    const res = await request(app).get("/users/me");
    expect(res.status).toBe(401);
  });

  it("lets a valid token through and verifies exactly that token", async () => {
    loginAs();
    jest.spyOn(Favorite, "find").mockReturnValue({ sort: jest.fn().mockResolvedValue([]) } as any);

    const res = await request(app).get("/favorites").set("Authorization", "Bearer my-token");

    expect(res.status).toBe(200);
    expect(verifyIdToken).toHaveBeenCalledWith("my-token");
  });

  it("does not protect the public movie routes", async () => {
    const res = await request(app).get("/movies/abc");
    expect(res.status).toBe(400);
  });
});
