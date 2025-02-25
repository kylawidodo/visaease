import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import StepCard from "@/components/StepCard";

const CIRCLE_SIZE = 24;
const LINE_WIDTH = 2;

const Checklist = () => {
  const [showChecklist, setShowChecklist] = useState(false);
  const [steps, setSteps] = useState([
    {
      id: 1,
      completed: false,
      title: "Select your Visa Type",
      subtitle: "Different Visas have different requirements.",
      onContinue: (id: number) => toggleStep(id),
    },
    {
      id: 2,
      completed: false,
      title: "Download your Visa Form",
      subtitle:
        "After downloading, click Mark as Completed to continue to next step.",
      download: true,
      downloadLink: "https://consular.mfaservices.nl/?lang=en",
      onContinue: (id: number) => toggleStep(id),
    },
  ]);
  
  const [lineX, setLineX] = useState(0);

  const toggleStep = (id: number) => {
    setSteps((prevSteps) =>
      prevSteps.map((step) =>
        step.id === id ? { ...step, completed: !step.completed } : step
      )
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollView}>
      <View style={styles.container}>
        {/* Overview Section */}
        {!showChecklist && (
          <View style={styles.overviewContainer}>
            <Text style={styles.overviewTitle}>Visa Application Checklist</Text>
            <Text style={styles.overviewSubtitle}>
              This application has x necessary forms and requires your bioinformatics.
            </Text>
            <TouchableOpacity
              style={styles.startButton}
              onPress={() => setShowChecklist(true)}
            >
              <Text style={styles.startButtonText}>Start Application</Text>
            </TouchableOpacity>
          </View>
        )}

        {showChecklist && (
          <View style={styles.checklistWrapper}>
            <View style={[styles.fullLine, { left: lineX }]} />
            {steps.map((step, index) => (
              <View key={step.id} style={styles.stepRow}>
                {/* Step Circle */}
                <View
                  style={[
                    styles.stepCircle,
                    step.completed && styles.stepCircleCompleted,
                  ]}
                  onLayout={(e) => {
                    if (index === 0) {
                      const circleCenterX = e.nativeEvent.layout.x + (CIRCLE_SIZE - 2);
                      setLineX(circleCenterX - LINE_WIDTH / 2);
                    }
                  }}
                />
                {/* Step Card */}
                <View style={styles.stepCardWrapper}>
                  <View
                    style={[
                      styles.stepCard,
                      step.completed && styles.stepCardCompleted,
                    ]}
                  >
                    <StepCard
                      title={step.title}
                      subtitle={step.subtitle}
                      downloadLink={step.downloadLink}
                      onContinue={() => step.onContinue(step.id)}
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    paddingHorizontal: 10,
  },
  overviewContainer: {
    padding: 20,
    alignItems: "center",
  },
  overviewTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  overviewSubtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },
  startButton: {
    backgroundColor: "#007bff",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  startButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  checklistWrapper: {
    paddingVertical: 20,
    flexDirection: "column",
    alignItems: "center",
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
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
    borderColor: "#333",
    backgroundColor: "#f5f5f5",
    zIndex: 2,
  },
  stepCircleCompleted: {
    backgroundColor: "#333",
  },
  stepCardWrapper: {
    flex: 1,
    marginLeft: 10,
  },
  stepCard: {
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#fff",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  stepCardCompleted: {
    backgroundColor: "#ddd",
  },
  scrollView: {
    flexGrow: 1,
  },
});

export default Checklist;
