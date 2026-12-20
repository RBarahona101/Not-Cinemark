import React from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";
import { colors } from "../../theme";

export default function TrailerPlayer({ videoId }: { videoId: string }) {
  const { width } = useWindowDimensions();
  const playerWidth = width - 32;
  return (
    <View style={styles.container}>
      <YoutubePlayer height={(playerWidth * 9) / 16} width={playerWidth} videoId={videoId} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: 10, overflow: "hidden", backgroundColor: colors.surface },
});
