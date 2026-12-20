process.env.TMDB_API_KEY = "test-tmdb-key";
process.env.MONGODB_URI = "mongodb://localhost:27017/cinema-test";
process.env.FIREBASE_SERVICE_ACCOUNT = "{}";


jest.mock("../src/firebase", () => ({
  firebaseAuth: { verifyIdToken: jest.fn() },
}));

beforeEach(() => {
  jest.spyOn(console, "error").mockImplementation(() => {});
});
