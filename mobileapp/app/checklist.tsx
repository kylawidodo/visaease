import React, { useEffect, useState, useCallback } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Platform,
  Linking,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { getDocs } from "firebase/firestore";
import * as Print from "expo-print";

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
import { checklist_steps_indo_neth } from "@/data/checklist_steps_indo_short_stay";
import { checklist_steps_indo_china } from "@/data/checklist_steps_china_tourist";
import { checklist_steps_usa_vietnam } from "@/data/checklist_steps_usa_vietnam";
import { checklist_steps_china_business } from "@/data/checklist_steps_china_business";
import { checklist_steps_china_exchange } from "@/data/checklist_steps_china_exchange";
import { checklist_steps_china_work } from "@/data/checklist_steps_china_work";
import { checklist_steps_china_study } from "@/data/checklist_steps_china_study";
import { checklist_steps_indo_neth_airport_transit } from "@/data/checklist_steps_indo_neth_airporttransitvisa";
import { checklist_steps_indo_neth_orange_carpet } from "@/data/checklist_steps_indo_neth_orange_carpet";
import { consulatesNetherlands } from "@/data/consulates_netherlands";
import { consulatesChina } from "@/data/consulates_china";
import { consulatesVietnam } from "@/data/consulates_vietnam";

// UI components
import StepCard from "@/components/StepCard";
import { StepCardProps } from "@/types/StepCardProps";
import { MaterialIcons } from "@expo/vector-icons";
import PrintModal from "@/components/PrintModal";
import { injectDynamicConsulateStep } from "@/utils/dynamicConsulateStep";

// Theme imports
import { useAppTheme } from "@/app/hooks/useAppTheme";
const CIRCLE_SIZE = 24; // Circle diameter
const LINE_WIDTH = 2; // Line width

type Consulate = {
  city: string;
  address: string;
  openHours: string;
  appointmentLink?: string;
};

export const getNearestConsulateGeneric = (
  userLocation: { city?: string | null; country?: string | null },
  consulates: Consulate[]
): Consulate | null => {
  if (!userLocation?.city || !userLocation?.country) return null;
  const userCity = userLocation.city.toLowerCase();
  const nearestConsulate = consulates.find(
    (consulate) =>
      consulate.city.toLowerCase().includes(userCity) ||
      userCity.includes(consulate.city.toLowerCase())
  );
  return nearestConsulate || consulates[0];
};

