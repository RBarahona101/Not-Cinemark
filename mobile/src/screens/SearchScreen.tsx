import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Button from "../components/atoms/Button";
import TextField from "../components/atoms/TextField";
import MovieListItem from "../components/molecules/MovieListItem";
import { RootStackParamList } from "../navigation/types";
import { searchMovies } from "../services/api";
import { colors } from "../theme";
import { Movie } from "../types/movie";

export default function SearchScreen() {
  const [text, setText] = useState("");
  const query = text.trim();

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.heading}>Search</Text>
      <TextField
        accessibilityLabel="Search movies by title"
        placeholder="Search movies by title"
        value={text}
        onChangeText={setText}
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      {query ? <SearchResults key={query} query={query} /> : null}
    </SafeAreaView>
  );
}

function SearchResults({ query }: { query: string }) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [movies, setMovies] = useState<Movie[] | null>(null);
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(async () => {
      try {
        const { data, saved } = await searchMovies(query, signal);
        if (!signal.aborted) {
          setMovies(data);
          setSaved(saved);
        }
      } catch {
        if (!signal.aborted) setFailed(true);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, attempt]);

  if (failed) {
    return (
      <View>
        <Text style={styles.message}>Could not load movies.</Text>
        <Button
          title="Retry"
          onPress={() => {
            setFailed(false);
            setAttempt((value) => value + 1);
          }}
        />
      </View>
    );
  }

  if (!movies) return <ActivityIndicator color={colors.accent} accessibilityLabel="Searching" />;

  return (
    <FlatList
      data={movies}
      keyExtractor={(movie) => String(movie.id)}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      ListHeaderComponent={
        saved && movies.length > 0 ? <Text style={styles.message}>Showing saved movies.</Text> : undefined
      }
      ListEmptyComponent={
        <Text style={styles.message}>
          {saved ? "No saved movies match" : "No movies found for"} “{query}”.
        </Text>
      }
      renderItem={({ item }) => (
        <MovieListItem
          title={item.title}
          year={item.release_date?.slice(0, 4)}
          posterPath={item.poster_path}
          rating={item.vote_average}
          onPress={() => navigation.navigate("MovieDetail", { movieId: item.id })}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 16 },
  heading: { color: colors.text, fontSize: 24, fontWeight: "800", marginVertical: 16 },
  message: { color: colors.text, textAlign: "center", margin: 24 },
});
