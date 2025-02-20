import React from "react";
import { View, Image, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function DocumentViewerScreen() {
  const router = useRouter();
  const { imageUri, documentName } = useLocalSearchParams();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{documentName}</Text>
      {typeof imageUri === 'string' && (
        <Image source={{ uri: imageUri }} style={styles.documentImage} />
      )}
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>◀ Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 20,
  },
  documentImage: {
    width: "90%",
    height: 500,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#fff",
  },
  backButton: {
    marginTop: 20,
    backgroundColor: "#E0E0E0",
    padding: 10,
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: "#000",
  },
});
