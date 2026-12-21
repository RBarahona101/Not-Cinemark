import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { addFavorite, fetchFavorites, removeFavorite } from "../services/api";
import { Favorite } from "../types/user";
import { useAuth } from "./AuthContext";

interface FavoritesValue {
  favorites: Favorite[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  isFavorite: (movieId: number) => boolean;
  toggleFavorite: (favorite: Favorite) => Promise<void>;
}

const FavoritesContext = createContext<FavoritesValue | null>(null);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const uidRef = useRef(uid);
  uidRef.current = uid;
  const pending = useRef(new Set<number>());
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!uid) return;
    setLoading(true);
    setError(null);
    try {
      const list = await fetchFavorites();
      if (uidRef.current === uid) setFavorites(list);
    } catch (e: any) {
      if (uidRef.current === uid) setError(e.message);
    } finally {
      if (uidRef.current === uid) setLoading(false);
    }
  }, [uid]);

  // Cada usuario tiene su propia lista
  useEffect(() => {
    setFavorites([]);
    setError(null);
    setLoading(false);
    reload();
  }, [reload]);

  const isFavorite = (movieId: number) => favorites.some((f) => f.movieId === movieId);

  // Actualiza la pantalla de inmediato y revierte si el backend falla
  const toggleFavorite = async (favorite: Favorite) => {
    const { movieId } = favorite;
    if (!uid || pending.current.has(movieId)) return;
    pending.current.add(movieId);
    const removing = isFavorite(movieId);
    const without = (list: Favorite[]) => list.filter((f) => f.movieId !== movieId);
    setFavorites((list) => (removing ? without(list) : [favorite, ...without(list)]));
    try {
      if (removing) await removeFavorite(movieId);
      else await addFavorite(favorite);
    } catch (e) {
      if (uidRef.current === uid) {
        setFavorites((list) => (removing ? [favorite, ...without(list)] : without(list)));
      }
      throw e;
    } finally {
      pending.current.delete(movieId);
    }
  };

  return (
    <FavoritesContext.Provider
      value={{ favorites, loading, error, reload, isFavorite, toggleFavorite }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const value = useContext(FavoritesContext);
  if (!value) throw new Error("useFavorites must be used inside FavoritesProvider");
  return value;
}
