import React from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Button from "../components/atoms/Button";
import AuthForm from "../components/organisms/AuthForm";
import { useAuth } from "../context/AuthContext";
import { colors } from "../theme";

export default function ProfileScreen() {
  const { user, profile, initializing, logout } = useAuth();

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {initializing ? (
          <ActivityIndicator size="large" color={colors.accent} />
        ) : user ? (
          <>
            <Text style={styles.name}>{profile?.displayName ?? "..."}</Text>
            <Text style={styles.email}>{user.email}</Text>
            <Button title="Log out" onPress={logout} />
          </>
        ) : (
          <AuthForm />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, justifyContent: "center", padding: 24 },
  name: { color: colors.text, fontSize: 24, fontWeight: "800", textAlign: "center" },
  email: { color: colors.text, textAlign: "center", marginTop: 6, marginBottom: 24 },
});
