import React, { useEffect, useState, useCallback } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  SafeAreaView,
  Platform,
  Image,
  ActivityIndicator,
  Modal,
  Button,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import {
  getDocs,
  QueryDocumentSnapshot,
  DocumentData,
  writeBatch,
} from "firebase/firestore";
import { WebView } from "react-native-webview";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

// Firestore imports
import {
  doc,
  getDoc,
  collection,
  onSnapshot,
  updateDoc,
  setDoc,
} from "firebase/firestore";
import { db } from "@/services/firebaseConfig";
import { getCurrentUser } from "@/services/authService";

// Local step definitions
import { checklist_steps_indo_neth } from "@/data/checklist_steps_indo_neth";
import { checklist_steps_indo_china } from "@/data/checklist_steps_indo_china";

// UI components
import StepCard from "@/components/StepCard";
import { StepCardProps } from "@/types/StepCardProps";
import { MaterialIcons } from "@expo/vector-icons";

const CIRCLE_SIZE = 24; // Circle diameter
const LINE_WIDTH = 2; // Line width

export default function Checklist() {
  const { applicationId } = useLocalSearchParams<{ applicationId?: string }>();
  const [lineX, setLineX] = useState(0);

  // We'll store the final steps (merged from local + Firestore) in state
  const [steps, setSteps] = useState<StepCardProps[]>([]);
  const [subListeners, setSubListeners] = useState<Array<() => void>>([]);

  // Print Documents related states
  const [documentImages, setDocumentImages] = useState<{
    [key: string]: string[] | null;
  }>({});
  const [previewVisible, setPreviewVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [pdfUri, setPdfUri] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "pdf">("list");
  const [isPrintActionModalVisible, setIsPrintActionModalVisible] =
    useState(false);
  const [uploadedDocs, setUploadedDocs] = useState<any[]>([]);
  const [dropdownResult, setDropdownResult] = useState<string | undefined>(
    undefined
  );

  // Keep track of templateKey if we have multiple possible templates
  const [templateKey, setTemplateKey] = useState<string | null>(null);

  useEffect(() => {
    const loadApplicationData = async () => {
      const user = getCurrentUser();
      if (!user || !applicationId) return;

      const appDocRef = doc(
        db,
        "users",
        user.uid,
        "applications",
        applicationId
      );
      const appSnap = await getDoc(appDocRef);
      if (!appSnap.exists()) return;

      const appData = appSnap.data();
      if (appData.templateKey) {
        console.log("Loaded Template Key:", appData.templateKey);
        setTemplateKey(appData.templateKey);
      } else {
        console.warn("No templateKey found on application doc.");
      }
    };

    loadApplicationData();
  }, [applicationId]);

  // 2️⃣ **Once we have `templateKey`, fetch local steps & Firestore data**
  useEffect(() => {
    if (!templateKey) return;

    let localSteps: StepCardProps[];
    switch (templateKey) {
      case "indo_neth":
        localSteps = checklist_steps_indo_neth;
        break;
      case "china":
        localSteps = checklist_steps_indo_china;
        break;
      default:
        console.warn("Unknown templateKey:", templateKey);
        return;
    }
    setSteps(localSteps);

    const user = getCurrentUser();
    if (!user || !applicationId) return;

    // **Set up Firestore listener for step progress**
    const stepsCollectionRef = collection(
      db,
      "users",
      user.uid,
      "applications",
      applicationId,
      "steps"
    );

    const mainUnsubscribe = onSnapshot(
      stepsCollectionRef,
      async (stepsSnap) => {
        const updated = [...localSteps];
        // For each doc in stepsSnap, e.g. doc.id === "0" or "1"
        stepsSnap.forEach((stepDoc) => {
          const stepIndex = parseInt(stepDoc.id, 10);
          if (isNaN(stepIndex)) return; // skip weird doc IDs

          const stepData = stepDoc.data();
          updated[stepIndex] = {
            ...updated[stepIndex],
            completed: stepData.completed ?? false,
            visible: stepData.visible ?? true,
            dropdownResponse: stepData.dropdownResponse ?? null,
          };
        });

        // Now set up sub-listeners on each step's /documents
        const newSubs: Array<() => void> = [];
        let allDocs: any[] = [];

        for (let idx = 0; idx < updated.length; idx++) {
          const docsCollectionRef = collection(
            db,
            "users",
            user.uid,
            "applications",
            applicationId,
            "steps",
            String(idx),
            "documents"
          );

          const unsubDocs = onSnapshot(docsCollectionRef, async (docsSnap) => {
            const docsArr: any[] = [];
            docsSnap.forEach((docSnap) => {
              const d = docSnap.data();
              const docData = {
                docId: docSnap.id,
                name: d.name,
                urls: d.urls || [], // Store array of URLs
                type: d.type,
                updatedAt: d.updatedAt,
              };

              docsArr.push(docData);

              // Add to our overall documents collection for printing
              if (d.urls && d.urls.length > 0) {
                setDocumentImages((prev) => ({
                  ...prev,
                  [docSnap.id]: d.urls,
                }));
              }
            });

            if (
              docsArr.length === 0 &&                       // nothing under the step
              typeof updated[idx].upload === 'string' &&
              ['passport', 'birthCertificate', 'oldPassport', 'residenceProof', 'driversLicense']
                .includes(updated[idx].upload!)
            ) {
              const key = updated[idx].upload!;
              const gSnap = await getDoc(
                doc(db, 'users', user.uid, 'documents', key)
              );
              if (gSnap.exists()) {
                const g = gSnap.data();
                const fallback = {
                  docId: key,
                  name: key,
                  urls: g.urls || [g.url],                  // keep array shape
                  type: key,
                  updatedAt: g.updatedAt,
                  referenceGlobal: true,
                };
                docsArr.push(fallback);

                // keep print preview counters in sync
                setDocumentImages(prev => ({ ...prev, [key]: fallback.urls }));
              }
            }

            updated[idx] = {
              ...updated[idx],
              uploadedDocs: docsArr,
            };

            // Update allDocs with this step's documents
            allDocs = [...allDocs, ...docsArr];
            setUploadedDocs(allDocs);

            setSteps([...updated]);
          });

          newSubs.push(unsubDocs);
        }

        // Unsubscribe old subcollection listeners, store new ones
        subListeners.forEach((fn) => fn());
        setSubListeners([mainUnsubscribe, ...newSubs]);

        // Check if all steps are completed => update status
        try {
          const appRef = doc(
            db,
            "users",
            user.uid,
            "applications",
            applicationId
          );
          const appSnap = await getDoc(appRef);
          if (!appSnap.exists()) return;

          const appData = appSnap.data();
          if (appData.status === "Approved" || appData.status === "Denied") {
            console.log(
              `🔒 App is already ${appData.status}. Skipping status update.`
            );
            setSteps(updated);
            return;
          }

          const allDone = updated.every((step) => step.completed);
          if (allDone) {
            console.log("🚀 Updating status to Pending...");
            await updateDoc(appRef, { status: "Pending" });
          } else {
            console.log("🚀 Updating status to In Progress...");
            await updateDoc(appRef, { status: "In Progress" });
          }
        } catch (err) {
          console.error("❌ Error updating application status:", err);
        }

        // Finally, push the updated steps to state (covers the initial pass)
        setSteps(updated);
      }
    );

    // Keep track of the main unsub in subListeners
    setSubListeners([mainUnsubscribe]);

    // Cleanup function on unmount
    return () => {
      mainUnsubscribe(); // unsub top-level steps
      subListeners.forEach((fn) => fn()); // unsub sub-collections
    };
  }, [templateKey, applicationId]);

  // 3️⃣ **Toggle Step Completion → Sync with Firestore**
  const toggleStep = async (index: number) => {
    const user = getCurrentUser();
    if (!user || !applicationId) return;

    const appDocRef = doc(db, "users", user.uid, "applications", applicationId);
    const appSnap = await getDoc(appDocRef);

    if (!appSnap.exists()) return;

    const appData = appSnap.data();
    if (appData.status === "Approved" || appData.status === "Denied") {
      console.log(
        `🔒 Application is already ${appData.status}. Step toggling locked.`
      );
      return; // **Exit early if already marked as Approved or Denied**
    }

    try {
      const stepRef = doc(
        db,
        "users",
        user.uid,
        "applications",
        applicationId,
        "steps",
        String(index)
      );
      const newCompletedValue = !steps[index].completed;

      console.log(`🔄 Toggling step ${index}, new value: ${newCompletedValue}`);
      await setDoc(stepRef, { completed: newCompletedValue }, { merge: true });

      // Recheck application status after updating step
      const updatedSteps = [...steps];
      updatedSteps[index].completed = newCompletedValue;
      const allStepsDone = updatedSteps.every(
        (step) => step.completed === true
      );

      console.log("✅ Checking steps after toggle...");
      console.log("✅ All steps completed:", allStepsDone);

      if (allStepsDone) {
        Alert.alert(
          "Application Completed",
          "Print your documents and bring them to your local consulate.",
          [
            {
              text: "Okay",
              onPress: () => {},
            },
          ]
        );
        console.log("🚀 Updating status to Pending...");
        await updateDoc(appDocRef, { status: "Pending" });
      } else {
        console.log("🚀 Updating status to In Progress...");
        await updateDoc(appDocRef, { status: "In Progress" });
      }
    } catch (error) {
      console.error("❌ Error toggling step:", error);
    }
  };

  const toggleVisibility = async (index: number): Promise<boolean | null> => {
    const user = getCurrentUser();
    if (!user || !applicationId) return null;

    const appDocRef = doc(db, "users", user.uid, "applications", applicationId);
    const appSnap = await getDoc(appDocRef);

    if (!appSnap.exists()) return null;

    const appData = appSnap.data();
    if (appData.status === "Approved" || appData.status === "Denied") {
      console.log(
        `🔒 Application is already ${appData.status}. Step toggling locked.`
      );
      return null; // **Exit early if already marked as Approved or Denied**
    }

    try {
      const stepRef = doc(
        db,
        "users",
        user.uid,
        "applications",
        applicationId,
        "steps",
        String(index)
      );
      const newVisibleValue = !steps[index].visible;

      console.log(
        `🔄 Toggling visibility of step ${index}, new value: ${newVisibleValue}`
      );
      await setDoc(stepRef, { visible: newVisibleValue }, { merge: true });

      setSteps((prevSteps) => {
        const newSteps = [...prevSteps];
        newSteps[index] = {
          ...newSteps[index],
          visible: newVisibleValue,
        };
        return newSteps;
      });

      return newVisibleValue;
    } catch (error) {
      console.error("❌ Error toggling visibility step:", error);
    }
    return null;
  };

  const handleFinishApplication = async () => {
    const user = getCurrentUser();
    if (!user || !applicationId) return;

    const appDocRef = doc(db, "users", user.uid, "applications", applicationId);

    try {
      // Fetch the existing application data
      const appSnap = await getDoc(appDocRef);
      if (!appSnap.exists()) return;

      const appData = appSnap.data();

      if (appData.status === "Approved" || appData.status === "Denied") {
        console.log(
          `🔒 Application is already ${appData.status}. Marking step completion locked.`
        );
        return; // Exit early if the status is already locked
      }

      // Mark each step as completed in Firestore
      const stepsCollectionRef = collection(
        db,
        "users",
        user.uid,
        "applications",
        applicationId,
        "steps"
      );
      const allSteps = await getDocs(stepsCollectionRef);

      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        // `step` operation here
        if (!steps[i].completed) {
          await toggleStep(i);
        }
      }

      console.log("✅ All steps marked as completed.");
    } catch (error) {
      console.error("❌ Error completing application:", error);
    }
  };

  const handleDropdownSelect = async (index: number, selected: string) => {
    if (!steps[index].dropdown || !steps[index].childSteps) return;

    const updatedSteps = [...steps];
    updatedSteps[index].dropdownResponse = selected;
    setSteps(updatedSteps);

    console.log("Selected dropdown option: ", selected);

    // the dependents of this step. get it? it's funny
    const stepchildren = updatedSteps[index].childSteps!;
    const targetValue = selected === "Yes";

    for (let i = 0; i < stepchildren.length; i++) {
      const childI = stepchildren[i];
      const currentVisible = updatedSteps[childI].visible;

      console.log("index is currently: ", stepchildren[i]);

      if (currentVisible !== targetValue) {
        await toggleVisibility(childI);
      }
    }

    const user = getCurrentUser();
    if (user && applicationId) {
      const stepRef = doc(
        db,
        "users",
        user.uid,
        "applications",
        applicationId,
        "steps",
        String(index)
      );
      await setDoc(stepRef, { dropdownResponse: selected }, { merge: true });
    }
  };

  // Print Documents functionality from documents.tsx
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
      console.error("Print error:", error);
      Alert.alert(
        "Print Error",
        "An error occurred while trying to print the documents."
      );
    } finally {
      setIsLoading(false);
      setIsPrintActionModalVisible(false); // Close the print action modal
    }
  };

  // Print Documents function
  const printDocuments = async () => {
    handlePrintPreview();
  };

  // Handle modal close
  const handlePrintModalClose = () => {
    setIsPrintActionModalVisible(false);
  };

  // Count uploaded documents
  const uploadedDocumentsCount = Object.keys(documentImages).filter(
    (key) => documentImages[key] !== null
  ).length;

  return (
    <ScrollView
      nestedScrollEnabled={true}
      contentContainerStyle={styles.scrollView}
    >
      {/* Vertical line connecting steps */}
      <View style={[styles.fullLine, { left: lineX }]} />
      <View style={styles.container}>
        <View style={styles.checklistWrapper}>
          {steps.map((step, index) => (
            <View key={index} style={styles.stepRow}>
              {/* Step Circle Indicator */}
              {step.visible ? (
                <TouchableOpacity
                  style={[
                    styles.stepCircle,
                    step.completed && styles.stepCircleCompleted,
                  ]}
                  onLayout={(e) => {
                    if (index === 0) {
                      const circleCenterX =
                        e.nativeEvent.layout.x + (CIRCLE_SIZE - 2);
                      setLineX(circleCenterX - LINE_WIDTH / 2);
                    }
                  }}
                  onPress={() => toggleStep(index)}
                >
                  {step.completed && (
                    <MaterialIcons name="check" size={20} color="white" />
                  )}
                </TouchableOpacity>
              ) : null}
              {/* Step Card */}
              {step.visible ? (
                <View
                  style={[
                    styles.stepCard,
                    step.completed && styles.stepCardCompleted,
                  ]}
                >
                  <StepCard
                    completed={step.completed}
                    title={step.title}
                    subtitle={step.subtitle}
                    downloadLink={step.downloadLink}
                    visitLink={step.visitLink}
                    upload={step.upload}
                    dropdown={step.dropdown}
                    uploadedDocs={step.uploadedDocs}
                    onContinue={() => toggleStep(index)}
                    dropdownResponse={dropdownResult}
                    onDropdownSelect={(selected) =>
                      handleDropdownSelect(index, selected)
                    }
                    applicationId={applicationId}
                    stepIndex={index}
                  />
                </View>
              ) : null}
            </View>
          ))}
          <View style={styles.stepRow}>
            {/* Step Circle Indicator */}
            <View style={[styles.stepCircle, styles.stepCircleCompleted]} />
            <TouchableOpacity
              style={[styles.finishButton]}
              onPress={handleFinishApplication}
            >
              <Text style={styles.finishButtonText}>Mark all as Complete</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.stepRow}>
            <View style={[styles.stepCircle, styles.stepCircleCompleted]} />
            <TouchableOpacity
              style={[styles.printButton]}
              onPress={printDocuments}
              disabled={uploadedDocumentsCount === 0 || isLoading}
            >
              <Text style={styles.finishButtonText}>
                {isLoading
                  ? "Processing..."
                  : `Print Documents (${uploadedDocumentsCount})`}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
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
                {Object.entries(documentImages).map(([key, urls], index) => {
                  if (!urls || urls.length === 0) return null;
                  return (
                    <View key={index} style={styles.previewItem}>
                      <Text style={styles.previewTitle}>{key}</Text>
                      <Text style={styles.previewCount}>
                        Number of pages: {urls.length}
                      </Text>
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
                onPress={() => handlePrint(false)}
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
    </ScrollView>
  );
}

// ✅ **Styles**
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    paddingHorizontal: 10,
  },
  checklistWrapper: {
    paddingVertical: 20,
    flexDirection: "column",
    alignItems: "center",
    position: "relative",
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    position: "relative",
  },
  fullLine: {
    position: "absolute",
    width: LINE_WIDTH,
    backgroundColor: "#ddd",
    top: 0,
    height: "100%",
    zIndex: 1,
  },
  stepCircle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    borderWidth: 2,
    borderColor: "#fff",
    backgroundColor: "#f5f5f5",
    zIndex: 2,
  },
  stepCircleCompleted: {
    backgroundColor: "#333",
  },
  stepCard: {
    flex: 1,
    marginLeft: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 16,
    borderRadius: 10,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    alignItems: "flex-start",
    justifyContent: "flex-start",
    position: "relative",
    marginBottom: 10,
  },
  stepCardCompleted: {
    backgroundColor: "#E0E0E0", // Light gray when completed
  },
  finishButton: {
    backgroundColor: "#00a86b",
    marginTop: 0,
    alignItems: "center",
    flex: 1,
    marginLeft: 10,
    padding: 14,
    borderRadius: 10,
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  printButton: {
    backgroundColor: "#00a86b",
    marginTop: 0,
    alignItems: "center",
    flex: 1,
    marginLeft: 10,
    padding: 14,
    borderRadius: 10,
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  finishButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  scrollView: {
    flexGrow: 1,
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
    borderRadius: 8,
  },
  closeButton: {
    fontSize: 16,
    color: "#3498db",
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
  previewCount: {
    fontSize: 14,
    color: "#ccc",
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
    backgroundColor: "#1E90FF",
  },
  printActionButton: {
    backgroundColor: "#00a86b",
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
