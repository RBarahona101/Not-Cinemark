import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../../theme";

export default function Rating({ rating }: { rating: number }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.text}>★ {rating.toFixed(1)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: "rgba(0,0,0,0.75)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  text: { color: colors.star, fontSize: 12, fontWeight: "700" },
});
