import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import StepCard from "@/components/StepCard";

const CIRCLE_SIZE = 24; // Circle diameter
const LINE_WIDTH = 2; // Line width

const Checklist = () => {
  const toggleStep = (id: number) => {
    setSteps((prevSteps) =>
      prevSteps.map((step) =>
        step.id === id ? { ...step, completed: !step.completed } : step
      )
    );
  };

  const [steps, setSteps] = useState([
    {
      id: 1,
      completed: false,
      title: "Select your Visa Type",
      subtitle: "Different Visas have different requirements.",
      dropdown: ["Tourist Visa", "Student Visa", "Extended Visa"],
      onContinue: (id: number) => toggleStep(id),
    },
    {
      id: 2,
      completed: false,
      title: "Download your Visa Form",
      subtitle:
        "After downloading, click Mark as Completed to continue to next step.",
      download: true,
      downloadLink:
        "https://consular.mfaservices.nl/assets/documents/pdf/forms/schengen_visa_application_form_english.pdf",
      onContinue: (id: number) => toggleStep(id),
    },
  ]);

  const [lineX, setLineX] = useState(0);

  return (
    <ScrollView contentContainerStyle={styles.scrollView}>
      <View style={[styles.fullLine, { left: lineX }]} />
      <View style={styles.container}>
        <View style={styles.checklistWrapper}>
          {steps.map((step, index) => {
            return (
              <View key={step.id} style={styles.stepRow}>
                {/* Step Circle */}

                <View
                  style={[
                    styles.stepCircle,
                    step.completed && styles.stepCircleCompleted,
                  ]}
                  onLayout={(e) => {
                    if (index === 0) {
                      // Calculate the center position of the circle
                      const circleCenterX =
                        e.nativeEvent.layout.x + (CIRCLE_SIZE - 2);
                      // Set left position for the line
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
                    title={step.title}
                    subtitle={step.subtitle}
                    downloadLink={step.downloadLink}
                    dropdown={step.dropdown}
                    onContinue={() => step.onContinue(step.id)} // Pass the toggle function for marking as complete
                  />
                </View>
              </View>
            );
          })}
        </View>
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
    borderColor: "#333",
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
    // shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  stepCardCompleted: {
    backgroundColor: "#ddd",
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

export default Checklist;
