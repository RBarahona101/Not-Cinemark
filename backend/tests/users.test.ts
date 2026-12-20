import request from "supertest";
import app from "../src/app";
import User from "../src/models/User";
import { authHeader, loginAs } from "./helpers";

describe("GET /users/me", () => {
  beforeEach(() => {
    loginAs("user-123", "test@example.com");
  });

  it("returns the profile, creating it on first use", async () => {
    const profile = { uid: "user-123", email: "test@example.com", displayName: "test" };
    const upsert = jest.spyOn(User, "findOneAndUpdate").mockResolvedValue(profile as any);

    const res = await request(app).get("/users/me").set(authHeader);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(profile);
    expect(upsert).toHaveBeenCalledWith(
      { uid: "user-123" },
      {
        $setOnInsert: { uid: "user-123", email: "test@example.com", displayName: "test" },
      },
      { upsert: true, new: true }
    );
  });
});

describe("PATCH /users/me", () => {
  beforeEach(() => {
    loginAs("user-123");
  });

  it("updates the display name, trimming whitespace", async () => {
    const update = jest
      .spyOn(User, "findOneAndUpdate")
      .mockResolvedValue({ uid: "user-123", displayName: "Test User" } as any);

    const res = await request(app)
      .patch("/users/me")
      .set(authHeader)
      .send({ displayName: "  Test User  " });

    expect(res.status).toBe(200);
    expect(res.body.displayName).toBe("Test User");
    expect(update).toHaveBeenCalledWith(
      { uid: "user-123" },
      { displayName: "Test User" },
      { new: true }
    );
  });

  it.each([
    ["an empty name", { displayName: "" }],
    ["a blank name", { displayName: "   " }],
    ["a name that is too long", { displayName: "x".repeat(51) }],
    ["a name that is not a string", { displayName: 42 }],
    ["a missing name", {}],
  ])("rejects %s with 400", async (_label, body) => {
    const update = jest.spyOn(User, "findOneAndUpdate");
    const res = await request(app).patch("/users/me").set(authHeader).send(body);
    expect(res.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });

  it("returns 404 when the profile does not exist yet", async () => {
    jest.spyOn(User, "findOneAndUpdate").mockResolvedValue(null as any);
    const res = await request(app)
      .patch("/users/me")
      .set(authHeader)
      .send({ displayName: "Test User" });
    expect(res.status).toBe(404);
  });
});
