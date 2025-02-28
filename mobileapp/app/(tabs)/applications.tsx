// app/(tabs)/applications.tsx
import React, { useState, useEffect } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { collection, onSnapshot, query } from "firebase/firestore"; // or getDocs if you only want a one-time load
import { db } from "../../services/firebaseConfig";
import { getCurrentUser } from "../../services/authService";
import { Application } from "@/types/Application";
import ApplicationCard from "../../components/ApplicationCard";

export default function ApplicationsScreen() {
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      setLoading(false);
      return;
    }

    // Reference the user's applications subcollection
    const appsRef = collection(db, "users", user.uid, "applications");
    const q = query(appsRef);

    // Listen in real time:
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedApps: Application[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        fetchedApps.push({
          id: doc.id,
          country: data.country,
          visaType: data.visaType,
          submittedAt: data.submittedAt?.toDate() ?? new Date(), // only call toDate() if submittedAt exists
          status: data.status || "In Progress", // default to "Pending" if status is missing
        });
      });
      setApplications(fetchedApps);
      setLoading(false);
    });

    // Cleanup the listener when unmounting
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#fff" size="large" />
        <Text style={styles.loadingText}>Loading applications...</Text>
      </View>
    );
  }

  // Separate active and past apps by status if desired:
  const activeApps = applications.filter(
    (app) => app.status === "Pending" || app.status === "In Progress"
  );
  const pastApps = applications.filter(
    (app) => app.status === "Approved" || app.status === "Denied"
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Active Applications</Text>
      {activeApps.length > 0 ? (
        <FlatList
          data={activeApps}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ApplicationCard application={item} />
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
            <ApplicationCard application={item} />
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
    marginTop: 10,
  },
  noData: {
    fontSize: 16,
    color: "#aaa",
    textAlign: "center",
    marginVertical: 10,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#25292e",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#fff",
    marginTop: 10,
  },
});
