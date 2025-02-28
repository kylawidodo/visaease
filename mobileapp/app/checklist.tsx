// app/(tabs)/checklist.tsx
import React, { useEffect, useState, useCallback } from "react";
import { ScrollView, View, Text, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { getDocs, QueryDocumentSnapshot, DocumentData } from "firebase/firestore";


// Firstore imports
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

  // Keep track of templateKey if we have multiple possible templates
  const [templateKey, setTemplateKey] = useState<string | null>(null);

  // 1) On mount (or focus), fetch the application doc -> get templateKey
  useEffect(() => {
    const loadApplicationData = async () => {
      const user = getCurrentUser();
      if (!user || !applicationId) return;

      // fetch doc at /users/{uid}/applications/{applicationId}
      const appDocRef = doc(db, "users", user.uid, "applications", applicationId);
      const appSnap = await getDoc(appDocRef);
      if (!appSnap.exists()) return;

      const appData = appSnap.data();
      if (appData.templateKey) {
        setTemplateKey(appData.templateKey);
      } else {
        console.warn("No templateKey found on application doc.");
      }
    };

    loadApplicationData();
  }, [applicationId]);

  // 2) Once we know the templateKey, fetch local steps & set up Firestore listener
  useEffect(() => {
    if (!templateKey) return; // Wait until we have a templateKey
    const user = getCurrentUser();
    if (!user || !applicationId) return;

    // Choose local steps array. If multiple templates:
    // let localSteps;
    // switch(templateKey) {
    //   case 'indo_neth': localSteps = checklist_steps_indo_neth; break;
    //   // etc...
    // }
    const localSteps = checklist_steps_indo_neth;

    // Listen to subcollection /applications/{applicationId}/steps
    const stepsCollectionRef = collection(
      db,
      "users",
      user.uid,
      "applications",
      applicationId,
      "steps"
    );

    const unsubscribe = onSnapshot(stepsCollectionRef, (snapshot) => {
      // Convert snapshot to a map: { stepIndex: docData }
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
        // **New logic: check if all steps are complete**
        const allStepsDone = merged.every((step) => step.completed === true);
        if (allStepsDone) {
          // Update the parent "application" document's status
          const appDocRef = doc(db, "users", user.uid, "applications", applicationId);
          try {
            await updateDoc(appDocRef, { status: "Approved" });
          } catch (err) {
            console.error("Error updating application status:", err);
          }
        }
      })();
    });
    // Cleanup on unmount
    return () => unsubscribe();
  }, [templateKey, applicationId]);

  // 3) Toggling a step -> update the subcollection doc
  //    We map “index” to the doc ID, so doc ID = index
  const toggleStep = async (index: number) => {
    const user = getCurrentUser();
    if (!user || !applicationId) return;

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
      // We can do updateDoc or setDoc
      await setDoc(
        stepRef,
        { completed: newCompletedValue },
        { merge: true } // Don’t overwrite other fields
      );
    } catch (error) {
      console.error("Error toggling step:", error);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollView}>
      {/* Vertical line */}
      <View style={[styles.fullLine, { left: lineX }]} />
      <View style={styles.container}>
        <View style={styles.checklistWrapper}>
          {steps.map((step, index) => (
            <View key={index} style={styles.stepRow}>
              {/* Step Circle */}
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
        </View>
      </View>
    </ScrollView>
  );
}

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
  circleWrapper: {
    width: 30,
    alignItems: "center",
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
    position: "relative",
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
  stepText: {
    fontSize: 16,
    color: "#333",
  },
  stepTextCompleted: {
    color: "#999",
  },
  scrollView: {
    flexGrow: 1,
  },
});