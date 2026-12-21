import React from "react";
import { colors } from "../../theme";

export default function TrailerPlayer({ videoId }: { videoId: string }) {
  return (
    <iframe
      title="Movie trailer"
      src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      loading="lazy"
      style={{
        display: "block",
        width: "100%",
        maxWidth: 960,
        aspectRatio: "16 / 9",
        border: 0,
        borderRadius: 10,
        backgroundColor: colors.surface,
      }}
    />
  );
}
