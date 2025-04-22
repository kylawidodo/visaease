import { useState, useCallback, useEffect } from "react";
import {
  Modal,
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Platform,
  Alert,
  Image,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import WebView from "react-native-webview";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import { getCurrentUser } from "../services/authService";

type PrintModalProps = {
  previewVisible: boolean;
  setPreviewVisible: (visible: boolean) => void;
  pdfUri: string | null;
  setPdfUri: (uri: string | null) => void;
  documentImages: { [key: string]: string[] | null };
};

export default function PrintModal({
  previewVisible,
  setPreviewVisible,
  pdfUri,
  setPdfUri,
  documentImages,
}: PrintModalProps) {
  const [viewMode, setViewMode] = useState<"list" | "pdf">("list");
  //const [pdfUri, setPdfUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPrintActionModalVisible, setIsPrintActionModalVisible] =
    useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  const documents = [
    { name: "Passport", key: "passport" },
    { name: "Birth Certificate", key: "birthCertificate" },
    { name: "Old Passport", key: "oldPassport" },
    { name: "Proof of Residence", key: "residenceProof" },
    { name: "I-20", key: "i20" },
    { name: "I-94", key: "i94" },
  ];

  useEffect(() => {
    if (!previewVisible) {
      setViewMode("list");
    }
  }, [previewVisible]);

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
      console.log("Print error:", error);
      // Alert.alert(
      //   "Print Error",
      //   "An error occurred while trying to print the documents."
      // );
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
    setIsPrintActionModalVisible(false);
  };

  const getNameFromKey = (key: string) => {
    const document = documents.find((doc) => doc.key === key);
    return document ? document.name : key;
  };

  {
    /* Print Preview Modal */
  }
  return (
    <>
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
                {Object.entries(documentImages).map(([key, urls]) => {
                  if (!urls || urls.length === 0) return null;

                  return (
                    <View key={key} style={styles.previewItem}>
                      <Text style={styles.previewTitle}>
                        {getNameFromKey(key)}
                      </Text>
                      {urls.length > 1 ? (
                        <Text style={styles.previewCount}>
                          Number of documents: {urls.length}
                        </Text>
                      ) : null}

                      <View style={styles.previewImageContainer}>
                        {urls.map((url, index) => (
                          <Image
                            key={index}
                            source={{ uri: url }}
                            style={styles.previewImage}
                            resizeMode="contain"
                          />
                        ))}
                      </View>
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
                onPress={() => {
                  handlePrint(true);
                  setIsPrinting(false);
                }}
                disabled={isLoading}
              >
                <Text style={styles.modalButtonText}>
                  {isLoading && !isPrinting ? "Processing..." : "Share PDF"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.printActionButton]}
                onPress={() => {
                  handlePrint(false);
                  setIsPrinting(true);
                }}
                disabled={isLoading}
              >
                <Text style={styles.modalButtonText}>
                  {isLoading && isPrinting
                    ? "Processing..."
                    : "Print Documents"}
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
    </>
  );
}

const styles = StyleSheet.create({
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
  previewCount: {
    fontSize: 14,
    color: "#ccc",
  },
});
