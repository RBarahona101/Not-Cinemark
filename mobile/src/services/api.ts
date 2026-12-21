import { API_URL } from "../config";
import { Movie, MovieDetails } from "../types/movie";
import { Favorite, Profile } from "../types/user";
import { auth } from "./firebase";

export type CategoryName = "now-playing" | "upcoming" | "top-rated";

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    const res = await fetch(`${API_URL}${path}`, { ...init, signal: controller.signal });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.error ?? `Request failed (${res.status})`);
    }
    if (res.status === 204) return undefined as T;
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

// Rutas protegidas: el backend verifica el ID token de Firebase
async function authRequest<T>(path: string, method = "GET", body?: object): Promise<T> {
  const token = await auth?.currentUser?.getIdToken();
  if (!token) throw new Error("You need to log in first");
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (body) headers["Content-Type"] = "application/json";
  return request<T>(path, { method, headers, body: body ? JSON.stringify(body) : undefined });
}

export const fetchProfile = () => authRequest<Profile>("/users/me");

export const updateProfile = (displayName: string) =>
  authRequest<Profile>("/users/me", "PATCH", { displayName });

export const fetchFavorites = () => authRequest<Favorite[]>("/favorites");

export const addFavorite = (favorite: Favorite) =>
  authRequest<Favorite>("/favorites", "POST", favorite);

export const removeFavorite = (movieId: number) =>
  authRequest<void>(`/favorites/${movieId}`, "DELETE");
