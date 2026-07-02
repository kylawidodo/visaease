import React, { useEffect, useState } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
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
  const router = useRouter();

  const { applicationId, demo } = useLocalSearchParams<{
    applicationId?: string;
    demo?: string;
  }>();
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

  // Web-only demo seed: with ?demo=1 on web (where Firestore/auth aren't available),
  // populate a sample checklist so StepCard rendering can be screenshot-verified.
  // Native/production are untouched (guarded by Platform.OS === 'web' && demo).
  useEffect(() => {
    if (Platform.OS !== "web" || !demo) return;
    setSteps(
      checklist_steps_usa_vietnam.map((s) => ({ ...s, visible: s.visible ?? true }))
    );
  }, [demo]);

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
      for (let i = 0; i < steps.length; i++) {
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
      <View style={styles.container}>
        {steps.length > 0 && (
          <View style={styles.progressCard}>
            <View style={styles.progressHeaderRow}>
              <Text style={styles.progressTitle}>Your progress</Text>
              <Text style={styles.progressCount}>
                {steps.filter((s) => s.completed).length} of {steps.length}{" "}
                complete
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.round(
                      (steps.filter((s) => s.completed).length /
                        steps.length) *
                        100
                    )}%`,
                  },
                ]}
              />
            </View>
          </View>
        )}

        {steps.length === 0 ? (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconCircle}>
              <MaterialIcons
                name="fact-check"
                size={34}
                color={colors.primary}
              />
            </View>
            <Text style={styles.emptyTitle}>No checklist yet</Text>
            <Text style={styles.emptyBody}>
              Start an application from Explore to generate your personalized
              document checklist here.
            </Text>
            <TouchableOpacity
              style={styles.emptyCtaButton}
              onPress={() => router.push("/explore")}
              accessibilityRole="button"
              accessibilityLabel="Go to Explore"
            >
              <Text style={styles.emptyCtaButtonText}>Explore visas</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.checklistWrapper}>
            {/* Vertical line connecting steps */}
            {lineX > 0 && <View style={[styles.fullLine, { left: lineX }]} />}
            {steps.map((step, index) => (
              <View key={index} style={styles.stepRow}>
                {/* Step Circle Indicator */}
                {step.visible ? (
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Step ${index + 1}, ${
                      step.completed ? "completed" : "not completed"
                    }`}
                    accessibilityState={{ checked: step.completed }}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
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
                    {step.completed ? (
                      <MaterialIcons name="check" size={16} color="white" />
                    ) : (
                      <Text style={styles.stepNumber}>{index + 1}</Text>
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
          </View>
        )}
      </View>

      {steps.length > 0 && (
        <>
          {uploadedDocumentsCount === 0 && (
            <Text style={styles.printHelperText}>
              Upload a document to enable printing.
            </Text>
          )}
          <View style={styles.actionBar}>
            <TouchableOpacity
              style={styles.finishButton}
              onPress={() =>
                Alert.alert(
                  "Mark all steps complete?",
                  "This marks every step done even if documents aren't uploaded yet.",
                  [
                    { text: "Cancel", style: "cancel" },
                    { text: "Mark All", onPress: handleFinishApplication },
                  ]
                )
              }
              accessibilityRole="button"
              accessibilityLabel="Mark all steps complete"
            >
              <MaterialIcons name="done-all" size={18} color={colors.primary} />
              <Text style={styles.finishButtonTextTonal}>Mark All Complete</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.printButton,
                (uploadedDocumentsCount === 0 || isLoading) &&
                  styles.printButtonDisabled,
              ]}
              onPress={() => setPreviewVisible(true)}
              disabled={uploadedDocumentsCount === 0 || isLoading}
              accessibilityRole="button"
              accessibilityLabel={`Print ${uploadedDocumentsCount} documents`}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <MaterialIcons name="print" size={18} color="#fff" />
              )}
              <Text style={styles.finishButtonText}>
                {isLoading
                  ? "Processing..."
                  : `Print (${uploadedDocumentsCount})`}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}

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
      paddingLeft: 4,
      flexDirection: "column",
      alignItems: "stretch",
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
    stepNumber: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.textSecondary,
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
    actionBar: {
      flexDirection: "row",
      gap: 10,
      paddingHorizontal: 16,
      paddingTop: 14,
      paddingBottom: 28,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.card,
    },
    finishButton: {
      backgroundColor: colors.surfaceHover,
      paddingVertical: 15,
      paddingHorizontal: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      flex: 1,
    },
    printButton: {
      backgroundColor: colors.primary,
      paddingVertical: 15,
      paddingHorizontal: 12,
      borderRadius: 12,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      flex: 1,
      shadowColor: colors.shadowStrong,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
      elevation: 2,
    },
    printButtonDisabled: {
      opacity: 0.5,
    },
    finishButtonText: {
      color: "#fff",
      fontSize: 15,
      fontWeight: "700",
    },
    finishButtonTextTonal: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: "700",
    },
    printHelperText: {
      color: colors.textSecondary,
      fontSize: 12.5,
      textAlign: "center",
      paddingHorizontal: 16,
      paddingTop: 14,
      backgroundColor: colors.card,
    },
    progressCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      padding: 16,
      marginTop: 16,
      marginBottom: 4,
      shadowColor: colors.shadowMedium,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 6,
      elevation: 1,
    },
    progressHeaderRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12,
    },
    progressTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "700",
    },
    progressCount: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: "600",
    },
    progressTrack: {
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.border,
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      borderRadius: 4,
      backgroundColor: colors.success,
    },
    emptyWrap: {
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 32,
      paddingVertical: 72,
    },
    emptyIconCircle: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: colors.cardAccent,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 18,
    },
    emptyTitle: {
      color: colors.text,
      fontSize: 18,
      fontWeight: "700",
      marginBottom: 8,
      textAlign: "center",
    },
    emptyBody: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 20,
      textAlign: "center",
    },
    emptyCtaButton: {
      marginTop: 20,
      backgroundColor: colors.primary,
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    emptyCtaButtonText: {
      color: "#fff",
      fontSize: 15,
      fontWeight: "700",
    },
    scrollView: {
      flexGrow: 1,
    },
  });
