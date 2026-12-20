import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Poster from "../atoms/Poster";
import Rating from "../atoms/Rating";
import { Movie } from "../../types/movie";
import { colors } from "../../theme";

interface Props {
  movie: Movie;
  onPress?: (movie: Movie) => void;
}

const CARD_WIDTH = 120;

export default function MovieCard({ movie, onPress }: Props) {
  return (
    <Pressable style={styles.card} onPress={() => onPress?.(movie)}>
      <View>
        <Poster path={movie.poster_path} width={CARD_WIDTH} />
        <View style={styles.badge}>
          <Rating rating={movie.vote_average} />
        </View>
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {movie.title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { width: CARD_WIDTH, marginRight: 12 },
  badge: { position: "absolute", top: 6, left: 6 },
  title: { color: colors.text, marginTop: 6, fontSize: 13, fontWeight: "600" },
});
