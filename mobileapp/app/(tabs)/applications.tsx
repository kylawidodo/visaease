import React, { useState, useEffect } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { useRouter } from "expo-router";
import { collection, onSnapshot, query, doc, deleteDoc } from "firebase/firestore"; 
import { db } from "../../services/firebaseConfig";
import { getCurrentUser } from "../../services/authService";
import { Application } from "@/types/Application";
import ApplicationCard from "../../components/ApplicationCard";
import { Swipeable } from "react-native-gesture-handler";
import { TouchableOpacity } from "react-native";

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

    const appsRef = collection(db, "users", user.uid, "applications");
    const q = query(appsRef);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedApps: Application[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        fetchedApps.push({
          id: doc.id,
          country: data.country,
          visaType: data.visaType,
          submittedAt: data.submittedAt ? data.submittedAt.toDate() : null,
          status: data.status || "In Progress",
          createdAt: "",
          countryCode: data.countryCode || ""
        });
      });
      setApplications(fetchedApps);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleDeleteApplication = async (applicationId: string) => {
    Alert.alert("Confirm Deletion", "Are you sure you want to delete this application?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        onPress: async () => {
          const user = getCurrentUser();
          if (!user) return;
          try {
            await deleteDoc(doc(db, "users", user.uid, "applications", applicationId));
            setApplications(prev => prev.filter(app => app.id !== applicationId));
          } catch (error) {
            console.error("Error deleting application:", error);
          }
        },
        style: "destructive",
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#fff" size="large" />
        <Text style={styles.loadingText}>Loading applications...</Text>
      </View>
    );
  }

  const renderApplication = ({ item }: { item: Application }) => (
    <Swipeable
      renderRightActions={() => (
        <TouchableOpacity style={styles.deleteButton} onPress={() => handleDeleteApplication(item.id)}>
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      )}
    >
      <ApplicationCard application={item} />
    </Swipeable>
  );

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
          renderItem={renderApplication}
        />
      ) : (
        <Text style={styles.noData}>No active applications</Text>
      )}

      <Text style={styles.header}>Past Applications</Text>
      {pastApps.length > 0 ? (
        <FlatList
          data={pastApps}
          keyExtractor={(item) => item.id}
          renderItem={renderApplication}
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
  deleteButton: {
    backgroundColor: "red",
    justifyContent: "center",
    alignItems: "center",
    width: 100,
    height: "100%",
    borderRadius: 10,
  },
  deleteButtonText: {
    color: "white",
    fontWeight: "bold",
  },
});