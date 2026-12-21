import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors } from "../../theme";

interface Props {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

export default function Button({ title, onPress, loading, disabled }: Props) {
  const off = loading || disabled;
  return (
    <Pressable style={[styles.button, off && styles.off]} onPress={onPress} disabled={off}>
      {loading ? <ActivityIndicator color={colors.text} /> : <Text style={styles.text}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: colors.accent, padding: 14, borderRadius: 8, alignItems: "center" },
  off: { opacity: 0.6 },
  text: { color: colors.text, fontWeight: "700" },
});
