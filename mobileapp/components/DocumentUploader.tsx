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
import * as FileSystem from 'expo-file-system';
import * as Print from 'expo-print';
import DocumentScanner from 'react-native-document-scanner-plugin';
import { getStorage, uploadBytes, getDownloadURL } from "firebase/storage";
import { ref as storageRefFn } from "firebase/storage";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db, storage } from "../services/firebaseConfig";
import { getCurrentUser } from "../services/authService"; // "dummy user" provider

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
  const globalDocs = ["passport", "birthCertificate", "oldPassport", "residenceProof", "driversLicense"];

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

      // Check if the document exists in the Firestore
      let docSnap = await getDoc(docRef);

      // look in the global collection if the step‑level copy isn't there
      if (!docSnap.exists() && globalDocs.includes(documentType)) {
        const globalRef = doc(
          db,
          `users/${user.uid}/documents/${documentType}`
        );
        docSnap = await getDoc(globalRef);
      }

      if (docSnap.exists()) {
        setFileUri(docSnap.data().url);
        // Call onUploadComplete when a document is loaded from global collection
        if (onUploadComplete) {
          onUploadComplete();
        }
      }
    };
    loadStoredFile();
  }, [documentType, applicationId, stepIndex]);

  // Provide a menu to pick different upload methods
  const selectDocument = async () => {
    Alert.alert(
      "Add document",
      undefined,
      [
        {
          text: "Camera",
          onPress: async () => {
            // Request camera permissions before launching camera
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            if (status !== "granted") {
              Alert.alert("Camera Permission", "Camera access is needed to take photos.");
              return;
            }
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
          text: "Photo Library",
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
          text: "Browse Files",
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
          text: 'Scan Multi-Page',
          onPress: async () => {
            try {
              // ① Launch the multi‑page scanner
              const res = await DocumentScanner.scanDocument();     // full response

              if (res.status !== 'success' || !res.scannedImages?.length) {
                return;                                             // user cancelled
              }

              const scannedImages = res.scannedImages;              // now it's safe

              // ② Convert each page to an <img> tag with base64 data
              const imgTags = await Promise.all(
                scannedImages.map(async (path) => {
                  const base64 = await FileSystem.readAsStringAsync(path, {
                    encoding: FileSystem.EncodingType.Base64,
                  });
                  return `<img src="data:image/jpeg;base64,${base64}" style="width:100%;page-break-after:always;" />`;
                })
              );

              // ③ Build one PDF from the pages
              const html = `<!DOCTYPE html><html><body>${imgTags.join('')}</body></html>`;
              const { uri: pdfUri } = await Print.printToFileAsync({ html });

              // ④ Re‑use existing upload logic
              await handleUpload(pdfUri);
            } catch (err) {
              console.error('Scanner → PDF failed', err);
              Alert.alert('Error', 'Could not scan this document');
            }
          },
        },
        {
          text: "Cancel",
          style: "cancel",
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

  const handleUpload = async (localUri: string) => {
    try {
      const user = getCurrentUser();
      if (!user) return;

      // Convert local URI to a blob
      const response = await fetch(localUri);
      const blob = await response.blob();

      // Decide doc ID: use docName if available, otherwise fall back to documentType
      const docId = docName || documentType || "untitled";

      // Check if this doc is in the "global" set
      const isGlobal = globalDocs.includes(documentType);

      // Default to global user docs path
      let firestorePath;
      let storagePath;

      // If we have an applicationId, store inside that application's path
      if (isGlobal) {
        // 3) ALWAYS store the actual file in the global user docs path
        firestorePath = `users/${user.uid}/documents`;
        storagePath = `users/${user.uid}/documents`;
      } else {
        // fallback for non-global doc type (or you can always store globally if you prefer)
        // or keep your existing logic:
        if (applicationId && typeof stepIndex === "number") {
          firestorePath = `users/${user.uid}/applications/${applicationId}/steps/${stepIndex}/documents`;
          storagePath = `users/${user.uid}/applications/${applicationId}/steps/${stepIndex}/documents`;
        } else if (applicationId) {
          firestorePath = `users/${user.uid}/applications/${applicationId}/documents`;
          storagePath = `users/${user.uid}/applications/${applicationId}/documents`;
        } else {
          firestorePath = `users/${user.uid}/documents`;
          storagePath = `users/${user.uid}/documents`;
        }
      }

      // Compose the full reference paths
      const docRef = doc(db, firestorePath, docId);
      const storageRef = storageRefFn(storage, `${storagePath}/${docId}`);

      // printing docRef and storageRef as strings
      console.log("docRef as a string:", docRef.path);

      // Upload the file to Firebase Storage
      await uploadBytes(storageRef, blob);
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

      if (isGlobal && applicationId) {
        const subCollectionPath = (typeof stepIndex === "number")
          ? `users/${user.uid}/applications/${applicationId}/steps/${stepIndex}/documents`
          : `users/${user.uid}/applications/${applicationId}/documents`;

        const subDocRef = doc(db, subCollectionPath, docId);
        // We'll just store the same fields (URL, etc.) so it shows up in that step
        await setDoc(subDocRef, {
          url: downloadURL,
          name: docName || "",
          type: documentType,
          updatedAt: Date.now(),
          // optionally, indicate it's referencing global storage:
          referenceGlobal: true,
        }, { merge: true });
      }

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
    fontWeight: "bold",
  },
});

// 3) Use `forwardRef(DocumentUploaderBase)`
export default forwardRef(DocumentUploaderBase);
