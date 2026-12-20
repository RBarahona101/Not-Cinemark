import { firebaseAuth } from "../src/firebase";

export const verifyIdToken = firebaseAuth.verifyIdToken as unknown as jest.Mock;
export const loginAs = (uid = "user-123", email = "test@example.com") =>
  verifyIdToken.mockResolvedValue({ uid, email });
export const authHeader = { Authorization: "Bearer valid-token" };
