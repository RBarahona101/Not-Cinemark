import request from "supertest";
import app from "../src/app";
import Favorite from "../src/models/Favourite";
import { authHeader, loginAs } from "./helpers";

const fightClub = { movieId: 550, title: "Fight Club", posterPath: "/abc.jpg", voteAverage: 8.4 };

describe("GET /favorites", () => {
  it("returns only the favorites of the logged-in user", async () => {
    loginAs("user-123");
    const find = jest
      .spyOn(Favorite, "find")
      .mockReturnValue({ sort: jest.fn().mockResolvedValue([fightClub]) } as any);

    const res = await request(app).get("/favorites").set(authHeader);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([fightClub]);
    expect(find).toHaveBeenCalledWith({ userId: "user-123" });
  });

  it("queries with a different user id for a different user", async () => {
    loginAs("another-user");
    const find = jest
      .spyOn(Favorite, "find")
      .mockReturnValue({ sort: jest.fn().mockResolvedValue([]) } as any);

    const res = await request(app).get("/favorites").set(authHeader);

    expect(res.body).toEqual([]);
    expect(find).toHaveBeenCalledWith({ userId: "another-user" });
  });
});

describe("POST /favorites", () => {
  beforeEach(() => {
    loginAs("user-123");
  });

  it("saves a favorite for the logged-in user", async () => {
    const save = jest
      .spyOn(Favorite, "findOneAndUpdate")
      .mockResolvedValue({ userId: "user-123", ...fightClub } as any);

    const res = await request(app).post("/favorites").set(authHeader).send(fightClub);

    expect(res.status).toBe(201);
    expect(res.body.movieId).toBe(550);
    expect(save).toHaveBeenCalledWith(
      { userId: "user-123", movieId: 550 },
      expect.objectContaining({ userId: "user-123", title: "Fight Club" }),
      { upsert: true, new: true }
    );
  });

  it("ignores a userId sent in the body and uses the token's user", async () => {
    const save = jest.spyOn(Favorite, "findOneAndUpdate").mockResolvedValue({} as any);

    await request(app)
      .post("/favorites")
      .set(authHeader)
      .send({ ...fightClub, userId: "someone-else" });

    expect(save).toHaveBeenCalledWith(
      { userId: "user-123", movieId: 550 },
      expect.objectContaining({ userId: "user-123" }),
      expect.anything()
    );
  });

  it.each([
    ["a missing title", { movieId: 550 }],
    ["an empty title", { movieId: 550, title: "" }],
    ["a missing movieId", { title: "Fight Club" }],
    ["a movieId that is not a number", { movieId: "550", title: "Fight Club" }],
    ["an empty body", {}],
  ])("rejects %s with 400", async (_label, body) => {
    const save = jest.spyOn(Favorite, "findOneAndUpdate");
    const res = await request(app).post("/favorites").set(authHeader).send(body);
    expect(res.status).toBe(400);
    expect(save).not.toHaveBeenCalled();
  });
});

describe("DELETE /favorites/:movieId", () => {
  it("removes the favorite of the logged-in user only", async () => {
    loginAs("user-123");
    const remove = jest.spyOn(Favorite, "deleteOne").mockResolvedValue({ deletedCount: 1 } as any);

    const res = await request(app).delete("/favorites/550").set(authHeader);

    expect(res.status).toBe(204);
    expect(remove).toHaveBeenCalledWith({ userId: "user-123", movieId: 550 });
  });
});
