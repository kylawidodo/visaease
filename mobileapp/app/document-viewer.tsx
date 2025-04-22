// app/document-viewer.tsx
import React, { useState, useEffect } from "react";
import { View, Image, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import DocumentUploader from "../components/DocumentUploader";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import { getCurrentUser } from "../services/authService";

export default function DocumentViewerScreen() {
  const router = useRouter();
  const { documentName, docKey, applicationId, stepIndex } = useLocalSearchParams();

  // Ensure parameters are correct type to pass to DocumentUploader later
  const documentNameStr = Array.isArray(documentName) ? documentName[0] : documentName;
  const docKeyStr = Array.isArray(docKey) ? docKey[0] : docKey;
  const applicationIdStr = Array.isArray(applicationId) ? applicationId[0] : applicationId;
  const stepIndexNum = stepIndex ? Number(stepIndex) : undefined;

  const [documentUrl, setDocumentUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // For dynamic resizing of document image
  const [ratio, setRatio] = useState(1);

  // Fetch document from Firestore on mount
  useEffect(() => {
    const user = getCurrentUser();
    if (!user) return;

    let docRef;

    if (!docKeyStr) {
      console.error("No docKeyStr! Cannot build a Firestore document reference.");
      return; // or handle it gracefully
    }

    if (applicationId && typeof stepIndex !== "undefined") {
      // Document is stored in the steps subcollection path
      docRef = doc(
        db,
        `users/${user.uid}/applications/${applicationId}/steps/${stepIndex}/documents`,
        docKeyStr
      );
    } else {
      // Document is stored in the global path
      docRef = doc(db, `users/${user.uid}/documents`, docKeyStr);
    }

    // --- NEW unified listener with global‑doc fallback ---
    const globalDocRef = doc(db, `users/${user.uid}/documents`, docKeyStr);

    const fetchGlobal = async () => {
      const g = await getDoc(globalDocRef);
      if (g.exists()) {
        setDocumentUrl(g.data().url);
      } else {
        setDocumentUrl(null);
      }
      setLoading(false);
    };

    const unsubscribe = onSnapshot(
      docRef, // first try step‑level copy
      (snap) => {
        if (snap.exists()) {
          setDocumentUrl(snap.data().url);
          setLoading(false);
        } else {
          fetchGlobal(); // step copy missing → try user copy
        }
      },
      (err) => {
        console.error(`🔥 Firestore error loading ${docKeyStr}:`, err);
        fetchGlobal(); // network/error → still attempt fallback
      }
    );
    // --- END unified listener ---

    // Cleanup function to unsubscribe from Firestore listener
    return () => {
      console.log(`🛑 Unsubscribing from Firestore listener for ${docKeyStr}`);
      unsubscribe();
    };
  }, [docKeyStr, applicationIdStr, stepIndexNum]);

  // Handle replacing the document
  const handleReplace = (newUrl: string) => {
    setDocumentUrl(newUrl);
  };

  return (
    <ScrollView
      style={styles.scrollContainer}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.title}>{documentNameStr}</Text>

      <View style={styles.imageContainer}>
        {loading ? (
          <ActivityIndicator size="large" color="#FFFFFF" />
        ) : documentUrl ? (
          <Image
            source={{ uri: documentUrl }}
            style={[styles.documentImage, { aspectRatio: ratio }]}
            onLoad={(e) => {
              // 1) Grab 'source'
              const src = e.nativeEvent?.source;

              // 2) Ensure we actually have width/height before setting ratio
              if (src && src.width && src.height) {
                setRatio(src.width / src.height);
              } else {
                // fallback / skip
                console.log("No width/height in nativeEvent.source (web environment?)");
              }
            }}
          />
        ) : (
          <Text style={styles.noDocumentText}>No document uploaded.</Text>
        )}

        <DocumentUploader
          documentType={docKeyStr}
          docName={docKeyStr}
          applicationId={applicationIdStr}
          stepIndex={stepIndexNum}
          onUpload={handleReplace}
        />
      </View>

      {/* <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>◀ Back</Text>
      </TouchableOpacity> */}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // This covers the entire screen for background color
  scrollContainer: {
    flex: 1,
    backgroundColor: "#25292e",
  },
  // This centers the content vertically if there's extra space
  contentContainer: {
    flexGrow: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    padding: 20,
  },
  imageContainer: {
    // Make them stack directly
    // If you want the doc uploader to be flush under the image, just do:
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 20,
  },
  documentImage: {
    width: "90%", // we'll set the height via aspectRatio dynamically
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#fff",
    resizeMode: "contain",
    marginBottom: 20,
  },
  noDocumentText: {
    fontSize: 16,
    color: "#ddd",
    marginBottom: 20,
    textAlign: "center",
  },
  backButton: {
    marginTop: 0,
    backgroundColor: "#E0E0E0",
    padding: 10,
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: "#000",
  },
});