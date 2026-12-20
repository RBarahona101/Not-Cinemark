import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import MovieRow from "../components/organisms/MovieRow";
import { fetchCategory } from "../services/api";
import { Movie } from "../types/movie";
import { RootStackParamList } from "../navigation/types";
import { colors } from "../theme";

export default function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [nowPlaying, setNowPlaying] = useState<Movie[]>([]);
  const [upcoming, setUpcoming] = useState<Movie[]>([]);
  const [topRated, setTopRated] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [np, up, tr] = await Promise.all([
        fetchCategory("now-playing"),
        fetchCategory("upcoming"),
        fetchCategory("top-rated"),
      ]);
      setNowPlaying(np);
      setUpcoming(up);
      setTopRated(tr);
    } catch (e: any) {
      setError(e.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openMovie = (movie: Movie) => navigation.navigate("MovieDetail", { movieId: movie.id });

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.hint}>Loading movies...</Text>
        <Text style={styles.hintSmall}>The first load can take up to a minute while the server wakes up.</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Could not load movies</Text>
        <Text style={styles.errorDetail}>{error}</Text>
        <Pressable style={styles.button} onPress={load}>
          <Text style={styles.buttonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingVertical: 16 }}>
        <MovieRow title="Now Playing" movies={nowPlaying} onMoviePress={openMovie} />
        <MovieRow title="Upcoming" movies={upcoming} onMoviePress={openMovie} />
        <MovieRow title="Top Rated" movies={topRated} onMoviePress={openMovie} />
      </ScrollView>
    </SafeAreaView>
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
  hint: { color: colors.textMuted, marginTop: 12 },
  hintSmall: { color: colors.textMuted, marginTop: 4, fontSize: 12, textAlign: "center" },
  error: { color: colors.text, fontSize: 18, fontWeight: "700" },
  errorDetail: { color: colors.textMuted, marginTop: 6, textAlign: "center" },
  button: {
    marginTop: 16,
    backgroundColor: colors.accent,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  buttonText: { color: colors.text, fontWeight: "700" },
});
