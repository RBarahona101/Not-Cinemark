import AsyncStorage from "@react-native-async-storage/async-storage";
import { Movie, MovieDetails } from "../types/movie";

const PREFIX = "not-cinemark:movies:v1:";
const CATEGORIES = ["now-playing", "upcoming", "top-rated"] as const;
export type CategoryName = (typeof CATEGORIES)[number];

async function read<T>(key: string): Promise<T | null> {
  try {
    const value = await AsyncStorage.getItem(PREFIX + key);
    return value === null ? null : (JSON.parse(value) as T);
  } catch {
    return null;
  }
}

async function write<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage may be full or unavailable. Keep the online experience working.
  }
}

function recentMovies<T extends Movie>(key: string, limit: number) {
  let pending = Promise.resolve();
  const load = async () => (await read<T[]>(key)) ?? [];

  return {
    load,
    save(movies: T[]) {
      pending = pending.then(async () => {
        const unique = new Map<number, T>();
        for (const movie of [...movies, ...(await load())]) {
          if (!unique.has(movie.id)) unique.set(movie.id, movie);
        }
        await write(key, Array.from(unique.values()).slice(0, limit));
      });
      return pending;
    },
  };
}

export const recentSearch = recentMovies<Movie>("search", 200);
export const recentDetails = recentMovies<MovieDetails>("details", 40);
export const readCategory = (name: CategoryName) => read<Movie[]>(name);
export const saveCategory = (name: CategoryName, movies: Movie[]) => write(name, movies);

export async function savedMovies(): Promise<Movie[]> {
  const lists = await Promise.all([
    ...CATEGORIES.map(readCategory),
    recentSearch.load(),
    recentDetails.load(),
  ]);
  const unique = new Map<number, Movie>();
  for (const movie of lists.flatMap((list) => list ?? [])) unique.set(movie.id, movie);
  return Array.from(unique.values());
}

export function normalizeTitle(title: string): string {
  return title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}
