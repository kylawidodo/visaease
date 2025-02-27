// // app/checklist-preview.tsx
import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import { getCurrentUser } from "../services/authService";
import uuid from "react-native-uuid";
import { visaChecklists } from "@/data/visaChecklists";

export default function ChecklistPreview() {
  const { country: countryParam, visaType: visaTypeParam } = useLocalSearchParams();
  const country = Array.isArray(countryParam) ? countryParam[0] : countryParam;
  const visaType = Array.isArray(visaTypeParam) ? visaTypeParam[0] : visaTypeParam;
  const router = useRouter();

  // Get checklist dynamically from `visaChecklists.ts`
  const checklist = visaChecklists?.[country]?.[visaType] || [];

  // Separate general steps from documents to upload
  const generalSteps = checklist
    .filter((step) => !step.upload) // Only general steps (no file uploads)
    .filter((_, index) => index < 6); // Limit to first 6 steps
  const uploadSteps = checklist.filter((step) => step.upload); // Only upload steps

  // Function to create application in Firestore & navigate to checklist
  const startApplicationProcess = async () => {
    try {
      const user = getCurrentUser();
      if (!user) {
        Alert.alert("Error", "You must be logged in to start an application.");
        return;
      }

      const applicationId = uuid.v4() as string; // Generate a unique ID

      // Save application details to Firestore
      await setDoc(doc(db, "users", user.uid, "applications", applicationId), {
        visaType,
        country,
        startedAt: serverTimestamp(),
        isActive: true,
        templateKey: "indo_neth", // Use appropriate template key
      });

      console.log(`✅ Application created with ID: ${applicationId}`);

      // Navigate to checklist with the created application ID
      router.push(`/checklist?applicationId=${applicationId}`);
    } catch (error) {
      console.error("🔥 Error creating application:", error);
      Alert.alert("Error", "Failed to start application.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{visaType} Checklist for {country}</Text>

      {/* General Steps Section */}
      {generalSteps.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>General Steps</Text>
          {generalSteps.map((step, index) => (
            <Text key={index} style={styles.stepText}>
              {index + 1}. {step.title}
            </Text>
          ))}
        </View>
      )}

      {/* Documents to Upload Section */}
      {uploadSteps.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Documents to Upload</Text>
          {uploadSteps.map((step, index) => (
            <View key={index} style={styles.uploadItem}>
              <Text style={styles.uploadNumber}>{index + 1}</Text>
              <Text style={styles.uploadText}>{step.upload}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Start Application Button */}
      <TouchableOpacity style={styles.saveButton} onPress={startApplicationProcess}>
        <Text style={styles.saveButtonText}>Start Application</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: "#25292e" },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 15, color: "#fff" },

  section: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },

  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  stepText: { fontSize: 16, marginBottom: 5 },

  uploadItem: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  uploadNumber: { fontSize: 16, fontWeight: "bold", color: "#007AFF", marginRight: 8 },
  uploadText: { fontSize: 16 },

  saveButton: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
});

