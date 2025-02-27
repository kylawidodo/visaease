import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

const FakeApplicationCard = () => {
  const router = useRouter();

  // Fake application details
  const application = {
    id: "12345",
    country: "Netherlands",
    visaType: "Short Stay Schengen Visa",
    status: "Pending",
    submittedAt: "Feb 26, 2025",
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/checklist?applicationId=${application.id}`)}
    >
      {/* Application Info */}
      <View style={styles.mainTitle}>
        <Text style={styles.countryName}>{application.country}</Text>
        <Text style={styles.visaType}>{application.visaType}</Text>
      </View>

      {/* Status & Submission Date */}
      <View style={styles.detailsContainer}>
        <View style={[styles.statusTag, { backgroundColor: statusColors[application.status] }]}>
          <Text style={styles.statusText}>{application.status}</Text>
        </View>
        <Text style={styles.submittedAt}>Submitted: {application.submittedAt}</Text>
      </View>
    </TouchableOpacity>
  );
};

const statusColors: Record<string, string> = {
  Pending: "#FFA500", // Orange
  "In Progress": "#1E90FF", // Blue
  Approved: "#008000", // Green
  Denied: "#FF0000", // Red
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 15,
    marginVertical: 8,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
    elevation: 3,
    justifyContent: "space-between",
  },
  mainTitle: {
    flexDirection: "column",
    alignItems: "flex-start",
  },
  countryName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  visaType: {
    fontSize: 14,
    color: "#777",
  },
  detailsContainer: {
    alignItems: "flex-end",
  },
  statusTag: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  statusText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  submittedAt: {
    fontSize: 12,
    color: "#555",
    marginTop: 5,
  },
});

export default FakeApplicationCard;
