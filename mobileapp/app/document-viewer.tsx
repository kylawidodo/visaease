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
  const { documentName, docKey, applicationId, stepIndex, imageUris } = useLocalSearchParams();

  // Ensure parameters are correct type to pass to DocumentUploader later
  const documentNameStr = Array.isArray(documentName) ? documentName[0] : documentName;
  const docKeyStr = Array.isArray(docKey) ? docKey[0] : docKey;
  const applicationIdStr = Array.isArray(applicationId) ? applicationId[0] : applicationId;
  const stepIndexNum = stepIndex ? Number(stepIndex) : undefined;
  const imageUrisArray = imageUris ? JSON.parse(imageUris as string) : [];

  const [documentUrls, setDocumentUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // For dynamic resizing of document image
  const [ratio, setRatio] = useState(1);

  // Fetch document from Firestore on mount
  useEffect(() => {
    const user = getCurrentUser();
    if (!user) return;

    let docRef;

    if (!docKeyStr) {
      console.error("No docKeyStr! Cannot build a Firestore document reference.");
      return;
    }

    if (applicationId && typeof stepIndex !== "undefined") {
      docRef = doc(
        db,
        `users/${user.uid}/applications/${applicationId}/steps/${stepIndex}/documents`,
        docKeyStr
      );
    } else {
      docRef = doc(db, `users/${user.uid}/documents`, docKeyStr);
    }

    // a reference that *always* exists for global docs
    const globalDocRef = doc(db, `users/${user.uid}/documents`, docKeyStr);

    const fetchGlobal = async () => {
      const g = await getDoc(globalDocRef);
      setDocumentUrls(g.exists() ? g.data().urls || [] : []);   // keep array shape
      setLoading(false);
    };

    const unsubscribe = onSnapshot(
      docRef,                       // first try step‑level copy
      snap => {
        if (snap.exists()) {
          setDocumentUrls(snap.data().urls || []);
          setLoading(false);
        } else {
          fetchGlobal();            // step copy missing → try user copy
        }
      },
      err => {                      // network/error → still attempt fallback
        console.error(`🔥 Firestore error:`, err);
        fetchGlobal();
      }
    );

    return () => {
      console.log(`🛑 Unsubscribing from Firestore listener for ${docKeyStr}`);
      unsubscribe();
    };
  }, [docKeyStr]);

  // Handle replacing the document
  const handleReplace = async (newUrls: string[]) => {
    setUploading(true);
    try {
      setDocumentUrls(newUrls);
    } finally {
      setUploading(false);
    }
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : documentUrls.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < documentUrls.length - 1 ? prev + 1 : 0));
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3498db" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.scrollContainer}>
      <View style={styles.contentContainer}>
        <Text style={styles.title}>{documentNameStr}</Text>

        {uploading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3498db" />
            <Text style={styles.loadingText}>Uploading photos...</Text>
          </View>
        ) : documentUrls.length > 0 ? (
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: documentUrls[currentIndex] }}
              style={[styles.documentImage, { aspectRatio: ratio }]}
              onLoad={({ nativeEvent }) => {
                setRatio(nativeEvent.source.width / nativeEvent.source.height);
              }}
            />
            {documentUrls.length > 1 && (
              <View style={styles.navigationContainer}>
                <TouchableOpacity
                  style={styles.navButton}
                  onPress={handlePrevious}
                >
                  <Text style={styles.navButtonText}>Previous</Text>
                </TouchableOpacity>
                <Text style={styles.pageCounter}>
                  {currentIndex + 1} / {documentUrls.length}
                </Text>
                <TouchableOpacity
                  style={styles.navButton}
                  onPress={handleNext}
                >
                  <Text style={styles.navButtonText}>Next</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ) : (
          <Text style={styles.noDocumentText}>No document available</Text>
        )}

        <DocumentUploader
          documentType={docKeyStr}
          applicationId={applicationIdStr}
          stepIndex={stepIndexNum}
          docName={documentNameStr}
          onUpload={handleReplace}
        />

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
      </View>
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
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    width: '100%',
  },
  navButton: {
    backgroundColor: '#3498db',
    padding: 10,
    borderRadius: 5,
  },
  navButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  pageCounter: {
    color: '#fff',
    fontSize: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: 10,
    fontSize: 16,
  },
});
