import React, { useEffect, useState } from "react";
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
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [np, up, tr] = await Promise.allSettled([
          fetchCategory("now-playing"),
          fetchCategory("upcoming"),
          fetchCategory("top-rated"),
        ]);
        if (!active) return;
        if (np.status === "rejected" && up.status === "rejected" && tr.status === "rejected") {
          throw np.reason;
        }
        setNowPlaying(np.status === "fulfilled" ? np.value.data : []);
        setUpcoming(up.status === "fulfilled" ? up.value.data : []);
        setTopRated(tr.status === "fulfilled" ? tr.value.data : []);
        setSaved([np, up, tr].some((result) => result.status === "rejected" || result.value.saved));
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Something went wrong");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [attempt]);

  const refresh = () => {
    setLoading(true);
    setError(null);
    setAttempt((value) => value + 1);
  };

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
        <Pressable style={styles.button} onPress={refresh}>
          <Text style={styles.buttonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingVertical: 16 }}>
        {saved ? (
          <View style={styles.saved}>
            <Text style={styles.hintSmall}>Showing available movies from your saved catalog.</Text>
            <Pressable style={styles.button} onPress={refresh}>
              <Text style={styles.buttonText}>Refresh</Text>
            </Pressable>
          </View>
        ) : null}
        <MovieRow title="Now Playing" movies={nowPlaying} onMoviePress={openMovie} />
        <MovieRow title="Upcoming" movies={upcoming} onMoviePress={openMovie} />
        <MovieRow title="Top Rated" movies={topRated} onMoviePress={openMovie} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  saved: { alignItems: "center", paddingHorizontal: 16, marginBottom: 16 },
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
