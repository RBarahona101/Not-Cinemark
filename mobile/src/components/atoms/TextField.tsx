import React from "react";
import { StyleSheet, TextInput, TextInputProps } from "react-native";
import { colors } from "../../theme";

export default function TextField(props: TextInputProps) {
  return <TextInput placeholderTextColor={colors.textMuted} style={styles.input} {...props} />;
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surface,
    color: colors.text,
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
  },
});
