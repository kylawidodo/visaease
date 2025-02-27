// app/checklist-preview.tsx
import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import StepCard from "@/components/StepCard";

// Import Firebase helpers
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../services/firebaseConfig";

/// Import user-auth helper to get current user
import { getCurrentUser } from "../services/authService";

// For generating unique IDs
import uuid from "react-native-uuid";

// Import checklist data
import { visaChecklists } from "@/data/visaChecklists";

export default function ChecklistPreview() {
  const { country, visaType } = useLocalSearchParams(); // Get country & visaType dynamically
  const router = useRouter();

  // Get checklist data dynamically
  const checklist = visaChecklists[country as string]?.[visaType as string] || [];

  const startApplicationProcess = async () => {
    try {
      // get currently logged-in user (from testLogin or real login)
      const user = getCurrentUser();
      if (!user) {
        console.warn("No authenticated user. Please log in first.");
        return;
      }

      // generate a new applicationId (with uuid)
      const applicationId = uuid.v4() as string;

      // create a new doc in Firestore
      await setDoc(
        doc(db, "users", user.uid, "applications", applicationId),
        {
          visaType,
          country,
          startedAt: serverTimestamp(),
          isActive: true,
          templateKey: "indo_neth", // match your local template naming
        }
      );

      // navigate to checklist screen with the new application ID
      router.push(`/checklist?applicationId=${applicationId}`);
    } catch (error) {
      console.error("Error creating application:", error);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{visaType} Checklist for {country}</Text>

      {checklist.length === 0 ? (
        <Text style={styles.noDataText}>No checklist available for this visa type.</Text>
      ) : (
        checklist.map((step) => (
          <StepCard key={step.id} title={step.title} subtitle={step.subtitle} downloadLink={step.downloadLink} completed={step.completed} />
        ))
      )}

      {/* Button to Confirm & Save Checklist */}
      <TouchableOpacity style={styles.saveButton} onPress={startApplicationProcess}>
        <Text style={styles.saveButtonText}>Start Application Process</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: "#f5f5f5" },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 15 },
  noDataText: { fontSize: 16, color: "#555", textAlign: "center", marginTop: 20 },
  saveButton: { backgroundColor: "#007AFF", padding: 15, borderRadius: 8, marginTop: 20, alignItems: "center" },
  saveButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});