import React, { useState, useEffect } from "react";
import { View, Image, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DocumentUploader from "../components/DocumentUploader";

export default function DocumentViewerScreen() {
  const router = useRouter();
  const { imageUri, documentName, docKey } = useLocalSearchParams();

  // Ensure parameters are strings
  const imageUriStr = Array.isArray(imageUri) ? imageUri[0] : imageUri;
  const documentNameStr = Array.isArray(documentName) ? documentName[0] : documentName;
  const docKeyStr = Array.isArray(docKey) ? docKey[0] : docKey;

  const [currentImage, setCurrentImage] = useState<string | null>(null);

  // Load saved document image when entering the screen
  useEffect(() => {
    const fetchStoredImage = async () => {
      const storedUri = await AsyncStorage.getItem(docKeyStr);
      if (storedUri) {
        setCurrentImage(storedUri);
      }
    };
    fetchStoredImage();
  }, []);

  // Handle replacing the document
  const handleReplace = async (newUri: string) => {
    setCurrentImage(newUri);
    await AsyncStorage.setItem(docKeyStr, newUri);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{documentName}</Text>
      {currentImage && (
        <Image source={{ uri: currentImage }} style={styles.documentImage} />
      )}

      {/* Correct Button Label and Fix Display Issues */}
      <DocumentUploader
        documentType={docKeyStr}
        onUpload={handleReplace}
      />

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
