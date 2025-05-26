// app/documents.tsx
import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import DocumentUploader from "../components/DocumentUploader";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import { getCurrentUser } from "../services/authService";
import PrintModal from "@/components/PrintModal";
import { useAppTheme } from "@/app/hooks/useAppTheme";
import { MaterialIcons } from "@expo/vector-icons";

// List of supported documents
const documents = [
  { name: "Passport", key: "passport" },
  { name: "Birth Certificate", key: "birthCertificate" },
  { name: "Old Passport", key: "oldPassport" },
  { name: "Proof of Residence", key: "residenceProof" },
  { name: "Driver's License / ID", key: "driversLicense" },
  { name: "Bank Statements", key: "bankStatements" },
  { name: "Employment Letter", key: "employmentLetter" },
  { name: "Travel Insurance", key: "travelInsurance" },
  { name: "Marriage Certificate", key: "marriageCertificate" },
  { name: "Educational Certificates", key: "educationalCertificates" },
  { name: "Vaccination Records", key: "vaccinationRecords" },
];

export default function DocumentsScreen() {
  const { colors } = useAppTheme();
  const [documentImages, setDocumentImages] = useState<{
    [key: string]: string | null;
  }>({});
  const [previewVisible, setPreviewVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Load all documents from FIREBASE in real-time
  useFocusEffect(
    useCallback(() => {
      const user = getCurrentUser();
      if (!user) return;

      console.log("📄 Setting up Firestore real-time listeners...");

      // Object to store document URLs
      let storedImages: { [key: string]: string | null } = {};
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
              storedImages[docObj.key] = docSnap.data().url;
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
  const handleUpload = (docKey: string, uri: string) => {
    setDocumentImages((prev) => ({ ...prev, [docKey]: uri }));
  };

  // Count uploaded documents
  const uploadedDocumentsCount = Object.values(documentImages).filter(
    (url) => url !== null
  ).length;

  return (
    <View style={[styles.mainContainer, { backgroundColor: colors.background }]}>
      {/* Scrollable document list */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
      >
        {documents.map((doc, index) => {
          const isUploaded =
            documentImages[doc.key] !== null &&
            documentImages[doc.key] !== undefined;
          return (
            <View key={index} style={[styles.documentRow, { backgroundColor: colors.card }]}>
              <Text style={[styles.documentText, { color: '#000000' }]}>{doc.name}</Text>

              {!isUploaded ? (
                <DocumentUploader
                  documentType={doc.key}
                  onUpload={(uri) => handleUpload(doc.key, uri)}
                />
              ) : (
                <TouchableOpacity
                  style={[styles.viewButton, { backgroundColor: '#2ecc71' }]}
                  onPress={() =>
                    router.push({
                      pathname: "/document-viewer",
                      params: {
                        imageUri: documentImages[doc.key],
                        documentName: doc.name,
                        docKey: doc.key,
                      },
                    })
                  }
                >
                  <Text style={styles.statusText}>View</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Fixed Print button at the bottom */}
      <View style={styles.printButtonContainer}>
        <TouchableOpacity
          style={[
            styles.printMainButton,
            { backgroundColor: colors.primary },
            uploadedDocumentsCount === 0 ? { backgroundColor: colors.disabled } : null,
          ]}
          onPress={() => {
            setPreviewVisible(true);
          }}
          disabled={uploadedDocumentsCount === 0 || isLoading}
          activeOpacity={0.8}
        >
          <MaterialIcons name="print" size={24} color="#FFFFFF" style={styles.printIcon} />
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
        documentImages={Object.fromEntries(
          Object.entries(documentImages).map(([key, value]) => [
            key,
            value === null ? null : [value],
          ])
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    flexDirection: 'column',
  },
  scrollView: {
    flex: 1,
    padding: 20,
  },
  scrollViewContent: {
    paddingBottom: 20,
  },
  backButtonText: {
    fontSize: 16,
    color: "blue",
  },
  documentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  documentText: {
    fontSize: 16,
    flex: 1,
  },
  viewButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    minWidth: 80,
    alignItems: "center",
  },
  statusText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
  printButtonContainer: {
    backgroundColor: "transparent",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  printMainButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  printIcon: {
    marginRight: 8,
  },
  printButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: "#25292e",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: Platform.OS === "ios" ? 10 : 20,
    marginTop: Platform.OS === "android" ? 30 : 10,
    borderBottomWidth: 1,
    borderBottomColor: "#444",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  closeButtonContainer: {
    padding: 10,
  },
  closeButton: {
    fontSize: 16,
    color: "#3498db",
    padding: 5,
  },
  previewContainer: {
    flex: 1,
    padding: 15,
  },
  previewItem: {
    marginBottom: 20,
    backgroundColor: "#333",
    borderRadius: 8,
    padding: 15,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#fff",
  },
  previewImageContainer: {
    borderWidth: 1,
    borderColor: "#444",
    borderRadius: 8,
    overflow: "hidden",
  },
  previewImageWrapper: {
    height: 200,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#444",
  },
  previewImagePlaceholder: {
    color: "#fff",
    fontSize: 14,
  },
  previewImage: {
    width: "100%",
    height: 200,
    backgroundColor: "#444",
  },
  pdfContainer: {
    flex: 1,
    backgroundColor: "#333",
  },
  pdfView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#fff",
    marginTop: 10,
    fontSize: 16,
  },
  headerButtons: {
    flexDirection: "row",
    alignItems: "center",
  },
  viewToggleButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginRight: 10,
    backgroundColor: "#444",
  },
  activeToggle: {
    backgroundColor: "#3498db",
  },
  viewToggleText: {
    color: "#fff",
    fontSize: 14,
  },
  modalFooter: {
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 35 : 20,
    borderTopWidth: 1,
    borderTopColor: "#444",
  },
  modalButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modalButton: {
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    flex: 1,
    marginHorizontal: 5,
  },
  shareButton: {
    backgroundColor: "#3498db",
  },
  printActionButton: {
    backgroundColor: "#2ecc71",
  },
  modalButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  // Action Modal styles
  actionModalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  actionModalContent: {
    width: "80%",
    backgroundColor: "#333",
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  actionModalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 15,
  },
  actionModalText: {
    fontSize: 16,
    color: "#fff",
    marginBottom: 20,
    textAlign: "center",
  },
  actionModalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  actionModalButton: {
    padding: 12,
    borderRadius: 5,
    alignItems: "center",
    flex: 1,
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: "#7f8c8d",
  },
  confirmButton: {
    backgroundColor: "#2ecc71",
  },
  actionModalButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
