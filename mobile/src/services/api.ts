import { API_URL } from "../config";
import { Movie, MovieDetails } from "../types/movie";

export type CategoryName = "now-playing" | "upcoming" | "top-rated";

async function request<T>(path: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    const res = await fetch(`${API_URL}${path}`, { signal: controller.signal });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchCategory(name: CategoryName, page = 1): Promise<Movie[]> {
  const data = await request<{ results: Movie[] }>(`/movies/category/${name}?page=${page}`);
  return data.results;
}

export function fetchMovieDetails(id: number): Promise<MovieDetails> {
  return request<MovieDetails>(`/movies/${id}`);
}
