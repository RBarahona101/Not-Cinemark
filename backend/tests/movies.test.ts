import request from "supertest";
import { AxiosError } from "axios";
import app from "../src/app";
import * as tmdb from "../src/services/tmdb";

jest.mock("../src/services/tmdb");
const mockedTmdb = tmdb as jest.Mocked<typeof tmdb>;

const tmdbError = (status: number) =>
  new AxiosError("TMDB failed", "ERR_BAD_RESPONSE", undefined, undefined, {
    status,
    data: {},
  } as any);

describe("GET /movies/category/:name", () => {
  it.each([
    ["now-playing", "now_playing"],
    ["upcoming", "upcoming"],
    ["top-rated", "top_rated"],
  ])("maps %s to the TMDB category %s", async (name, tmdbName) => {
    mockedTmdb.getCategory.mockResolvedValue({ results: [{ id: 1, title: "Movie" }] });

    const res = await request(app).get(`/movies/category/${name}`);

    expect(res.status).toBe(200);
    expect(res.body.results).toHaveLength(1);
    expect(mockedTmdb.getCategory).toHaveBeenCalledWith(tmdbName, 1);
  });

  it("forwards a valid page number", async () => {
    mockedTmdb.getCategory.mockResolvedValue({ results: [] });
    await request(app).get("/movies/category/upcoming?page=3");
    expect(mockedTmdb.getCategory).toHaveBeenCalledWith("upcoming", 3);
  });

  it.each(["abc", "0", "-2", "999", "1.5"])("falls back to page 1 for page=%s", async (page) => {
    mockedTmdb.getCategory.mockResolvedValue({ results: [] });
    await request(app).get(`/movies/category/upcoming?page=${page}`);
    expect(mockedTmdb.getCategory).toHaveBeenCalledWith("upcoming", 1);
  });

  it("returns 404 for an unknown category without calling TMDB", async () => {
    const res = await request(app).get("/movies/category/popular");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Unknown category" });
    expect(mockedTmdb.getCategory).not.toHaveBeenCalled();
  });

  it("returns 502 when TMDB fails", async () => {
    mockedTmdb.getCategory.mockRejectedValue(tmdbError(500));
    const res = await request(app).get("/movies/category/top-rated");
    expect(res.status).toBe(502);
    expect(res.body).toEqual({ error: "Failed to fetch from TMDB" });
  });
});

describe("GET /movies/search", () => {
  it("requires the q parameter", async () => {
    const res = await request(app).get("/movies/search");
    expect(res.status).toBe(400);
    expect(mockedTmdb.searchMovies).not.toHaveBeenCalled();
  });

  it("rejects a blank query", async () => {
    const res = await request(app).get("/movies/search?q=%20%20");
    expect(res.status).toBe(400);
  });

  it("searches TMDB with the trimmed query", async () => {
    mockedTmdb.searchMovies.mockResolvedValue({ results: [{ id: 603, title: "The Matrix" }] });

    const res = await request(app).get("/movies/search?q=%20matrix%20");

    expect(res.status).toBe(200);
    expect(res.body.results[0].title).toBe("The Matrix");
    expect(mockedTmdb.searchMovies).toHaveBeenCalledWith("matrix", 1);
  });
});

describe("GET /movies/:id", () => {
  it("returns the movie details", async () => {
    mockedTmdb.getMovieDetails.mockResolvedValue({ id: 550, title: "Fight Club" });

    const res = await request(app).get("/movies/550");

    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Fight Club");
    expect(mockedTmdb.getMovieDetails).toHaveBeenCalledWith("550");
  });

  it("rejects ids that are not numbers", async () => {
    const res = await request(app).get("/movies/abc");
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Movie id must be a number" });
    expect(mockedTmdb.getMovieDetails).not.toHaveBeenCalled();
  });

  it("returns 404 when TMDB does not know the movie", async () => {
    mockedTmdb.getMovieDetails.mockRejectedValue(tmdbError(404));
    const res = await request(app).get("/movies/999999999");
    expect(res.status).toBe(404);
  });
});
