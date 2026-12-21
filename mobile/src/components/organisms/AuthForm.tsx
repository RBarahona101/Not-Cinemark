import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Button from "../atoms/Button";
import TextField from "../atoms/TextField";
import { useAuth } from "../../context/AuthContext";
import { colors } from "../../theme";

export default function AuthForm() {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password || (isRegister && !name.trim())) {
      setError("Please fill in all the fields.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      if (isRegister) await register(name.trim(), email.trim(), password);
      else await login(email.trim(), password);
    } catch (e: any) {
      setError(e.message);
      setBusy(false);
    }
  };

  const switchMode = () => {
    setIsRegister(!isRegister);
    setError(null);
  };

  return (
    <View>
      <Text style={styles.title}>{isRegister ? "Create account" : "Log in"}</Text>
      {isRegister ? (
        <TextField placeholder="Name" value={name} onChangeText={setName} maxLength={50} />
      ) : null}
      <TextField
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextField
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title={isRegister ? "Sign up" : "Log in"} onPress={submit} loading={busy} />
      <Pressable onPress={switchMode} disabled={busy}>
        <Text style={styles.link}>
          {isRegister ? "Already have an account? Log in" : "New here? Create an account"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 24, fontWeight: "800", marginBottom: 16 },
  error: { color: colors.text, backgroundColor: colors.accent, padding: 10, borderRadius: 8, marginBottom: 12 },
  link: { color: colors.text, textAlign: "center", marginTop: 18, textDecorationLine: "underline" },
});
