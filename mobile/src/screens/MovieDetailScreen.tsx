import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import Poster from "../components/atoms/Poster";
import Rating from "../components/atoms/Rating";
import SectionTitle from "../components/atoms/SectionTitle";
import TrailerPlayer from "../components/molecules/TrailerPlayer";
import FavoriteButton from "../components/molecules/FavoriteButton";
import ImageGallery from "../components/organisms/ImageGallery";
import { fetchMovieDetails } from "../services/api";
import { MovieDetails } from "../types/movie";
import { RootStackParamList } from "../navigation/types";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "MovieDetail">;

const BACKDROP_BASE = "https://image.tmdb.org/t/p/w780";

const formatRuntime = (min: number | null) =>
  min ? `${Math.floor(min / 60)}h ${min % 60}m` : null;

export default function MovieDetailScreen({ route }: Props) {
  const { movieId } = route.params;
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setMovie(await fetchMovieDetails(movieId));
    } catch (e: any) {
      setError(e.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [movieId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (error || !movie) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Could not load this movie</Text>
        <Text style={styles.muted}>{error}</Text>
        <Pressable style={styles.button} onPress={load}>
          <Text style={styles.buttonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  const trailer =
    movie.videos.results.find((v) => v.site === "YouTube" && v.type === "Trailer") ??
    movie.videos.results.find((v) => v.site === "YouTube");
  const gallery = movie.images.backdrops.slice(0, 10).map((b) => b.file_path);
  const year = movie.release_date?.slice(0, 4);
  const runtime = formatRuntime(movie.runtime);
  const meta = [year, runtime, movie.genres.map((g) => g.name).join(", ")]
    .filter(Boolean)
    .join("  •  ");

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      {movie.backdrop_path ? (
        <Image
          source={{ uri: `${BACKDROP_BASE}${movie.backdrop_path}` }}
          style={styles.backdrop}
        />
      ) : (
        <View style={styles.backdrop} />
      )}

      <View style={styles.headerRow}>
        <Poster path={movie.poster_path} width={100} />
        <View style={styles.headerText}>
          <Text style={styles.title}>{movie.title}</Text>
          {movie.tagline ? <Text style={styles.tagline}>{movie.tagline}</Text> : null}
          <View style={{ alignSelf: "flex-start", marginTop: 8 }}>
            <Rating rating={movie.vote_average} />
          </View>
          <Text style={styles.muted}>{meta}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <FavoriteButton movie={movie} />
      </View>

      <View style={styles.section}>
        <SectionTitle>Overview</SectionTitle>
        <Text style={styles.body}>{movie.overview || "No description available."}</Text>
      </View>

      {trailer ? (
        <View style={styles.section}>
          <SectionTitle>Trailer</SectionTitle>
          <TrailerPlayer videoId={trailer.key} />
        </View>
      ) : null}

      {gallery.length > 0 ? (
        <View style={styles.section}>
          <SectionTitle>Gallery</SectionTitle>
          <ImageGallery paths={gallery} />
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  backdrop: { width: "100%", height: 200, backgroundColor: colors.surface },
  headerRow: { flexDirection: "row", paddingHorizontal: 16, marginTop: -40 },
  headerText: { flex: 1, marginLeft: 14, paddingTop: 44 },
  title: { color: colors.text, fontSize: 22, fontWeight: "800" },
  tagline: { color: colors.textMuted, fontStyle: "italic", marginTop: 2 },
  muted: { color: colors.textMuted, marginTop: 8, fontSize: 13 },
  section: { paddingHorizontal: 16, marginTop: 24 },
  body: { color: colors.text, lineHeight: 22 },
  button: {
    marginTop: 16,
    backgroundColor: colors.accent,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  buttonText: { color: colors.text, fontWeight: "700" },
});
