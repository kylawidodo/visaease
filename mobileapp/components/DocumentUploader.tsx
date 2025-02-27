// components/DocumentUploader.tsx
import React, { useState, useEffect } from "react";
import { View, TouchableOpacity, Text, Image, Alert, StyleSheet } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db, storage } from "../services/firebaseConfig";
import { getCurrentUser } from "../services/authService"; // “dummy user” provider

interface DocumentUploaderProps {
  documentType: string;
  onUpload?: (url: string) => void;
}

export default function DocumentUploader({ documentType, onUpload }: DocumentUploaderProps) {
  const [fileUri, setFileUri] = useState<string | null>(null);

  useEffect(() => {
    // Instead of loading from AsyncStorage, now load from Firestore
    const loadStoredFile = async () => {
      const user = getCurrentUser();
      if (!user) return;

      const docRef = doc(db, `users/${user.uid}/documents`, documentType);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        // docSnap.data().url should be the download URL
        setFileUri(docSnap.data().url);
      }
    };
    loadStoredFile();
  }, [documentType]);

  // Provide a menu to pick different upload methods
  const selectDocument = async () => {
    Alert.alert("Upload Document", "Choose how you want to upload your document:", [
      {
        text: "Take Photo",
        onPress: async () => {
          const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 1,
          });
          if (!result.canceled && result.assets.length > 0) {
            handleUpload(result.assets[0].uri);
          }
        },
      },
      {
        text: "Choose from Gallery",
        onPress: async () => {
          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 1,
          });
          if (!result.canceled && result.assets.length > 0) {
            handleUpload(result.assets[0].uri);
          }
        },
      },
      {
        text: "Choose File (PDF, DOC, etc.)",
        onPress: async () => {
          const result = await DocumentPicker.getDocumentAsync({
            // You can restrict to PDF or docs only:
            // e.g., type: "application/pdf"
            // or allow all file types:
            type: "*/*",
            copyToCacheDirectory: true,
          });
          // ✅ Check if the user actually selected a file
          if (result.assets && result.assets.length > 0) {
            handleUpload(result.assets[0].uri); // ✅ Use assets[0].uri instead of result.uri
          } else {
            console.log("User cancelled document picking");
          }
        },
      },
      {
        text: "Cancel",
        style: "cancel",
      },
    ]);
  };

  const handleUpload = async (localUri: string) => {
    try {
      const user = getCurrentUser();
      if (!user) return;

      // Convert local URI to a blob
      const response = await fetch(localUri);
      const blob = await response.blob();

      // Create a reference in Firebase Storage
      const storageRef = ref(storage, `users/${user.uid}/documents/${documentType}`);

      // Upload the blob
      await uploadBytes(storageRef, blob);

      // Get the public download URL
      const downloadURL = await getDownloadURL(storageRef);

      // Save that URL in Firestore under users/{uid}/documents/{documentType}
      const docRef = doc(db, `users/${user.uid}/documents`, documentType);
      await setDoc(docRef, {
        url: downloadURL,
        updatedAt: Date.now(),
      });

      // Update local state
      setFileUri(downloadURL);
      if (onUpload) onUpload(downloadURL);

    } catch (err) {
      console.error("Failed to upload document:", err);
    }
  };

  return (
    <View style={{ marginVertical: 10, alignItems: "center" }}>
      <TouchableOpacity onPress={selectDocument} style={styles.uploadButton}>
        <Text>{fileUri ? "Change Document" : "Upload Document"}</Text>
      </TouchableOpacity>

      {fileUri && fileUri.endsWith(".pdf") && (
        <Text style={{ marginTop: 10 }}>PDF Uploaded</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  uploadButton: {
    backgroundColor: "#D3D3D3",
    padding: 10,
    borderRadius: 8,
  },
});
