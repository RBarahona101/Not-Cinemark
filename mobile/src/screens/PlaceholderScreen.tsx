import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme";

export default function PlaceholderScreen({ name }: { name: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{name} (Not Available)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { color: colors.textMuted, fontSize: 16 },
});
