import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Poster from "../atoms/Poster";
import Rating from "../atoms/Rating";
import { colors } from "../../theme";

interface Props {
  title: string;
  posterPath: string | null;
  rating: number;
  year?: string;
  onPress: () => void;
}

export default function MovieListItem({ title, posterPath, rating, year, onPress }: Props) {
  return (
    <Pressable style={styles.row} onPress={onPress} accessibilityRole="button">
      <Poster path={posterPath} width={70} />
      <View style={styles.info}>
        <Text style={styles.title}>{title}{year ? ` (${year})` : ""}</Text>
        <View style={styles.rating}>
          <Rating rating={rating} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", marginBottom: 12 },
  info: { flex: 1, marginLeft: 14, justifyContent: "center" },
  title: { color: colors.text, fontSize: 16, fontWeight: "700" },
  rating: { alignSelf: "flex-start", marginTop: 8 },
});
