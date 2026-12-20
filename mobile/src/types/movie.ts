export interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
  overview: string;
  release_date: string;
}

export interface Video {
  key: string;
  site: string;
  type: string;
  name: string;
  official?: boolean;
}

export interface MovieDetails extends Movie {
  backdrop_path: string | null;
  runtime: number | null;
  tagline: string;
  genres: { id: number; name: string }[];
  videos: { results: Video[] };
  images: { backdrops: { file_path: string }[] };
}
