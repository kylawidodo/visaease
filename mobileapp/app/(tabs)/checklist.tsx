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
  const [steps, setSteps] = useState([
    {
      id: 1,
      completed: false,
      title: "Select your Visa Type",
      subtitle: "Different Visas have different requirements.",
      continueStep: true,
    },
    {
      id: 2,
      completed: false,
      title: "Download your Visa Form",
      subtitle:
        "After downloading, click Mark as Completed to continue to next step.",
      download: true,
      downloadLink: "https://consular.mfaservices.nl/?lang=en",
      continueStep: true,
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
        <View style={[styles.fullLine, { left: lineX }]} />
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
                      download={step.download}
                      downloadLink={step.downloadLink}
                      continueStep={step.continueStep}
                      onContinue={() => toggleStep(step.id)} // Pass the toggle function for marking as complete
                    />
                  </View>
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
    zIndex: 0,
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
  },
  stepCircleCompleted: {
    backgroundColor: "#333",
  },
  stepCardWrapper: {
    flex: 1,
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
