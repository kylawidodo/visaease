import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import { getCurrentUser } from "../services/authService";
import uuid from "react-native-uuid";
import { visaChecklists } from "@/data/visaChecklists"; 

export default function ChecklistPreview() {
  const { country: countryParam, visaType: visaTypeParam } = useLocalSearchParams();
  const country = Array.isArray(countryParam) ? countryParam[0] : countryParam;
  const visaType = Array.isArray(visaTypeParam) ? visaTypeParam[0] : visaTypeParam;

  const [loading, setLoading] = useState(false);
  const [existingApps, setExistingApps] = useState<any[]>([]); 

  const router = useRouter();

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true);
      const user = getCurrentUser();
      if (!user || !country || !visaType) {
        setLoading(false);
        return;
      }

      try {
        const appsRef = collection(db, "users", user.uid, "applications");
        const q = query(appsRef, where("country", "==", country), where("visaType", "==", visaType));

        const snapshot = await getDocs(q);
        const apps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setExistingApps(apps);
      } catch (err) {
        console.error("Error fetching applications:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [country, visaType]);

  const getTemplateKey = () => {
    if (country === "Netherlands" && visaType === "Short-stay Schengen Visa") {
      return "indo_neth";
    } else if (country === "China" && visaType.includes("Tourist Visa")) {
      return "china";
    }
    return null;
  };

  const startNewApplication = async () => {
    try {
      const user = getCurrentUser();
      if (!user) {
        Alert.alert("Error", "You must be logged in to start an application.");
        return;
      }

      const applicationId = uuid.v4() as string;
      const templateKey = getTemplateKey();

      if (!templateKey) {
        Alert.alert("Error", "Invalid visa type or country.");
        return;
      }

      await setDoc(doc(db, "users", user.uid, "applications", applicationId), {
        visaType,
        country,
        startedAt: serverTimestamp(),
        isActive: true,
        templateKey,
        status: "In Progress",
      });

      router.push(`/checklist?applicationId=${applicationId}`);
    } catch (error) {
      console.error("🔥 Error creating application:", error);
      Alert.alert("Error", "Failed to start application.");
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Checking applications...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{visaType} Checklist for {country}</Text>

      {existingApps.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Existing Applications</Text>
          {existingApps.map((app) => (
            <TouchableOpacity 
              key={app.id} 
              style={[
                styles.appButton, 
                app.status === "Approved" ? styles.approved : 
                app.status === "Denied" ? styles.denied : styles.inProgress
              ]}
              onPress={() => router.push(`/checklist?applicationId=${app.id}`)}
            >
              <Text style={styles.appButtonText}>
                {country} - {visaType} ({app.status})
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <TouchableOpacity style={styles.saveButton} onPress={startNewApplication}>
        <Text style={styles.saveButtonText}>Start New Application</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: "#25292e" },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 15, color: "#fff" },
  section: { backgroundColor: "#fff", padding: 15, borderRadius: 10, marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  appButton: { padding: 10, borderRadius: 5, marginBottom: 10 },
  appButtonText: { fontSize: 16, fontWeight: "bold", textAlign: "center", color: "#fff" },
  approved: { backgroundColor: "green" },
  denied: { backgroundColor: "red" },
  inProgress: { backgroundColor: "blue" },
  saveButton: { backgroundColor: "#007AFF", padding: 15, borderRadius: 8, marginTop: 20, alignItems: "center" },
  saveButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  loadingContainer: { flex: 1, backgroundColor: "#25292e", justifyContent: "center", alignItems: "center", padding: 24 },
  loadingText: { marginTop: 10, color: "#fff", fontSize: 16 },
});
