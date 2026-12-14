import axios from "axios";
import { config } from "../config";

const isToken = config.tmdbKey.startsWith("eyJ");

const client = axios.create({
  baseURL: "https://api.themoviedb.org/3",
  timeout: 10000,
  headers: isToken ? { Authorization: `Bearer ${config.tmdbKey}` } : {},
  params: isToken ? { language: "en-US" } : { api_key: config.tmdbKey, language: "en-US" },
});

export async function getCategory(category: string, page: number) {
  const { data } = await client.get(`/movie/${category}`, { params: { page } });
  return data;
}

export async function searchMovies(query: string, page: number) {
  const { data } = await client.get("/search/movie", { params: { query, page } });
  return data;
}

export async function getMovieDetails(id: string) {
  // Details + Trailers + Images
  const { data } = await client.get(`/movie/${id}`, {
    params: { append_to_response: "videos,images", include_image_language: "en,null" },
  });
  return data;
}