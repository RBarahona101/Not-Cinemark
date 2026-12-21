import NetInfo from "@react-native-community/netinfo";
import { API_URL } from "../config";
import { Movie, MovieDetails } from "../types/movie";
import { Favorite, Profile } from "../types/user";
import { auth } from "./firebase";

import {
  CategoryName,
  normalizeTitle,
  readCategory,
  recentDetails,
  recentSearch,
  saveCategory,
  savedMovies,
} from "./movieCache";

interface MovieResponse<T> {
  data: T;
  saved: boolean;
}

async function withOfflineFallback<T>(
  online: () => Promise<T>,
  offline: () => Promise<T | null>,
  signal?: AbortSignal
): Promise<MovieResponse<T>> {
  try {
    const connection = await NetInfo.fetch().catch(() => null);
    if (signal?.aborted) throw new Error("Search cancelled.");
    if (connection?.isConnected === false || connection?.isInternetReachable === false) {
      throw new Error("Connect to the internet to load this content for the first time.");
    }
    return { data: await online(), saved: false };
  } catch (error) {
    if (signal?.aborted) throw error;
    const data = await offline();
    if (data === null) throw error;
    return { data, saved: true };
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (init.signal?.aborted) abort();
  init.signal?.addEventListener("abort", abort);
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
    init.signal?.removeEventListener("abort", abort);
  }
}

export function fetchCategory(name: CategoryName) {
  return withOfflineFallback(
    async () => {
      const { results } = await request<{ results: Movie[] }>(`/movies/category/${name}?page=1`);
      await saveCategory(name, results);
      return results;
    },
    () => readCategory(name)
  );
}

export function searchMovies(query: string, signal: AbortSignal) {
  return withOfflineFallback(
    async () => {
      const { results } = await request<{ results: Movie[] }>(
        `/movies/search?q=${encodeURIComponent(query)}`,
        { signal }
      );
      if (!signal.aborted) await recentSearch.save(results);
      return results;
    },
    async () => {
      const normalized = normalizeTitle(query);
      return (await savedMovies()).filter((movie) =>
        normalizeTitle(movie.title).includes(normalized)
      );
    },
    signal
  );
}

export function fetchMovieDetails(id: number) {
  return withOfflineFallback(
    async () => {
      const movie = await request<MovieDetails>(`/movies/${id}`);
      await recentDetails.save([movie]);
      return movie;
    },
    async () => {
      const details = (await recentDetails.load()).find((movie) => movie.id === id);
      if (details) return details;

      const movie = (await savedMovies()).find((item) => item.id === id);
      if (!movie) return null;
      return {
        ...movie,
        backdrop_path: null,
        runtime: null,
        tagline: "",
        genres: [],
        videos: { results: [] },
        images: { backdrops: [] },
      };
    }
  );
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
