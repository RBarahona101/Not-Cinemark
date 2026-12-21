import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import MovieListItem from "../components/molecules/MovieListItem";
import Button from "../components/atoms/Button";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";
import { RootStackParamList } from "../navigation/types";
import { colors } from "../theme";

export default function FavoritesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user } = useAuth();
  const { favorites, loading, error, reload } = useFavorites();

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.heading}>Favorites</Text>
      {!user ? (
        <Text style={styles.message}>Log in from the Profile tab to see your favorites.</Text>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(f) => String(f.movieId)}
          contentContainerStyle={styles.list}
          refreshing={loading}
          onRefresh={reload}
          ListHeaderComponent={
            error ? (
              <View style={styles.errorBox}>
                <Text style={styles.message}>{error}</Text>
                <Button title="Retry" onPress={reload} />
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            loading || error ? undefined : <Text style={styles.message}>No favorites yet.</Text>
          }
          renderItem={({ item }) => (
            <MovieListItem
              title={item.title}
              posterPath={item.posterPath}
              rating={item.voteAverage}
              onPress={() => navigation.navigate("MovieDetail", { movieId: item.movieId })}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  heading: { color: colors.text, fontSize: 24, fontWeight: "800", margin: 16 },
  list: { paddingHorizontal: 16, paddingBottom: 16 },
  message: { color: colors.text, textAlign: "center", margin: 24 },
  errorBox: { marginBottom: 16 },
});
