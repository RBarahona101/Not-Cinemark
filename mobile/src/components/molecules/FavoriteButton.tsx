import React from "react";
import { Alert } from "react-native";
import Button from "../atoms/Button";
import { useAuth } from "../../context/AuthContext";
import { useFavorites } from "../../context/FavoritesContext";
import { MovieDetails } from "../../types/movie";

export default function FavoriteButton({ movie }: { movie: MovieDetails }) {
  const { user } = useAuth();
  const { isFavorite, toggleFavorite, loading } = useFavorites();
  const saved = isFavorite(movie.id);

  const onPress = async () => {
    if (!user) {
      Alert.alert("Log in required", "Log in from the Profile tab to save favorites.");
      return;
    }
    try {
      await toggleFavorite({
        movieId: movie.id,
        title: movie.title,
        posterPath: movie.poster_path,
        voteAverage: movie.vote_average,
      });
    } catch (e: any) {
      Alert.alert("Could not update favorites", e.message);
    }
  };

  return (
    <Button
      title={saved ? "♥ Remove from favorites" : "♡ Add to favorites"}
      onPress={onPress}
      disabled={loading}
    />
  );
}
