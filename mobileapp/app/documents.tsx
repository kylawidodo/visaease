import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useNavigation } from "expo-router";

// List of supported documents
const documents = [
  { name: "Passport", key: "passportImage" },
  { name: "Birth Certificate", key: "birthCertificateImage" },
  { name: "Old Passport", key: "oldPassportImage" },
  { name: "Proof of Residence", key: "residenceProofImage" },
  { name: "I-20", key: "i20Image" },
  { name: "I-94", key: "i94Image" },
];

export default function DocumentsScreen() {
  const [documentImages, setDocumentImages] = useState<{ [key: string]: string | null }>({});
  const router = useRouter();
  const navigation = useNavigation();

  // Override default back button behavior
  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <TouchableOpacity onPress={() => router.push("/profile")}>
          <Text style={styles.backButtonText}>◀ Back</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  // Load all document images from storage
  useEffect(() => {
    const loadStoredImages = async () => {
      let storedImages: { [key: string]: string | null } = {};
      for (const doc of documents) {
        const savedImage = await AsyncStorage.getItem(doc.key);
        storedImages[doc.key] = savedImage || null;
      }
      setDocumentImages(storedImages);
    };
    loadStoredImages();
  }, []);

  // Handle document image selection and save to storage
  const handleDocumentUpload = async (docKey: string) => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert("Permission Required", "Please allow access to your photos.");
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      const imageUri = result.assets[0].uri;
      setDocumentImages((prev) => ({ ...prev, [docKey]: imageUri }));
      await AsyncStorage.setItem(docKey, imageUri); // Save document image
    }
  };

  return (
    <View style={styles.container}>
      {documents.map((doc, index) => {
        const isUploaded = documentImages[doc.key] !== null;
        return (
          <View key={index} style={styles.documentRow}>
            <TouchableOpacity style={styles.documentItem} onPress={() => handleDocumentUpload(doc.key)}>
              <Text style={styles.documentText}>{doc.name}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.statusButton, isUploaded ? styles.viewButton : styles.uploadButton]}
              onPress={() =>
                isUploaded
                  ? router.push({ pathname: "/document-viewer", params: { imageUri: documentImages[doc.key], documentName: doc.name } })
                  : handleDocumentUpload(doc.key)
              }
            >
              <Text style={styles.statusText}>{isUploaded ? "View" : "Upload"}</Text>
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
}

// Updated styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    padding: 20,
  },
  backButtonText: {
    fontSize: 16,
    color: "blue",
  },
  documentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#E0E0E0",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  documentItem: {
    flex: 1,
  },
  documentText: {
    fontSize: 16,
  },
  statusButton: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  uploadButton: {
    backgroundColor: "#FFA500", // Orange for Upload
  },
  viewButton: {
    backgroundColor: "#32CD32", // Green for View
  },
  statusText: {
    color: "#fff",
    fontSize: 14,
  },
});
