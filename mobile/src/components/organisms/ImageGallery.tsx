import React from "react";
import { Image } from "expo-image";
import { FlatList, StyleSheet } from "react-native";
import { colors } from "../../theme";

const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";

export default function ImageGallery({ paths }: { paths: string[] }) {
  return (
    <FlatList
      data={paths}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyExtractor={(p) => p}
      renderItem={({ item }) => (
        <Image source={{ uri: `${IMAGE_BASE}${item}` }} style={styles.image} contentFit="cover" />
      )}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    width: 260,
    height: 146,
    borderRadius: 10,
    marginRight: 12,
    backgroundColor: colors.surface,
  },
});
