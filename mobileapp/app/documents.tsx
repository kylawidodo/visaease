// app/documents.tsx
import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import DocumentUploader from "../components/DocumentUploader";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import { getCurrentUser } from "../services/authService";
import * as Print from "expo-print";
import PrintModal from "@/components/PrintModal";

// List of supported documents
const documents = [
  { name: "Passport", key: "passport" },
  { name: "Birth Certificate", key: "birthCertificate" },
  { name: "Old Passport", key: "oldPassport" },
  { name: "Proof of Residence", key: "residenceProof" },
  { name: "I-20", key: "i20" },
  { name: "I-94", key: "i94" },
];

export default function DocumentsScreen() {
  const [documentImages, setDocumentImages] = useState<{
    [key: string]: string[] | null;
  }>({});
  const [previewVisible, setPreviewVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [pdfUri, setPdfUri] = useState<string | null>(null);
  const router = useRouter();

  // Load all documents from FIREBASE in real-time
  useFocusEffect(
    useCallback(() => {
      const user = getCurrentUser();
      if (!user) return;

      console.log("📄 Setting up Firestore real-time listeners...");

      // Object to store document URLs
      let storedImages: { [key: string]: string[] | null } = {};
      let unsubscribeFunctions: (() => void)[] = []; // Store all unsubscribe functions

      // Loop through each document type and listen for changes
      for (const docObj of documents) {
        const docRef = doc(db, `users/${user.uid}/documents`, docObj.key);

        // Create a real-time listener for this document
        const unsubscribe = onSnapshot(
          docRef,
          (docSnap) => {
            if (docSnap.exists()) {
              console.log(`✅ Document ${docObj.key} found, updating state.`);
              storedImages[docObj.key] = docSnap.data().urls || [];
            } else {
              console.log(`❌ Document ${docObj.key} deleted, updating UI.`);
              storedImages[docObj.key] = null;
            }

            // Update the state with the new document data
            setDocumentImages({ ...storedImages });
          },
          (error) => {
            console.error(
              `🔥 Firestore error listening to ${docObj.key}:`,
              error
            );
          }
        );

        // Store the unsubscribe function to clean up later
        unsubscribeFunctions.push(unsubscribe);
      }

      // Cleanup function: Unsubscribe from all listeners when component unmounts
      return () => {
        console.log("🛑 Unsubscribing from Firestore listeners...");
        unsubscribeFunctions.forEach((unsubscribe) => unsubscribe());
      };
    }, [])
  );

  // Updates state when a document is uploaded
  const handleUpload = (docKey: string, urls: string[]) => {
    setDocumentImages((prev) => ({ ...prev, [docKey]: urls }));
  };

  // Count uploaded documents
  const uploadedDocumentsCount = Object.values(documentImages).filter(
    (urls) => urls !== null && urls.length > 0
  ).length;

  return (
    <View style={styles.mainContainer}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {documents.map((doc, index) => {
          const isUploaded =
            documentImages[doc.key] !== null &&
            documentImages[doc.key] !== undefined &&
            documentImages[doc.key]!.length > 0;
          return (
            <View key={index} style={styles.documentRow}>
              <Text style={styles.documentText}>{doc.name}</Text>

              {!isUploaded ? (
                <DocumentUploader
                  documentType={doc.key}
                  onUpload={(urls) => handleUpload(doc.key, urls)}
                />
              ) : (
                <TouchableOpacity
                  style={styles.viewButton}
                  onPress={() =>
                    router.push({
                      pathname: "/document-viewer",
                      params: {
                        imageUris: JSON.stringify(documentImages[doc.key]),
                        documentName: doc.name,
                        docKey: doc.key,
                      },
                    })
                  }
                >
                  <Text style={styles.statusText}>
                    View ({documentImages[doc.key]!.length})
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Print button at the bottom */}
      <View style={styles.printButtonContainer}>
        <TouchableOpacity
          style={[
            styles.printMainButton,
            uploadedDocumentsCount === 0 ? styles.printButtonDisabled : null,
          ]}
          onPress={() => setPreviewVisible(true)}
          disabled={uploadedDocumentsCount === 0 || isLoading}
        >
          <Text style={styles.printButtonText}>
            {isLoading
              ? "Processing..."
              : `Print Documents (${uploadedDocumentsCount})`}
          </Text>
        </TouchableOpacity>
      </View>

      <PrintModal
        previewVisible={previewVisible}
        setPreviewVisible={setPreviewVisible}
        documentImages={documentImages}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#25292e",
  },
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    padding: 20,
  },
  backButtonText: {
    fontSize: 16,
    color: "blue",
  },
  documentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  documentText: {
    fontSize: 16,
    flex: 1,
  },
  viewButton: {
    backgroundColor: "#00a86b",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    minWidth: 80,
    alignItems: "center",
  },
  statusText: {
    color: "#fff",
    fontSize: 14,
  },
  printButtonContainer: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    backgroundColor: "transparent",
    paddingHorizontal: 20,
  },
  printMainButton: {
    backgroundColor: "#3498db",
    padding: 18,
    borderRadius: 10,
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  printButtonDisabled: {
    backgroundColor: "#95a5a6",
    opacity: 0.7,
  },
  printButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
