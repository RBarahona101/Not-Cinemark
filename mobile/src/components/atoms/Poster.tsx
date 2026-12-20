import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { colors } from "../../theme";
const IMAGE_BASE = "https://image.tmdb.org/t/p/w342";

interface Props {
  path: string | null;
  width?: number;
}

export default function Poster({ path, width = 120 }: Props) {
  const height = width * 1.5;
  if (!path) {
    return <View style={[styles.placeholder, { width, height }]} />;
  }
  return (
    <Image
      source={{ uri: `${IMAGE_BASE}${path}` }}
      style={[styles.image, { width, height }]}
      resizeMode="cover"
    />
  );
}

const styles = StyleSheet.create({
  image: { borderRadius: 10, backgroundColor: colors.surface },
  placeholder: { borderRadius: 10, backgroundColor: colors.surface },
});
