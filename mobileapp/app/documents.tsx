import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter, useNavigation } from "expo-router";
import { ScrollView } from "react-native";

// Replace with your actual Google Vision API key
const GOOGLE_VISION_API_KEY = "AIzaSyBDp4LeOVtekU38-hWjMk9j40BYPnu7tZM";
const GOOGLE_VISION_URL = `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_VISION_API_KEY}`;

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
  const [passportImage, setPassportImage] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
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

  // Handle passport OCR test upload
  const handlePassportOCRUpload = async () => {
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
      setPassportImage(imageUri);
      extractTextFromImage(imageUri);
    }
  };

  // Convert Image to Base64 & Send to Google Vision API
  const extractTextFromImage = async (imageUri: string) => {
    try {
      const response = await fetch(imageUri);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.readAsDataURL(blob);

      reader.onloadend = async () => {
        const base64Image = reader.result?.toString().split(",")[1]; // Extract Base64 string

        const requestBody = {
          requests: [
            {
              image: { content: base64Image },
              features: [{ type: "TEXT_DETECTION" }],
            },
          ],
        };

        const result = await axios.post(GOOGLE_VISION_URL, requestBody);
        const textAnnotations = result.data.responses[0].textAnnotations;

        if (textAnnotations && textAnnotations.length > 0) {
          const extractedText = textAnnotations[0].description;
          console.log("Extracted Passport Text:", extractedText);
          setExtractedText(extractedText); // Store extracted text in state
        }
      };
    } catch (error) {
      console.error("OCR Error:", error);
      Alert.alert("OCR Failed", "Could not extract text from image.");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 50 }}>
      {/* List of Documents */}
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

      {/* OCR Test Button */}
      <TouchableOpacity style={styles.ocrButton} onPress={handlePassportOCRUpload}>
        <Text style={styles.ocrButtonText}>OCR Passport Test</Text>
      </TouchableOpacity>

      {/* Display Uploaded Passport Image for OCR Test */}
      {passportImage && (
        <View style={styles.imageContainer}>
          <Text style={styles.imageLabel}>Uploaded Passport:</Text>
          <Image source={{ uri: passportImage }} style={styles.uploadedImage} />
        </View>
      )}

      {/* Display Extracted Text from OCR */}
      {extractedText !== "" && (
        <View style={styles.textContainer}>
          <Text style={styles.textLabel}>Extracted Passport Info:</Text>
          <Text style={styles.textContent}>{extractedText}</Text>
        </View>
      )}
    </ScrollView>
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
  ocrButton: {
    backgroundColor: "#D3D3D3",
    padding: 15,
    borderRadius: 8,
    width: "90%",
    alignItems: "center",
    marginVertical: 20,
  },
  ocrButtonText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  imageContainer: {
    alignItems: "center",
    marginTop: 20,
  },
  imageLabel: {
    fontSize: 16,
    color: "#fff",
    marginBottom: 10,
  },
  uploadedImage: {
    width: 200,
    height: 250,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#fff",
  },
  textContainer: {
    backgroundColor: "#fff",
    padding: 10,
    marginTop: 20,
    borderRadius: 8,
    width: "90%",
  },
  textLabel: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
  },
  textContent: {
    fontSize: 14,
  },
});
