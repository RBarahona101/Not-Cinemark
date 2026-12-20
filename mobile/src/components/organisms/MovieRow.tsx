import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import MovieCard from "../molecules/MovieCard";
import { Movie } from "../../types/movie";
import { colors } from "../../theme";

interface Props {
  title: string;
  movies: Movie[];
  onMoviePress?: (movie: Movie) => void;
}

export default function MovieRow({ title, movies, onMoviePress }: Props) {
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>{title}</Text>
      <FlatList
        data={movies}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(m) => String(m.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <MovieCard movie={item} onPress={onMoviePress} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 24 },
  heading: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
    marginLeft: 16,
    marginBottom: 10,
  },
  list: { paddingHorizontal: 16 },
});
