import "dotenv/config";

const required = ["TMDB_API_KEY", "MONGODB_URI", "FIREBASE_SERVICE_ACCOUNT"] as const;
for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing environment variable: ${key}`);
}

export const config = {
  port: Number(process.env.PORT) || 3000,
  tmdbKey: process.env.TMDB_API_KEY as string,
  mongoUri: process.env.MONGODB_URI as string,
  firebaseServiceAccount: process.env.FIREBASE_SERVICE_ACCOUNT as string,
  nodeEnv: process.env.NODE_ENV || "development",
};
