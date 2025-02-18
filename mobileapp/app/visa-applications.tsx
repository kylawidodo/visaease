import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter, useNavigation } from "expo-router";

const myApplications = [
  { country: "Canada", year: 2026, status: "Pending" },
  { country: "United Kingdom", year: 2025, status: "Approved" },
  { country: "Australia", year: 2024, status: "Rejected" },
];

export default function MyApplicationsScreen() {
  const router = useRouter();
  const navigation = useNavigation();

  // Override default back button behavior
  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <TouchableOpacity onPress={() => router.push("/profile")}>
          <Text style={styles.backButtonText}>◀ Back</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  return (
    <View style={styles.container}>
      {myApplications.map((app, index) => (
        <TouchableOpacity key={index} style={styles.applicationItem}>
          <Text style={styles.applicationText}>
            {app.country} - {app.year} ({app.status})
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    padding: 20,
  },
  backButtonText: {
    fontSize: 16,
    color: "blue",
  },
  applicationItem: {
    backgroundColor: "#E0E0E0",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  applicationText: {
    fontSize: 16,
  },
});
