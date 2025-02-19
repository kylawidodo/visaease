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
    { id: 1, title: "Step 1", completed: false },
    { id: 2, title: "Step 2\nHELLLO\n\n\n123r3123", completed: false },
    { id: 3, title: "Step 3\n\n\n\n\n\n helllloooo\n\n\n", completed: false },
    { id: 4, title: "Step 4", completed: false },
    { id: 5, title: "Step 4", completed: false },
    { id: 6, title: "Step 4", completed: false },
    { id: 7, title: "Step 4", completed: false },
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
    <ScrollView>
      <View style={styles.container}>
        <View style={[styles.fullLine, { left: lineX }]} />
        <View style={styles.checklistWrapper}>
          {steps.map((step, index) => (
            <View key={step.id} style={styles.stepRow}>
              {/* Step Circle */}
              <TouchableOpacity
                style={styles.circleWrapper}
                onPress={() => toggleStep(step.id)}
              >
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
              </TouchableOpacity>
              {/* Step Card */}
              <TouchableOpacity
                style={styles.stepCardWrapper}
                onPress={() => toggleStep(step.id)}
              >
                <View
                  style={[
                    styles.stepCard,
                    step.completed && styles.stepCardCompleted,
                  ]}
                >
                  <Text
                    style={[
                      styles.stepText,
                      step.completed && styles.stepTextCompleted,
                    ]}
                  >
                    {step.title}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          ))}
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
    paddingVertical: 20,
  },
  checklistWrapper: {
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
    bottom: 0,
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
});

export default Checklist;
