// app/documents.tsx
import React, { useState, useEffect, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  SafeAreaView,
  Platform,
  Image,
  ActivityIndicator,
} from "react-native";
import { useRouter, useNavigation, usePathname } from "expo-router";
import { WebView } from "react-native-webview";
import DocumentUploader from "../components/DocumentUploader";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import { getCurrentUser } from "../services/authService";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Modal } from "react-native";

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
  const [viewMode, setViewMode] = useState<"list" | "pdf">("list");
  const [isPrintActionModalVisible, setIsPrintActionModalVisible] =
    useState(false);
  const router = useRouter();

  let isPrintCanceled: boolean = true;

  // // Override default back button behavior
  // useEffect(() => {
  //   navigation.setOptions({
  //     headerLeft: () => (
  //       <TouchableOpacity onPress={() => router.push("/profile")}>
  //         <Text style={styles.backButtonText}>◀ Back</Text>
  //       </TouchableOpacity>
  //     ),
  //   });
  // }, [navigation]);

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

  // Generate HTML for print preview and printing
  const generatePrintContent = () => {
    const uploadedDocs = documents.filter(
      (doc) => documentImages[doc.key] && documentImages[doc.key]!.length > 0
    );

    if (uploadedDocs.length === 0) {
      Alert.alert(
        "No Documents",
        "Please upload at least one document before printing."
      );
      return null;
    }

    let htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
          <style>
            body { font-family: Helvetica, Arial, sans-serif; margin: 0; padding: 20px; }
            .page-break { page-break-after: always; }
            .document-container { margin-bottom: 30px; }
            .document-title { font-size: 18px; font-weight: bold; margin-bottom: 10px; }
            .document-image { max-width: 100%; border: 1px solid #ccc; margin-bottom: 10px; }
          </style>
        </head>
        <body>
          <h1>Document Summary</h1>
    `;

    uploadedDocs.forEach((doc, index) => {
      const isLastItem = index === uploadedDocs.length - 1;
      const urls = documentImages[doc.key] || [];

      htmlContent += `
        <div class="document-container">
          <div class="document-title">${doc.name}</div>
      `;

      urls.forEach((url, urlIndex) => {
        const isLastUrl = urlIndex === urls.length - 1;
        htmlContent += `
          <img src="${url}" class="document-image" />
          ${!isLastUrl ? '<div class="page-break"></div>' : ""}
        `;
      });

      htmlContent += `
          ${!isLastItem ? '<div class="page-break"></div>' : ""}
        </div>
      `;
    });

    htmlContent += `
        </body>
      </html>
    `;

    return htmlContent;
  };

  // Handle print preview
  const handlePrintPreview = async () => {
    setIsLoading(true);
    try {
      const htmlContent = generatePrintContent();
      if (htmlContent) {
        // Generate a preview PDF
        const { uri } = await Print.printToFileAsync({
          html: htmlContent,
          base64: false,
        });
        console.log("Preview PDF file created at:", uri);

        // Format the PDF URI correctly for WebView
        const formattedUri = Platform.OS === "ios" ? uri : `file://${uri}`;

        setPdfUri(formattedUri);
        setViewMode("list");
        setPreviewVisible(true);
      }
    } catch (error) {
      console.error("Preview generation error:", error);
      Alert.alert("Error", "Could not generate preview");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle actual printing
  const handlePrint = async (shouldShare = false) => {
    isPrintCanceled = false;
    console.log("HandlePrint Set value: " + isPrintCanceled);
    setIsLoading(true);
    try {
      const htmlContent = generatePrintContent();
      if (htmlContent) {
        // Create a PDF file
        const { uri } = await Print.printToFileAsync({
          html: htmlContent,
          base64: false,
        });
        console.log("PDF file created at:", uri);

        if (shouldShare) {
          // Check if sharing is available
          const canShare = await Sharing.isAvailableAsync();

          if (canShare) {
            // Open the share dialog
            await Sharing.shareAsync(uri, {
              UTI: ".pdf",
              mimeType: "application/pdf",
            });
          } else {
            Alert.alert(
              "Sharing not available",
              "Sharing is not available on this device."
            );
          }
        } else {
          // Direct print
          await Print.printAsync({
            html: htmlContent,
          });
        }
      }
    } catch (error) {
      if (!isPrintCanceled) {
        console.log("Print action was canceled." + isPrintCanceled);
        console.error("Print error:", error);
        Alert.alert(
          "Print Error",
          "An error occurred while trying to print the documents."
        );
      }
    } finally {
      setIsLoading(false);
      handlePrintModalClose();
    }
  };

  // Count uploaded documents
  const uploadedDocumentsCount = Object.values(documentImages).filter(
    (urls) => urls !== null && urls.length > 0
  ).length;

  // Handle second modal close
  const handlePrintModalClose = () => {
    // Just close the print action modal without affecting the preview modal
    isPrintCanceled = true;
    console.log("Set value: " + isPrintCanceled);
    setIsPrintActionModalVisible(false);
  };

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
          onPress={handlePrintPreview}
          disabled={uploadedDocumentsCount === 0 || isLoading}
        >
          <Text style={styles.printButtonText}>
            {isLoading
              ? "Processing..."
              : `Print Documents (${uploadedDocumentsCount})`}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Print Preview Modal */}
      <Modal
        visible={previewVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setPreviewVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Print Preview</Text>
            <View style={styles.headerButtons}>
              <TouchableOpacity
                style={[
                  styles.viewToggleButton,
                  viewMode === "list" ? styles.activeToggle : {},
                ]}
                onPress={() => setViewMode("list")}
              >
                <Text style={styles.viewToggleText}>List View</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.viewToggleButton,
                  viewMode === "pdf" ? styles.activeToggle : {},
                ]}
                onPress={() => setViewMode("pdf")}
              >
                <Text style={styles.viewToggleText}>PDF View</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.closeButtonContainer}
                onPress={() => {
                  setPreviewVisible(false);
                  setPdfUri(null);
                }}
              >
                <Text style={styles.closeButton}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={{ flex: 1 }}>
            {viewMode === "list" ? (
              <ScrollView style={styles.previewContainer}>
                {documents.map((doc, index) => {
                  if (!documentImages[doc.key]) return null;
                  return (
                    <View key={index} style={styles.previewItem}>
                      <Text style={styles.previewTitle}>{doc.name}</Text>
                      {documentImages[doc.key] && (
                        <View style={styles.previewImageContainer}>
                          <Image
                            source={{
                              uri: documentImages[doc.key]![0] || undefined,
                            }}
                            style={styles.previewImage}
                            resizeMode="contain"
                          />
                        </View>
                      )}
                    </View>
                  );
                })}
              </ScrollView>
            ) : pdfUri ? (
              <View style={styles.pdfContainer}>
                <WebView
                  source={{ uri: pdfUri }}
                  style={styles.pdfView}
                  renderLoading={() => (
                    <ActivityIndicator size="large" color="#3498db" />
                  )}
                  startInLoadingState={true}
                  originWhitelist={["*"]}
                  scalesPageToFit={true}
                  javaScriptEnabled={true}
                  domStorageEnabled={true}
                />
              </View>
            ) : (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#3498db" />
                <Text style={styles.loadingText}>
                  Generating PDF preview...
                </Text>
              </View>
            )}
          </View>

          <View style={styles.modalFooter}>
            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={[styles.modalButton, styles.shareButton]}
                onPress={() => handlePrint(true)}
                disabled={isLoading}
              >
                <Text style={styles.modalButtonText}>
                  {isLoading ? "Processing..." : "Share PDF"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.printActionButton]}
                onPress={() => handlePrint(false)}
                disabled={isLoading}
              >
                <Text style={styles.modalButtonText}>
                  {isLoading ? "Processing..." : "Print Documents"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Print/Share Action Modal */}
      <Modal
        visible={isPrintActionModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={handlePrintModalClose}
      >
        <View style={styles.actionModalContainer}>
          <View style={styles.actionModalContent}>
            <Text style={styles.actionModalTitle}>Confirm Action</Text>
            <Text style={styles.actionModalText}>
              Do you want to proceed with printing/sharing your documents?
            </Text>

            <View style={styles.actionModalButtons}>
              <TouchableOpacity
                style={[styles.actionModalButton, styles.cancelButton]}
                onPress={handlePrintModalClose}
              >
                <Text style={styles.actionModalButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionModalButton, styles.confirmButton]}
                onPress={() => {
                  handlePrint(false);
                }}
                disabled={isLoading}
              >
                <Text style={styles.actionModalButtonText}>
                  {isLoading ? "Processing..." : "Confirm"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
