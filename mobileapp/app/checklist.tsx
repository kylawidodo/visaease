import React, { useEffect, useState } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { getDocs, QueryDocumentSnapshot, DocumentData, writeBatch } from "firebase/firestore";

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

const CIRCLE_SIZE = 24; // Circle diameter
const LINE_WIDTH = 2; // Line width

export default function Checklist() {
  const { applicationId } = useLocalSearchParams<{ applicationId?: string }>();
  const [lineX, setLineX] = useState(0);

  // We’ll store the final steps (merged from local + Firestore) in state
  const [steps, setSteps] = useState<StepCardProps[]>([]);
  const [subListeners, setSubListeners] = useState<Array<() => void>>([]);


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
    const stepsCollectionRef = collection(db, "users", user.uid, "applications", applicationId, "steps");
    
    const mainUnsubscribe = onSnapshot(stepsCollectionRef, async (stepsSnap) => {
      const updated = [...localSteps];
      // For each doc in stepsSnap, e.g. doc.id === "0" or "1"
      stepsSnap.forEach((stepDoc) => {
        const stepIndex = parseInt(stepDoc.id, 10);
        if (isNaN(stepIndex)) return; // skip weird doc IDs

        const stepData = stepDoc.data();
        updated[stepIndex] = {
          ...updated[stepIndex],
          completed: stepData.completed ?? false,
        };
      });

      // Now set up sub-listeners on each step’s /documents
      const newSubs: Array<() => void> = [];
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

        const unsubDocs = onSnapshot(docsCollectionRef, (docsSnap) => {
          const docsArr: any[] = [];
          docsSnap.forEach((docSnap) => {
            const d = docSnap.data();
            docsArr.push({
              docId: docSnap.id,
              name: d.name,
              url: d.url,
              type: d.type,
              updatedAt: d.updatedAt,
            });
          });

          updated[idx] = {
            ...updated[idx],
            uploadedDocs: docsArr,
          };

          setSteps([...updated]);
        });

        newSubs.push(unsubDocs);
      }
      
      // Unsubscribe old subcollection listeners, store new ones
      subListeners.forEach((fn) => fn());
      setSubListeners([mainUnsubscribe, ...newSubs]);

      // Check if all steps are completed => update status
      try {
        const appRef = doc(db, "users", user.uid, "applications", applicationId);
        const appSnap = await getDoc(appRef);
        if (!appSnap.exists()) return;

        const appData = appSnap.data();
        if (appData.status === "Approved" || appData.status === "Denied") {
          console.log(`🔒 App is already ${appData.status}. Skipping status update.`);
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
    });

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
          "You have completed this application.",
          [
            {
              text: "Print documents",
              onPress: () => {
                // Here, you would add the function to handle printing documents
                console.log("Print documents pressed");
                // Call your print function or navigate to the print screen
              },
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
      console.log(`🔒 Application is already ${appData.status}. Marking step completion locked.`);
      return; // Exit early if the status is already locked
    }

    // Mark each step as completed in Firestore
    const stepsCollectionRef = collection(db, "users", user.uid, "applications", applicationId, "steps");
    const allSteps = await getDocs(stepsCollectionRef);

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      console.log(`Step ${i}:`, step);
      // You can perform any operations you need with `step` here
      if (!steps[i].completed){
        await toggleStep(i)
      }
    }

    //await batch.commit(); // Commit all updates
    console.log("✅ All steps marked as completed.");


    Alert.alert(
      "Application Completed",
      "Print out your documents and bring them to your local consulate.",
      [
        {
          text: "Print documents",
          onPress: () => {
            // Here, you would add the function to handle printing documents
            console.log("Print documents pressed");
            // Call your print function or navigate to the print screen
          },
        },
      ],
      { cancelable: true }
    );

  } catch (error) {
    console.error("❌ Error completing application:", error);
  }
};

  return (
    <ScrollView contentContainerStyle={styles.scrollView}>
      {/* Vertical line connecting steps */}
      <View style={[styles.fullLine, { left: lineX }]} />
      <View style={styles.container}>
        <View style={styles.checklistWrapper}>
          {steps.map((step, index) => (
            <View key={index} style={styles.stepRow}>
              {/* Step Circle Indicator */}
              <View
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
              />
              {/* Step Card */}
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
                  uploadedDocs={step.uploadedDocs} // pass new doc array
                  onContinue={() => toggleStep(index)}
                  applicationId={applicationId}
                  stepIndex={index}
                />
              </View>
            </View>
          ))}
          <View style={styles.stepRow}>
            {/* Step Circle Indicator */}
            <View style={[styles.stepCircle, styles.stepCircleCompleted]} />
            {/* Step Card */}
            <TouchableOpacity
              style={[styles.finishButton]}
              onPress={handleFinishApplication}
            >
              <Text style={styles.finishButtonText}>Mark all as Complete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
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
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#fff",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  stepCardCompleted: {
    backgroundColor: "#aaa",
  },
  finishButton: {
    backgroundColor: "#007AFF",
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
});
