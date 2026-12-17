import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { config } from "./config";

let serviceAccount;
try {
  serviceAccount = JSON.parse(config.firebaseServiceAccount);
} catch {
  throw new Error("FIREBASE_SERVICE_ACCOUNT is not valid JSON (it must be on a single line)");
}

if (getApps().length === 0) {
  initializeApp({ credential: cert(serviceAccount) });
}

export const firebaseAuth = getAuth();
