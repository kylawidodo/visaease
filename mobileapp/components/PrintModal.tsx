import React, { useState, useEffect } from "react";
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
import WebView from "react-native-webview";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import * as FileSystem from "expo-file-system";
import { useAppTheme } from "@/app/hooks/useAppTheme";

import { documentNameMap, displayDocName } from "../utils/documentNames";

type PrintModalProps = {
  previewVisible: boolean;
  setPreviewVisible: (visible: boolean) => void;
  documentImages: { [key: string]: string[] | null };
};

export default function PrintModal({
  previewVisible,
  setPreviewVisible,
  documentImages,
}: PrintModalProps) {
  const { colors } = useAppTheme();
  const [viewMode, setViewMode] = useState<"list" | "pdf">("list");
  const [pdfUri, setPdfUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPrintActionModalVisible, setIsPrintActionModalVisible] =
    useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  const documents = Object.entries(documentNameMap).map(([key, name]) => ({
    name,
    key,
  }));

  useEffect(() => {
    if (!previewVisible) {
      setViewMode("list");
    } else {
      handlePrintPreview();
    }
  }, [previewVisible]);

  // Generate HTML for print preview and printing
  const generatePrintContent = () => {
    const uploadedDocs = Object.entries(documentImages).filter(
      ([_, urls]) => urls && urls.length > 0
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

    uploadedDocs.forEach(([docName, urls], index) => {
      if (!urls) return; // Skip if urls is null

      const isLastItem = index === uploadedDocs.length - 1;

      htmlContent += `
          <div class="document-container">
            <div class="document-title">${docName}</div>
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

  // Count all uploaded documents across all document types
  const uploadedDocumentsCount = Object.values(documentImages).reduce(
    (count, urls) => (urls ? count + urls.length : count),
    0
  );

  // Handle second modal close
  const handlePrintModalClose = () => {
    // Just close the print action modal without affecting the preview modal
    setIsPrintActionModalVisible(false);
  };

  const getNameFromKey = (key: string) => {
    const document = documents.find((doc) => doc.key === key);
    return document ? document.name : displayDocName(key);
  };

  // Fix the onPress handler type error
  const handlePrintAction = () => {
    handlePrint(false);
    setIsPrinting(true);
  };

  {
    /* Print Preview Modal */
  }
  return (
    <>
      <Modal
        visible={previewVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setPreviewVisible(false)}
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Document Preview
            </Text>
              <TouchableOpacity
                style={styles.closeButtonContainer}
              onPress={() => setPreviewVisible(false)}
              >
              <Text style={[styles.closeButton, { color: colors.primary }]}>Close</Text>
              </TouchableOpacity>
          </View>

          <View style={styles.previewContainer}>
            {isLoading ? (
              <ActivityIndicator size="large" color={colors.primary} />
            ) : viewMode === "list" ? (
              <ScrollView style={styles.previewContainer}>
                {Object.entries(documentImages).map(([key, urls]) => {
                  if (!urls || urls.length === 0) return null;

                  return (
                    <View key={key} style={[styles.previewItem, { backgroundColor: colors.card }]}>
                      <Text style={[styles.previewTitle, { color: colors.text }]}>
                        {getNameFromKey(key)}
                      </Text>
                      {urls.length > 1 ? (
                        <Text style={[styles.previewCount, { color: colors.textSecondary }]}>
                          Number of documents: {urls.length}
                        </Text>
                      ) : null}

                      <View style={[styles.previewImageContainer, { borderColor: colors.border }]}>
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
              <View style={[styles.pdfContainer, { backgroundColor: colors.card }]}>
                <WebView
                  source={{ uri: pdfUri }}
                  style={styles.pdfView}
                  renderLoading={() => (
                    <ActivityIndicator size="large" color={colors.primary} />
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
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                  Generating PDF preview...
                </Text>
              </View>
            )}
          </View>

          <View style={[styles.modalFooter, { borderTopColor: colors.border }]}>
            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={[styles.modalButton, styles.shareButton, { backgroundColor: colors.primary }]}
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
                style={[styles.modalButton, styles.printActionButton, { backgroundColor: colors.success }]}
                onPress={handlePrintAction}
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
        transparent={true}
        animationType="fade"
      >
        <View style={[styles.actionModalContainer, { backgroundColor: colors.overlay }]}>
          <View style={[styles.actionModalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.actionModalTitle, { color: colors.text }]}>
              Print Options
            </Text>
              <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.primary }]}
              onPress={handlePrintAction}
              disabled={isPrinting}
              >
              <Text style={styles.actionButtonText}>
                {isPrinting ? "Printing..." : "Print"}
              </Text>
              </TouchableOpacity>
              <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.secondary }]}
                onPress={() => {
                handlePrint(true);
                }}
            >
              <Text style={styles.actionButtonText}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.error }]}
              onPress={handlePrintModalClose}
              >
              <Text style={styles.actionButtonText}>Cancel</Text>
              </TouchableOpacity>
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
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: Platform.OS === "ios" ? 5 : 20,
    marginTop: Platform.OS === "android" ? 30 : 10,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  closeButtonContainer: {
    padding: 10,
  },
  closeButton: {
    fontSize: 16,
    padding: 5,
  },
  previewContainer: {
    flex: 1,
    padding: 15,
  },
  previewItem: {
    marginBottom: 20,
    borderRadius: 8,
    padding: 15,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  previewImageContainer: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: "hidden",
  },
  previewImage: {
    width: "100%",
    height: 200,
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
  },
  actionModalContent: {
    width: "80%",
    padding: 20,
    borderRadius: 10,
  },
  actionModalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  actionButton: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: "center",
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  previewCount: {
    fontSize: 14,
    color: "#ccc",
  },
});
