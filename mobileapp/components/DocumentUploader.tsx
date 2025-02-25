import React, { useState, useEffect } from "react";
import { View, TouchableOpacity, Text, Image, Alert, StyleSheet } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface DocumentUploaderProps {
  documentType: string;
  onUpload?: (uri: string) => void;
}

export default function DocumentUploader({ documentType, onUpload }: DocumentUploaderProps) {
  const [fileUri, setFileUri] = useState<string | null>(null);

  // Load stored document when component mounts
  useEffect(() => {
    const loadStoredFile = async () => {
      const storedUri = await AsyncStorage.getItem(documentType);
      if (storedUri) {
        setFileUri(storedUri);
      }
    };
    loadStoredFile();
  }, [documentType]); // Ensure it re-runs when documentType changes

  // Function to handle document selection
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

      // *Other docs commented out for now, as it's not used in the current implementation

      // {
      //   text: "Choose File (PDF, DOC, etc.)",
      //   onPress: async () => {
      //     const result = await DocumentPicker.getDocumentAsync({
      //       type: "application/pdf", // Can expand to other file types
      //     });
      //     if (result.type === "success") {
      //       handleUpload(result.uri);
      //     }
      //   },
      // },

      {
        text: "Cancel",
        style: "cancel",
      },
    ]);
  };

  // Handles file upload logic and saves to AsyncStorage
  const handleUpload = async (uri: string) => {
    setFileUri(uri);
    await AsyncStorage.setItem(documentType, uri);
    if (onUpload) onUpload(uri);
  };

  return (
    <View style={{ marginVertical: 10, alignItems: "center" }}>
      <TouchableOpacity onPress={selectDocument} style={{ backgroundColor: "#D3D3D3", padding: 10, borderRadius: 8 }}>
        <Text>{fileUri ? "Change Document" : "Upload Document"}</Text>
      </TouchableOpacity>
      {fileUri && fileUri.endsWith(".pdf") && <Text style={{ marginTop: 10 }}>PDF Uploaded</Text>}
    </View>
  );
}


