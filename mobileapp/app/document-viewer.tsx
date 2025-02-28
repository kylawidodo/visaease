// app/document-viewer.tsx
import React, { useState, useEffect } from "react";
import { View, Image, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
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

    console.log(`📄 Setting up Firestore listener for document: ${docKeyStr}`);

    // Firestore real-time listener
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          console.log(`✅ Document ${docKeyStr} found, updating state.`);
          setDocumentUrl(docSnap.data().url);
        } else {
          console.log(`❌ Document ${docKeyStr} not found.`);
          setDocumentUrl(null);
        }
        setLoading(false);
      },
      (error) => {
        console.error(`🔥 Firestore error loading ${docKeyStr}:`, error);
        setLoading(false);
      }
    );

    return () => {
      console.log(`🛑 Unsubscribing from Firestore listener for ${docKeyStr}`);
      unsubscribe();
    };
  }, [docKeyStr]);

  // Handle replacing the document
  const handleReplace = (newUrl: string) => {
    setDocumentUrl(newUrl);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{documentNameStr}</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#FFFFFF" />
      ) : documentUrl ? (
        <Image source={{ uri: documentUrl }} style={styles.documentImage} />
      ) : (
        <Text style={styles.noDocumentText}>No document uploaded.</Text>
      )}

      {/* CHANGE DOC/RE-UPLOAD with Document Upload Component */}
      <DocumentUploader
        documentType={docKeyStr}
        docName={docKeyStr}            // or documentNameStr if you prefer
        applicationId={applicationIdStr}  // pass these so it knows to use the subcollection
        stepIndex={stepIndexNum}  
        onUpload={handleReplace}
      />

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>◀ Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 20,
  },
  documentImage: {
    width: "90%",
    height: 500,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#fff",
  },
  noDocumentText: {
    fontSize: 16,
    color: "#ddd",
    marginBottom: 20,
  },
  backButton: {
    marginTop: 20,
    backgroundColor: "#E0E0E0",
    padding: 10,
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: "#000",
  },
});

