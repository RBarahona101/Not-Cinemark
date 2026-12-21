import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import * as FirebaseAuth from "firebase/auth";
import { FIREBASE_API_KEY, FIREBASE_PROJECT_ID } from "../config";

// getReactNativePersistence existe en el build de React Native, pero no en los tipos públicos
const { getReactNativePersistence } = FirebaseAuth as unknown as {
  getReactNativePersistence: (storage: typeof AsyncStorage) => FirebaseAuth.Persistence;
};

function createAuth(): FirebaseAuth.Auth | null {
  if (!FIREBASE_API_KEY || FIREBASE_API_KEY === "PEGAR_WEB_API_KEY") return null;
  const app = initializeApp({
    apiKey: FIREBASE_API_KEY,
    authDomain: `${FIREBASE_PROJECT_ID}.firebaseapp.com`,
    projectId: FIREBASE_PROJECT_ID,
  });
  try {
    return FirebaseAuth.initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    return FirebaseAuth.getAuth(app);
  }
}

// null si falta la API key: el resto de la app sigue funcionando
export const auth = createAuth();
