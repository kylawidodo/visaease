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
import { getCurrentUser } from "../services/authService"; // “dummy user” provider

interface DocumentUploaderProps {
  documentType: string; // existing
  applicationId?: string; // new, optional
  stepIndex?: number; // new, optional
  docName?: string; // new, optional (for display or storage)
  onUpload?: (url: string) => void;
  onUploadComplete?: () => void;
  hideDefaultButton?: boolean; // new, optional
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
  }: DocumentUploaderProps,
  ref: React.Ref<any>
) {
  const [fileUri, setFileUri] = useState<string | null>(null);

  useEffect(() => {
    const loadStoredFile = async () => {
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
        setFileUri(docSnap.data().url);
      }
    };
    loadStoredFile();
  }, [documentType, applicationId, stepIndex]);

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
              mediaTypes: ["images"],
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
              mediaTypes: ["images"],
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
      ]
    );
  };

  // useImperativeHandle to expose a method to the parent component
  useImperativeHandle(ref, () => ({
    selectDocument,
  }));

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

      // If we have an applicationId, store inside that application’s path
      if (applicationId) {
        // If we also have stepIndex, store under steps/{stepIndex}/documents
        if (typeof stepIndex === "number") {
          firestorePath = `users/${user.uid}/applications/${applicationId}/steps/${stepIndex}/documents`;
          storagePath = `users/${user.uid}/applications/${applicationId}/steps/${stepIndex}/documents`;
        } else {
          // Just store it under applications/{applicationId}/documents
          firestorePath = `users/${user.uid}/applications/${applicationId}/documents`;
          storagePath = `users/${user.uid}/applications/${applicationId}/documents`;
        }
      }

      // Compose the full reference paths
      const docRef = doc(db, firestorePath, docId);
      const storageRef = storageRefFn(storage, `${storagePath}/${docId}`);

      // printing docRef and storageRef as strings
      console.log("docRef as a string:", docRef.path);

      // Upload the file to Firebase Storage
      await uploadBytes(storageRef, blob);
      // Get the public download URL
      const downloadURL = await getDownloadURL(storageRef);

      // Save metadata to Firestore
      await setDoc(
        docRef,
        {
          url: downloadURL,
          name: docName || "", // store the name (if any)
          type: documentType, // store the type too
          updatedAt: Date.now(),
        },
        { merge: true }
      );

      // Update local state with the newly uploaded URL
      setFileUri(downloadURL);

      // If the parent passed an onUpload callback, call it now
      if (onUpload) {
        onUpload(downloadURL);
      }
      if (onUploadComplete) {
        onUploadComplete();
      }
    } catch (err) {
      console.error("Failed to upload document:", err);
    }
  };

  return (
    <View style={styles.wrapper}>
      {!hideDefaultButton && (
        <TouchableOpacity style={styles.uploadButton} onPress={selectDocument}>
          <Text style={styles.uploadButtonText}>
            {fileUri ? "Change Document" : "Upload"}
          </Text>
        </TouchableOpacity>
      )}

      {fileUri && fileUri.endsWith(".pdf") && (
        <Text style={{ marginTop: 10 }}>PDF Uploaded</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    padding: 0,
  },
  uploadButton: {
    backgroundColor: "#D3D3D3",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 5,
    minWidth: 80,
    alignItems: "center",
  },
  uploadButtonText: {
    color: "#000",
    fontSize: 14,
  },
});

// 3) Use `forwardRef(DocumentUploaderBase)`
export default forwardRef(DocumentUploaderBase);
