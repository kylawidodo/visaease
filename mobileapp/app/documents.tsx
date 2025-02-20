import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

// Replace with your actual Google Vision API key
const GOOGLE_VISION_API_KEY = "AIzaSyBDp4LeOVtekU38-hWjMk9j40BYPnu7tZM";
const GOOGLE_VISION_URL = `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_VISION_API_KEY}`;

export default function DocumentsScreen() {
  const [passportImage, setPassportImage] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");

  // Load passport image from storage
  useEffect(() => {
    const loadPassportImage = async () => {
      const savedImage = await AsyncStorage.getItem("passportImage");
      if (savedImage) setPassportImage(savedImage);
    };
    loadPassportImage();
  }, []);

  // Handle passport image selection and OCR
  const handlePassportUpload = async () => {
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
      await AsyncStorage.setItem("passportImage", imageUri); // Save passport image
      extractTextFromImage(imageUri); // Call OCR function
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
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={handlePassportUpload}>
        <Text style={styles.buttonText}>Upload Passport for OCR</Text>
      </TouchableOpacity>

      {/* Display Uploaded Passport Image */}
      {passportImage && (
        <View style={styles.imageContainer}>
          <Text style={styles.imageLabel}>Uploaded Passport:</Text>
          <Image source={{ uri: passportImage }} style={styles.uploadedImage} />
        </View>
      )}

      {/* Display Extracted Text */}
      {extractedText !== "" && (
        <View style={styles.textContainer}>
          <Text style={styles.textLabel}>Extracted Passport Info:</Text>
          <Text style={styles.textContent}>{extractedText}</Text>
        </View>
      )}
    </View>
  );
}

// Styles remain unchanged
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    padding: 20,
    alignItems: "center",
  },
  button: {
    backgroundColor: "#D3D3D3",
    padding: 15,
    borderRadius: 8,
    width: "90%",
    alignItems: "center",
    marginBottom: 20,
  },
  buttonText: {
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
