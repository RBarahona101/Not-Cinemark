import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "../services/firebase";
import { fetchProfile, updateProfile } from "../services/api";
import { Profile } from "../types/user";

interface AuthValue {
  user: User | null;
  profile: Profile | null;
  initializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

const MESSAGES: Record<string, string> = {
  "auth/invalid-email": "That email address is not valid.",
  "auth/invalid-credential": "Wrong email or password.",
  "auth/email-already-in-use": "There is already an account with that email.",
  "auth/weak-password": "The password must have at least 6 characters.",
  "auth/network-request-failed": "No internet connection.",
  "auth/too-many-requests": "Too many attempts. Try again later.",
  "auth/operation-not-allowed": "Email/password sign-in is disabled in Firebase.",
};

const toError = (e: any) => new Error(MESSAGES[e?.code] ?? e?.message ?? "Something went wrong");

function requireAuthInstance() {
  if (!auth) throw new Error("Firebase is not configured (see src/config.ts).");
  return auth;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [initializing, setInitializing] = useState(auth !== null);
  const pendingName = useRef<string | null>(null);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setInitializing(false);
    });
  }, []);

  // Al iniciar sesión, carga (o crea) el perfil en el backend
  useEffect(() => {
    setProfile(null);
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        let p = await fetchProfile();
        const name = pendingName.current;
        pendingName.current = null;
        if (name && !cancelled) p = await updateProfile(name);
        if (!cancelled) setProfile(p);
      } catch (e) {
        console.warn("Could not load profile", e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const login = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(requireAuthInstance(), email, password);
    } catch (e) {
      throw toError(e);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    pendingName.current = name;
    try {
      await createUserWithEmailAndPassword(requireAuthInstance(), email, password);
    } catch (e) {
      pendingName.current = null;
      throw toError(e);
    }
  };

  const logout = async () => {
    if (auth) await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, profile, initializing, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
