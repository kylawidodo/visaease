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
import countries from "@/data/countries";

export default function ChecklistPreview() {
  const { country: countryParam, visaType: visaTypeParam } =
    useLocalSearchParams();
  const country = Array.isArray(countryParam) ? countryParam[0] : countryParam;
  const visaType = Array.isArray(visaTypeParam)
    ? visaTypeParam[0]
    : visaTypeParam;

  const [loading, setLoading] = useState(false);
  const [existingApps, setExistingApps] = useState<any[]>([]);
  const [canStartNew, setCanStartNew] = useState(false);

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
        const q = query(
          appsRef,
          where("country", "==", country),
          where("visaType", "==", visaType)
        );

        const snapshot = await getDocs(q);
        const apps = snapshot.docs.map((doc) => ({
          id: doc.id,
          status: doc.data().status,
          ...doc.data(),
        }));

        setExistingApps(apps);

        // Allow starting a new application only if all previous ones are Approved or Denied
        const allCompleted = apps.every(
          (app) => app.status === "Approved" || app.status === "Denied"
        );
        setCanStartNew(allCompleted);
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

      // Find the country code from our countries data
      const countryData = countries.find(c => c.name === country);
      const countryCode = countryData?.isoCode || "";

      await setDoc(doc(db, "users", user.uid, "applications", applicationId), {
        visaType,
        country,
        countryCode,
        createdAt: new Date().toISOString(),
        submittedAt: serverTimestamp(), // Store fixed timestamp
        isActive: true,
        templateKey,
        status: "In Progress",
      });
      // found on StackOverflow
      router.dismissAll();
      router.replace("/(tabs)/applications");
      router.push(`/checklist?applicationId=${applicationId}`);
    } catch (error) {
      console.error("🔥 Error creating application:", error);
      Alert.alert("Error", "Failed to start application.");
    }
  };

  // Retrieve the correct checklist based on country and visa type
  const checklist = visaChecklists?.[country]?.[visaType] || [];

  // Separate general steps from document uploads
  const generalSteps = checklist.filter((step) => !step.upload).slice(0, 6);
  const uploadSteps = checklist.filter((step) => step.upload);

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
      <Text style={styles.title}>
        {visaType} Checklist for {country}
      </Text>

      {/* General Steps Section (Always Visible) */}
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

      {/* Documents to Upload Section (Always Visible) */}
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

      {/* Existing Applications */}
      {existingApps.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Existing Applications</Text>
          {existingApps.map((app) => (
            <TouchableOpacity
              key={app.id}
              style={[
                styles.appButton,
                app.status === "Approved"
                  ? styles.approved
                  : app.status === "Denied"
                  ? styles.denied
                  : styles.inProgress,
              ]}
              onPress={() => {
                router.push(`/checklist?applicationId=${app.id}`);
              }}
            >
              <Text style={styles.appButtonText}>
                {country} - {visaType} ({app.status})
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Start a New Application Button (Only If All Previous Apps Are Approved or Denied) */}
      {canStartNew && (
        <TouchableOpacity
          style={styles.saveButton}
          onPress={startNewApplication}
        >
          <Text style={styles.saveButtonText}>Start New Application</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: "#25292e" },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
    color: "#fff",
  },
  section: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  stepText: { fontSize: 16, marginBottom: 5 },
  uploadItem: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  uploadNumber: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#007AFF",
    marginRight: 8,
  },
  uploadText: { fontSize: 16 },
  appButton: { padding: 10, borderRadius: 5, marginBottom: 10 },
  appButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    color: "#fff",
  },
  approved: { backgroundColor: "green" },
  denied: { backgroundColor: "red" },
  inProgress: { backgroundColor: "blue" },
  saveButton: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center",
  },
  saveButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingText: { marginTop: 10, color: "#fff", fontSize: 16 },
});
