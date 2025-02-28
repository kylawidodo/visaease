import React, { useEffect, useState, useCallback } from "react";
import { ScrollView, View, Text, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { getDocs, QueryDocumentSnapshot, DocumentData } from "firebase/firestore";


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
  const [steps, setSteps] = useState<any[]>([]); // Final steps merged from local + Firestore
  const [templateKey, setTemplateKey] = useState<string | null>(null); // Track which checklist to use

  // We’ll store the final steps (merged from local + Firestore) in state
  const [steps, setSteps] = useState<StepCardProps[]>([]);

  // Keep track of templateKey if we have multiple possible templates
  const [templateKey, setTemplateKey] = useState<string | null>(null);

  useEffect(() => {
    const loadApplicationData = async () => {
      const user = getCurrentUser();
      if (!user || !applicationId) return;

      const appDocRef = doc(db, "users", user.uid, "applications", applicationId);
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
    const user = getCurrentUser();
    if (!user || !applicationId) return;

    // ✅ **Choose the correct checklist based on `templateKey`**
    let localSteps;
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

    // **Set up Firestore listener for step progress**
    const stepsCollectionRef = collection(db, "users", user.uid, "applications", applicationId, "steps");
    const unsubscribe = onSnapshot(stepsCollectionRef, (snapshot) => {
      let progressMap: Record<string, any> = {};
      snapshot.forEach((docSnap) => {
        progressMap[docSnap.id] = docSnap.data();
      });

      // Merge localSteps with Firestore progress
      const merged: StepCardProps[] = localSteps.map((step, idx) => {
        const firestoreStep = progressMap[idx];
        return {
          ...step,
          completed: firestoreStep?.completed ?? false,
          uploadedDocs: [],
        };
      });

      setSteps(merged);

      // fetch docs subcollection for each step
      (async function () {
        const user = getCurrentUser();
        if (!user) return;

        const stepsCopy = [...merged];
        for (let i = 0; i < stepsCopy.length; i++) {
          if (stepsCopy[i].upload) {
            const docsRef = collection(
              db,
              `users/${user.uid}/applications/${applicationId}/steps/${i}/documents`
            );
            const docsSnap = await getDocs(docsRef);
            stepsCopy[i].uploadedDocs = docsSnap.docs.map(
              (ds) => ds.data().url as string
            );
          }
        }
        setSteps(stepsCopy);
      })();

      (async () => {
        const allStepsDone = mergedSteps.every((step) => step.completed === true);
        if (allStepsDone) {
          const appDocRef = doc(db, "users", user.uid, "applications", applicationId);
          try {
            await updateDoc(appDocRef, { status: "Approved" });
          } catch (err) {
            console.error("Error updating application status:", err);
          }
        }
      })();
    });

    return () => unsubscribe(); // **Cleanup Firestore listener on unmount**
  }, [templateKey, applicationId]);

  // 3️⃣ **Toggle Step Completion → Sync with Firestore**
  const toggleStep = async (index: number) => {
    const user = getCurrentUser();
    if (!user || !applicationId) return;

    try {
      const stepRef = doc(db, "users", user.uid, "applications", applicationId, "steps", String(index));
      const newCompletedValue = !steps[index].completed;

      await setDoc(stepRef, { completed: newCompletedValue }, { merge: true }); // ✅ Sync to Firestore
    } catch (error) {
      console.error("Error toggling step:", error);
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
                style={[styles.stepCircle, step.completed && styles.stepCircleCompleted]}
                onLayout={(e) => {
                  if (index === 0) {
                    const circleCenterX = e.nativeEvent.layout.x + (CIRCLE_SIZE - 2);
                    setLineX(circleCenterX - LINE_WIDTH / 2);
                  }
                }}
              />
              {/* Step Card */}
              <View style={[styles.stepCard, step.completed && styles.stepCardCompleted]}>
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
  scrollView: {
    flexGrow: 1,
  },

});
