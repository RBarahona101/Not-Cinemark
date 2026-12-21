export interface Profile {
  uid: string;
  email: string | null;
  displayName: string;
}

export interface Favorite {
  movieId: number;
  title: string;
  posterPath: string | null;
  voteAverage: number;
}
