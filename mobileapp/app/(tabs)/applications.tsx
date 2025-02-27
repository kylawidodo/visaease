import React, { useState, useEffect } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import FakeApplicationCard from "../../components/FakeApplicationCard";

export default function ApplicationsScreen() {
  const router = useRouter();
  const [applications, setApplications] = useState<
    { id: string; country: string; visaType: string; status: string; submittedAt: string }[]
  >([]);

  useEffect(() => {
    // Load applications from local storage (replace this with Firebase calls if needed)
    const loadApplications = async () => {
      const storedApps = await AsyncStorage.getItem("visaApplications");
      if (storedApps) {
        setApplications(JSON.parse(storedApps));
      }
    };

    loadApplications();
  }, []);

  // Separate active and past applications
  const activeApps = applications.filter(
    (app) => app.status === "Pending" || app.status === "In Progress"
  );
  const pastApps = applications.filter(
    (app) => app.status === "Approved" || app.status === "Denied"
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Active Applications</Text>

      {/* ✅ Fake Application Card for Visualization */}
      <FakeApplicationCard />

      {activeApps.length > 0 ? (
        <FlatList
          data={activeApps}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push(`/checklist?applicationId=${item.id}`)}
            >
              <Text style={styles.cardTitle}>{item.country} - {item.visaType}</Text>
              <Text style={styles.cardStatus}>Status: {item.status}</Text>
              <Text style={styles.cardDate}>Submitted: {item.submittedAt}</Text>
            </TouchableOpacity>
          )}
        />
      ) : (
        <Text style={styles.noData}>No active applications</Text>
      )}

      <Text style={styles.header}>Past Applications</Text>
      {pastApps.length > 0 ? (
        <FlatList
          data={pastApps}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push(`/checklist?applicationId=${item.id}`)}
            >
              <Text style={styles.cardTitle}>{item.country} - {item.visaType}</Text>
              <Text style={styles.cardStatus}>Status: {item.status}</Text>
              <Text style={styles.cardDate}>Submitted: {item.submittedAt}</Text>
            </TouchableOpacity>
          )}
        />
      ) : (
        <Text style={styles.noData}>No past applications</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    padding: 20,
  },
  header: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 10,
  },
  card: {
    backgroundColor: "#3a3f47",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#ffd33d",
  },
  cardStatus: {
    fontSize: 16,
    color: "#ddd",
  },
  cardDate: {
    fontSize: 14,
    color: "#bbb",
  },
  noData: {
    fontSize: 16,
    color: "#aaa",
    textAlign: "center",
    marginVertical: 10,
  },
});