export default function Checklist() {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const { applicationId } = useLocalSearchParams<{ applicationId?: string }>();
  const [lineX, setLineX] = useState(0);
  const [userLocation, setUserLocation] = useState<{
    city?: string | null;
    country?: string | null;
    latitude?: number | null;
    longitude?: number | null;
  } | null>(null);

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
  const [uploadedDocs, setUploadedDocs] = useState<any[]>([]);

  // Keep track of templateKey if we have multiple possible templates
  const [templateKey, setTemplateKey] = useState<string | null>(null);

  const haveStepsChanged = (
    oldSteps: StepCardProps[],
    newSteps: StepCardProps[]
  ) => {
    if (oldSteps.length !== newSteps.length) return true;
    for (let i = 0; i < oldSteps.length; i++) {
      if (oldSteps[i].completed !== newSteps[i].completed) return true;
      if (oldSteps[i].visible !== newSteps[i].visible) return true;
      if (oldSteps[i].dropdownResponse !== newSteps[i].dropdownResponse)
        return true;
    }
    return false;
  };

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

  useEffect(() => {
    const loadUserLocation = async () => {
      const user = getCurrentUser();
      if (!user) return;

      try {
        const userDocRef = doc(db, "users", user.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          const userData = userDocSnap.data();
          if (userData.location) {
            setUserLocation({
              city: userData.location.city,
              country: userData.location.country,
              latitude:
                typeof userData.location.latitude === "number"
                  ? userData.location.latitude
                  : undefined,
              longitude:
                typeof userData.location.longitude === "number"
                  ? userData.location.longitude
                  : undefined,
            });
          }
        }
      } catch (error) {
        console.error("Error loading user location:", error);
      }
    };

    loadUserLocation();
  }, []);

  // 2️⃣ **Once we have `templateKey`, fetch local steps & Firestore data**
  useEffect(() => {
    if (!templateKey) return;

    let localSteps: StepCardProps[];
    switch (templateKey) {
      case "indo_neth":
        localSteps = injectDynamicConsulateStep(
          checklist_steps_indo_neth,
          {
            ...(userLocation || {}),
            latitude:
              typeof userLocation?.latitude === "number"
                ? userLocation.latitude
                : undefined,
            longitude:
              typeof userLocation?.longitude === "number"
                ? userLocation.longitude
                : undefined,
          } as {
            city?: string | null;
            country?: string | null;
            latitude?: number;
            longitude?: number;
          },
          consulatesNetherlands,
          "Visit Dutch Consulate",
          true
        );
        break;
      case "china":
        localSteps = injectDynamicConsulateStep(
          checklist_steps_indo_china,
          {
            ...(userLocation || {}),
            latitude:
              typeof userLocation?.latitude === "number"
                ? userLocation.latitude
                : undefined,
            longitude:
              typeof userLocation?.longitude === "number"
                ? userLocation.longitude
                : undefined,
          } as {
            city?: string | null;
            country?: string | null;
            latitude?: number;
            longitude?: number;
          },
          consulatesChina,
          "Visit Chinese Consulate"
        );
        break;
      case "china_business":
        localSteps = injectDynamicConsulateStep(
          checklist_steps_china_business,
          {
            ...(userLocation || {}),
            latitude:
              typeof userLocation?.latitude === "number"
                ? userLocation.latitude
                : undefined,
            longitude:
              typeof userLocation?.longitude === "number"
                ? userLocation.longitude
                : undefined,
          } as {
            city?: string | null;
            country?: string | null;
            latitude?: number;
            longitude?: number;
          },
          consulatesChina,
          "Visit Chinese Consulate"
        );
        break;
      case "china_exchange":
        localSteps = injectDynamicConsulateStep(
          checklist_steps_china_exchange,
          {
            ...(userLocation || {}),
            latitude:
              typeof userLocation?.latitude === "number"
                ? userLocation.latitude
                : undefined,
            longitude:
              typeof userLocation?.longitude === "number"
                ? userLocation.longitude
                : undefined,
          } as {
            city?: string | null;
            country?: string | null;
            latitude?: number;
            longitude?: number;
          },
          consulatesChina,
          "Visit Chinese Consulate"
        );
        break;
      case "china_work":
        localSteps = injectDynamicConsulateStep(
          checklist_steps_china_work,
          {
            ...(userLocation || {}),
            latitude:
              typeof userLocation?.latitude === "number"
                ? userLocation.latitude
                : undefined,
            longitude:
              typeof userLocation?.longitude === "number"
                ? userLocation.longitude
                : undefined,
          } as {
            city?: string | null;
            country?: string | null;
            latitude?: number;
            longitude?: number;
          },
          consulatesChina,
          "Visit Chinese Consulate"
        );
        break;
      case "china_study":
        localSteps = injectDynamicConsulateStep(
          checklist_steps_china_study,
          {
            ...(userLocation || {}),
            latitude:
              typeof userLocation?.latitude === "number"
                ? userLocation.latitude
                : undefined,
            longitude:
              typeof userLocation?.longitude === "number"
                ? userLocation.longitude
                : undefined,
          } as {
            city?: string | null;
            country?: string | null;
            latitude?: number;
            longitude?: number;
          },
          consulatesChina,
          "Visit Chinese Consulate"
        );
        break;
      case "usa_vietnam":
        localSteps = injectDynamicConsulateStep(
          checklist_steps_usa_vietnam,
          {
            ...(userLocation || {}),
            latitude:
              typeof userLocation?.latitude === "number"
                ? userLocation.latitude
                : undefined,
            longitude:
              typeof userLocation?.longitude === "number"
                ? userLocation.longitude
                : undefined,
          } as {
            city?: string | null;
            country?: string | null;
            latitude?: number;
            longitude?: number;
          },
          consulatesVietnam,
          "Visit Vietnamese Consulate"
        );
        break;
      case "indo_neth_airport_transit":
        localSteps = injectDynamicConsulateStep(
          checklist_steps_indo_neth_airport_transit,
          {
            ...(userLocation || {}),
            latitude:
              typeof userLocation?.latitude === "number"
                ? userLocation.latitude
                : undefined,
            longitude:
              typeof userLocation?.longitude === "number"
                ? userLocation.longitude
                : undefined,
          },
          consulatesNetherlands,
          "Visit Dutch Consulate",
          true
        );
        break;
      case "indo_neth_orange_carpet":
        localSteps = injectDynamicConsulateStep(
          checklist_steps_indo_neth_orange_carpet,
          {
            ...(userLocation || {}),
            latitude:
              typeof userLocation?.latitude === "number"
                ? userLocation.latitude
                : undefined,
            longitude:
              typeof userLocation?.longitude === "number"
                ? userLocation.longitude
                : undefined,
          },
          consulatesNetherlands,
          "Visit Dutch Consulate",
          true
        );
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
        let updated = [...localSteps];
        const docFetchPromises: Array<Promise<void>> = [];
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
              docsArr.length === 0 && // nothing under the step
              typeof updated[idx].upload === "string" &&
              [
                "passport",
                "birthCertificate",
                "oldPassport",
                "residenceProof",
                "driversLicense",
              ].includes(updated[idx].upload!)
            ) {
              const key = updated[idx].upload!;
              const gSnap = await getDoc(
                doc(db, "users", user.uid, "documents", key)
              );
              if (gSnap.exists()) {
                const g = gSnap.data();
                const fallback = {
                  docId: key,
                  name: key,
                  urls: g.urls || [g.url], // keep array shape
                  type: key,
                  updatedAt: g.updatedAt,
                  referenceGlobal: true,
                };
                docsArr.push(fallback);

                // keep print preview counters in sync
                setDocumentImages((prev) => ({
                  ...prev,
                  [key]: fallback.urls,
                }));
              }
            }

            updated[idx] = {
              ...updated[idx],
              uploadedDocs: docsArr,
            };

            // Update allDocs with this step's documents
            allDocs = [...allDocs, ...docsArr];
            setUploadedDocs(allDocs);

            //setSteps([...updated]);
            setSteps((prevSteps) => {
              if (haveStepsChanged(prevSteps, updated)) {
                return updated;
              }
              return prevSteps;
            });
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
  }, [templateKey, userLocation]);

  // 3️⃣ **Toggle Step Completion → Sync with Firestore**
  const toggleStep = async (index: number, completedValue?: boolean) => {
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
      const newCompletedValue =
        completedValue !== undefined ? completedValue : !steps[index].completed;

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
          await toggleStep(i, true);
        }
      }

      console.log("✅ All steps marked as completed.");
    } catch (error) {
      console.error("❌ Error completing application:", error);
    }
  };

  const handleDropdownSelect = async (index: number, selected: string) => {
    if (!steps[index].dropdown || !steps[index].childSteps) return;

    console.log("Selected dropdown option: ", selected);

    // the dependents of this step. get it? it's funny
    const stepchildren = steps[index].childSteps!;
    const targetValue = selected === "Yes";

    for (let i = 0; i < stepchildren.length; i++) {
      const childI = stepchildren[i];
      const currentVisible = steps[childI].visible;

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

  // Count uploaded documents by checking all steps' uploadedDocs
  const uploadedDocumentsCount = steps.reduce((count, step) => {
    if (step.uploadedDocs) {
      return count + step.uploadedDocs.length;
    }
    return count;
  }, 0);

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
                    subtitleComponent={step.subtitleComponent}
                    downloadLink={step.downloadLink}
                    visitLink={step.visitLink}
                    upload={step.upload}
                    dropdown={step.dropdown}
                    uploadedDocs={step.uploadedDocs}
                    onContinue={(val) => toggleStep(index, val)}
                    dropdownResponse={step.dropdownResponse || undefined}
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
            <View style={[styles.stepCircle, styles.stepCircleUtility]} />
            <TouchableOpacity
              style={[styles.finishButton]}
              onPress={handleFinishApplication}
            >
              <Text style={styles.finishButtonText}>Mark All As Complete</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.stepRow}>
            <View style={[styles.stepCircle, styles.stepCircleUtility]} />
            <TouchableOpacity
              style={[styles.printButton]}
              onPress={() => setPreviewVisible(true)}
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

      <PrintModal
        previewVisible={previewVisible}
        setPreviewVisible={setPreviewVisible}
        documentImages={documentImages}
      />
    </ScrollView>
  );
}

