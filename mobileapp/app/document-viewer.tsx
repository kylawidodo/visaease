// app/document-viewer.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Image,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
  Linking,
} from "react-native";
import Pdf from "react-native-pdf";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Platform } from "react-native";
import { WebView } from "react-native-webview";
import { useAppTheme } from "@/app/hooks/useAppTheme";

import DocumentUploader from "../components/DocumentUploader";
import { documentNameMap } from "../utils/documentNames";

import {
  doc,
  getDoc,
  onSnapshot,
  deleteDoc,
  setDoc,
} from "firebase/firestore";
import { db, storage } from "../services/firebaseConfig";
import { ref as storageRef, deleteObject } from "firebase/storage";
import { getCurrentUser } from "../services/authService";

export default function DocumentViewerScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const {
    documentName,
    docKey,
    applicationId,
    stepIndex,
  } = useLocalSearchParams();

  const documentNameStr =
    Array.isArray(documentName) ? documentName[0] : documentName;
  const docKeyStr = Array.isArray(docKey) ? docKey[0] : docKey;
  const applicationIdStr =
    Array.isArray(applicationId) ? applicationId[0] : applicationId;
  const stepIndexNum =
    stepIndex !== undefined ? Number(stepIndex) : undefined;
  const displayName =
    docKeyStr && documentNameMap[docKeyStr]
      ? documentNameMap[docKeyStr]
      : documentNameStr;

  const [documentUrl, setDocumentUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [ratio, setRatio] = useState(1); // used for images

  const isPdf = documentUrl?.toLowerCase().endsWith(".pdf") ?? false;

  /** ----------------------------------------------------------
   *  Load URL from Firestore (step‑level copy, then global copy)
   * --------------------------------------------------------- */
  useEffect(() => {
    const user = getCurrentUser();
    if (!user || !docKeyStr) return;

    const stepPath =
      applicationIdStr !== undefined && stepIndexNum !== undefined
        ? `users/${user.uid}/applications/${applicationIdStr}/steps/${stepIndexNum}/documents`
        : applicationIdStr !== undefined
          ? `users/${user.uid}/applications/${applicationIdStr}/documents`
          : null;

    const docRef = stepPath
      ? doc(db, stepPath, docKeyStr)
      : doc(db, `users/${user.uid}/documents`, docKeyStr);

    const globalRef = doc(db, `users/${user.uid}/documents`, docKeyStr);

    /** helper when step‑copy absent */
    const fetchGlobalFallback = async () => {
      const gSnap = await getDoc(globalRef);
      if (gSnap.exists()) setDocumentUrl(gSnap.data().url);
      else setDocumentUrl(null);
      setLoading(false);
    };

    const unsub = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          setDocumentUrl(snap.data().url);
          setLoading(false);
        } else {
          fetchGlobalFallback();
        }
      },
      (err) => {
        console.error("Firestore error:", err);
        fetchGlobalFallback();
      }
    );

    return () => unsub();
  }, [docKeyStr, applicationIdStr, stepIndexNum]);

  /** ---------------------------------
   *  Replace handler from Uploader
   * -------------------------------- */
  const handleReplace = (newUrl: string) => setDocumentUrl(newUrl);

  const markStepComplete = async () => {
    if (applicationIdStr && stepIndexNum !== undefined) {
      const user = getCurrentUser();
      if (!user) return;
      const stepRef = doc(
        db,
        "users",
        user.uid,
        "applications",
        applicationIdStr,
        "steps",
        String(stepIndexNum)
      );
      await setDoc(stepRef, { completed: true }, { merge: true });
    }
  };

  /** -----------------------
   *  Delete entire document
   * ---------------------- */
  const handleDelete = async () => {
    if (!documentUrl || !docKeyStr) return;

    Alert.alert(
      "Delete Document",
      "This will permanently remove the file. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const user = getCurrentUser();
              if (!user) return;

              /* 1) delete the file in Storage */
              const fileRef = storageRef(storage, documentUrl);
              await deleteObject(fileRef);

              /* 2) delete the global Firestore doc */
              await deleteDoc(
                doc(db, `users/${user.uid}/documents`, docKeyStr)
              );

              /* 3) delete any step‑level reference */
              if (applicationIdStr !== undefined) {
                const stepPath =
                  stepIndexNum !== undefined
                    ? `users/${user.uid}/applications/${applicationIdStr}/steps/${stepIndexNum}/documents`
                    : `users/${user.uid}/applications/${applicationIdStr}/documents`;
                await deleteDoc(doc(db, stepPath, docKeyStr));
              }

              setDocumentUrl(null);
              Alert.alert("Deleted", "Document removed");
            } catch (err) {
              console.error("Delete failed:", err);
              Alert.alert("Error", "Could not delete this document");
            }
          },
        },
      ]
    );
  };

  /** ------------- UI --------------- */
  return (
    <ScrollView
      style={[styles.scrollContainer, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={[styles.title, { color: colors.text }]}>{documentNameStr}</Text>

      <View style={styles.documentContainer}>
        {loading && (
          <ActivityIndicator size="large" color={colors.primary} />
        )}

        {!loading && !documentUrl && (
          <Text style={[styles.noDocumentText, { color: colors.text }]}>
            No document uploaded.
          </Text>
        )}

        {!loading && documentUrl && isPdf && (
          <>
            <WebView
              source={{
                uri:
                  Platform.OS === "android"
                    // Android WebView can't render PDFs natively → use Google viewer
                    ? `https://drive.google.com/viewerng/viewer?embedded=true&url=${encodeURIComponent(
                      documentUrl
                    )}`
                    : documentUrl, // iOS WebView renders PDFs directly
              }}
              style={styles.pdfViewer}
              startInLoadingState
              renderLoading={() => (
                <ActivityIndicator size="large" color={colors.primary} />
              )}
            />
            <TouchableOpacity
              onPress={() => {
                if (documentUrl) {
                  Linking.openURL(documentUrl).catch((err) =>
                    console.error("Failed to open PDF link", err)
                  );
                }
              }}
            >
              <Text style={styles.pdfLink}>View on Web ↗</Text>
            </TouchableOpacity>
          </>
        )}

        {!loading && documentUrl && !isPdf && (
          <Image
            source={{ uri: documentUrl }}
            style={[styles.documentImage, { aspectRatio: ratio, borderColor: colors.border }]}
            onLoad={(e) => {
              const src = e.nativeEvent.source;
              if (src?.width && src?.height)
                setRatio(src.width / src.height);
            }}
          />
        )}

        {!loading && documentUrl && (
          <TouchableOpacity style={styles.linkButton}
            onPress={() => Linking.openURL(documentUrl)}>
            <Text style={styles.linkText}>Full WebView ↗</Text>
          </TouchableOpacity>
        )}

        {/* Change / Replace */}
        <DocumentUploader
          documentType={docKeyStr}
          docName={docKeyStr}
          applicationId={applicationIdStr}
          stepIndex={stepIndexNum}
          onUpload={handleReplace}
          onUploadComplete={markStepComplete}
        />

        {/* Delete */}
        {documentUrl && (
          <TouchableOpacity
            style={[styles.deleteButton, { backgroundColor: colors.error }]}
            onPress={handleDelete}
          >
            <Text style={styles.deleteButtonText}>Delete Document</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

/* ---------------- styles ---------------- */

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
  },
  documentContainer: {
    alignItems: "center",
    width: "100%",
    marginBottom: 30,
  },
  pdfViewer: {
    width: "100%",
    height: 500,
    borderRadius: 8,
    marginBottom: 20,
  },
  pdfLink: {
    color: "#007BFF",
    textDecorationLine: "underline",
    marginBottom: 20,
  },
  documentImage: {
    width: "90%",
    borderRadius: 8,
    borderWidth: 2,
    resizeMode: "contain",
    marginBottom: 8,
  },
  noDocumentText: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: "center",
  },
  deleteButton: {
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 5,
    minWidth: 80,
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  linkButton: {
    marginTop: 0,
    paddingVertical: 2,
    paddingHorizontal: 3,
    // backgroundColor: "#007BFF",
    borderRadius: 5,
    marginBottom: 30,
  },
  linkText: {
    color: "#007BFF", // standard blue for links
    textDecorationLine: "underline",
    fontSize: 18,
    textAlign: "center",
  },
});
