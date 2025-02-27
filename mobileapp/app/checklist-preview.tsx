import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import StepCard from "@/components/StepCard";
import { visaChecklists } from "@/data/visaChecklists"; // Import dynamic checklist data

export default function ChecklistPreview() {
  const { country, visaType } = useLocalSearchParams(); // Get country & visaType dynamically
  const router = useRouter();

  // Get checklist data dynamically
  const checklist = visaChecklists[country as string]?.[visaType as string] || [];

  const startApplicationProcess = () => {
    console.log("Saving checklist for:", country, visaType);
    router.push(`/checklist?country=${country}&visaType=${visaType}`); // Navigate to checklist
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