// components/DocumentUploader.tsx
import React, {
  useState,
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import {
  View,
  TouchableOpacity,
  Text,
  Image,
  Alert,
  StyleSheet,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { getStorage, uploadBytes, getDownloadURL } from "firebase/storage";
import { ref as storageRefFn } from "firebase/storage";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db, storage } from "../services/firebaseConfig";
import { getCurrentUser } from "../services/authService"; // "dummy user" provider

interface DocumentUploaderProps {
  documentType: string;
  applicationId?: string;
  stepIndex?: number;
  docName?: string;
  onUpload?: (urls: string[]) => void;
  onUploadComplete?: () => void;
  hideDefaultButton?: boolean;
  hidePreview?: boolean;
}

function DocumentUploaderBase(
  {
    hideDefaultButton,
    documentType,
    applicationId,
    stepIndex,
    docName,
    onUpload,
    onUploadComplete,
    hidePreview = false,
  }: DocumentUploaderProps,
  ref: React.Ref<any>
) {
  const [fileUris, setFileUris] = useState<string[]>([]);

  useEffect(() => {
    const loadStoredFiles = async () => {
      const user = getCurrentUser();
      if (!user) return;

      let firestorePath = `users/${user.uid}/documents/${documentType}`;

      if (applicationId) {
        if (typeof stepIndex === "number") {
          firestorePath = `users/${user.uid}/applications/${applicationId}/steps/${stepIndex}/documents/${documentType}`;
        } else {
          firestorePath = `users/${user.uid}/applications/${applicationId}/documents/${documentType}`;
        }
      }

      const docRef = doc(db, firestorePath);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setFileUris(data.urls || []);
      }
    };
    loadStoredFiles();
  }, [documentType, applicationId, stepIndex]);

  const handleUpload = async (localUri: string) => {
    try {
      const user = getCurrentUser();
      if (!user) return;

      // Convert local URI to a blob
      const response = await fetch(localUri);
      const blob = await response.blob();

      // Decide doc ID: use docName if available, otherwise fall back to documentType
      const docId = docName || documentType || "untitled";

      // Default to global user docs path
      let firestorePath = `users/${user.uid}/documents`;
      let storagePath = `users/${user.uid}/documents`;

      // If we have an applicationId, store inside that application's path
      if (applicationId) {
        if (typeof stepIndex === "number") {
          firestorePath = `users/${user.uid}/applications/${applicationId}/steps/${stepIndex}/documents`;
          storagePath = `users/${user.uid}/applications/${applicationId}/steps/${stepIndex}/documents`;
        } else {
          firestorePath = `users/${user.uid}/applications/${applicationId}/documents`;
          storagePath = `users/${user.uid}/applications/${applicationId}/documents`;
        }
      }

      // Compose the full reference paths
      const docRef = doc(db, firestorePath, docId);
      const storageRef = storageRefFn(
        storage,
        `${storagePath}/${docId}_${Date.now()}_${Math.random()
          .toString(36)
          .substring(7)}`
      );

      // Upload the file to Firebase Storage
      await uploadBytes(storageRef, blob);
      // Get the public download URL
      const downloadURL = await getDownloadURL(storageRef);

      // Get existing document data
      const docSnap = await getDoc(docRef);
      const existingData = docSnap.exists() ? docSnap.data() : { urls: [] };

      // Update the URLs array
      const updatedUrls = [...(existingData.urls || []), downloadURL];

      // Save metadata to Firestore
      await setDoc(
        docRef,
        {
          urls: updatedUrls,
          name: docName || "",
          type: documentType,
          updatedAt: Date.now(),
        },
        { merge: true }
      );

      // Update local state
      setFileUris(updatedUrls);
      if (onUpload) {
        onUpload(updatedUrls);
      }
      if (onUploadComplete) {
        onUploadComplete();
      }
    } catch (error) {
      console.error("Error uploading document:", error);
      Alert.alert("Error", "Failed to upload document");
    }
  };

  const handleDelete = async (index: number) => {
    try {
      const user = getCurrentUser();
      if (!user) return;

      let firestorePath = `users/${user.uid}/documents/${documentType}`;

      if (applicationId) {
        if (typeof stepIndex === "number") {
          firestorePath = `users/${user.uid}/applications/${applicationId}/steps/${stepIndex}/documents/${documentType}`;
        } else {
          firestorePath = `users/${user.uid}/applications/${applicationId}/documents/${documentType}`;
        }
      }

      const docRef = doc(db, firestorePath);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        const updatedUrls = [...data.urls];
        updatedUrls.splice(index, 1);

        await setDoc(
          docRef,
          {
            urls: updatedUrls,
            name: docName || "",
            type: documentType,
            updatedAt: Date.now(),
          },
          { merge: true }
        );

        setFileUris(updatedUrls);
        if (onUpload) {
          onUpload(updatedUrls);
        }
      }
    } catch (error) {
      console.error("Error deleting document:", error);
      Alert.alert("Error", "Failed to delete document");
    }
  };

  // Provide a menu to pick different upload methods
  const selectDocument = async () => {
    Alert.alert(
      "Upload Document",
      "Choose how you want to upload your document:",
      [
        {
          text: "Take Photo",
          onPress: async () => {
            const result = await ImagePicker.launchCameraAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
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
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              quality: 1,
              allowsMultipleSelection: true,
              selectionLimit: 10,
            });
            if (!result.canceled && result.assets.length > 0) {
              const uploadPromises = result.assets.map((asset) =>
                handleUpload(asset.uri)
              );
              await Promise.all(uploadPromises);
            }
          },
        },
        {
          text: "Choose File (PDF, DOC, etc.)",
          onPress: async () => {
            const result = await DocumentPicker.getDocumentAsync({
              type: "*/*",
              copyToCacheDirectory: true,
            });
            if (result.assets && result.assets.length > 0) {
              handleUpload(result.assets[0].uri);
            } else {
              console.log("User cancelled document picking");
            }
          },
        },
      ],
      {
        cancelable: true,
      }
    );
  };

  // useImperativeHandle to expose a method to the parent component
  useImperativeHandle(ref, () => ({
    selectDocument,
  }));

  return (
    <View style={styles.container}>
      {!hideDefaultButton && (
        <TouchableOpacity style={styles.uploadButton} onPress={selectDocument}>
          <Text style={styles.uploadButtonText}>Upload</Text>
        </TouchableOpacity>
      )}

      {!hidePreview && fileUris.length > 0 && (
        <View style={styles.previewContainer}>
          {fileUris.map((uri, index) => (
            <View key={index} style={styles.previewItem}>
              <Image source={{ uri }} style={styles.previewImage} />
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(index)}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    padding: 0,
  },
  uploadButton: {
    backgroundColor: "#3498db",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 5,
    minWidth: 80,
    alignItems: "center",
  },
  uploadButtonText: {
    color: "#fff",
    fontSize: 16,
  },
  previewContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10,
  },
  previewItem: {
    margin: 5,
    alignItems: "center",
  },
  previewImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  deleteButton: {
    backgroundColor: "#ff4444",
    padding: 5,
    borderRadius: 5,
    marginTop: 5,
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 12,
  },
});

// 3) Use `forwardRef(DocumentUploaderBase)`
export default forwardRef(DocumentUploaderBase);