// ✅ **Dynamic Styles Function**
const createStyles = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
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
      backgroundColor: colors.border,
      top: 0,
      height: "100%",
      zIndex: 1,
    },
    stepCircle: {
      width: CIRCLE_SIZE,
      height: CIRCLE_SIZE,
      borderRadius: CIRCLE_SIZE / 2,
      borderWidth: 2,
      borderColor: colors.border,
      backgroundColor: colors.card,
      zIndex: 2,
      justifyContent: "center",
      alignItems: "center",
    },
    stepCircleCompleted: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    stepCircleUtility: {
      backgroundColor: colors.border,
    },
    stepCard: {
      flex: 1,
      marginLeft: 10,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
      borderRadius: 10,
      backgroundColor: colors.card,
      shadowColor: colors.text,
      shadowOpacity: 0.1,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
      alignItems: "flex-start",
      justifyContent: "flex-start",
      position: "relative",
      marginBottom: 10,
    },
    stepCardCompleted: {
      backgroundColor: colors.cardAccent,
      opacity: 1,
      borderColor: colors.border,
    },
    finishButton: {
      backgroundColor: colors.successDark,
      padding: 15,
      borderRadius: 8,
      alignItems: "center",
      flex: 1,
      marginLeft: 10,
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    printButton: {
      backgroundColor: colors.primary,
      padding: 15,
      borderRadius: 10,
      alignItems: "center",
      flex: 1,
      marginLeft: 10,
      justifyContent: "center",
      shadowColor: colors.text,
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
  });
