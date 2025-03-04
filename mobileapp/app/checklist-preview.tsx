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
import { visaChecklists } from "@/data/visaChecklists"; // Ensure this includes both Indonesia-Netherlands & China

export default function ChecklistPreview() {
  const { country: countryParam, visaType: visaTypeParam } =
    useLocalSearchParams();
  const country = Array.isArray(countryParam) ? countryParam[0] : countryParam;
  const visaType = Array.isArray(visaTypeParam)
    ? visaTypeParam[0]
    : visaTypeParam;

  const [loading, setLoading] = useState(false);
  const [existingAppId, setExistingAppId] = useState<string | null>(null);

  const router = useRouter();

  // Check if an application already exists for this (user, country, visaType)
  useEffect(() => {
    const checkExistingApplication = async () => {
      setLoading(true);
      const user = getCurrentUser();
      if (!user || !country || !visaType) {
        setLoading(false);
        return;
      }

      try {
        const appsRef = collection(db, "users", user.uid, "applications");
        const qExisting = query(
          appsRef,
          where("country", "==", country),
          where("visaType", "==", visaType)
        );

        const snapshot = await getDocs(qExisting);
        if (!snapshot.empty) {
          setExistingAppId(snapshot.docs[0].id);
        }
      } catch (err) {
        console.error("Error checking existing applications:", err);
      } finally {
        setLoading(false);
      }
    };

    checkExistingApplication();
  }, [country, visaType]);

  // Determine which template to use based on the country
  const getTemplateKey = () => {
    if (country === "Netherlands" && visaType === "Short-stay Schengen Visa") {
      return "indo_neth";
    } else if (country === "China" && visaType.includes("Tourist Visa")) {
      // ✅ Fix China Template
      return "china";
    }
    return null;
  };

  // Start a new application if no existing application is found
  const startApplicationProcess = async () => {
    try {
      const user = getCurrentUser();
      if (!user) {
        Alert.alert("Error", "You must be logged in to start an application.");
        return;
      }

      const applicationId = uuid.v4() as string;
      const templateKey = getTemplateKey();

      console.log("Starting Application..."); // ✅ Debug Log
      console.log("Country:", country);
      console.log("Visa Type:", visaType);
      console.log("Template Key:", templateKey);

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
      });

      console.log("Application Created with ID:", applicationId); // ✅ Debug Log
      router.push(`/checklist?applicationId=${applicationId}`);
    } catch (error) {
      console.error("🔥 Error creating application:", error);
      Alert.alert("Error", "Failed to start application.");
    }
  };

  // Retrieve the correct checklist based on the selected country and visa type
  const checklist = visaChecklists?.[country]?.[visaType] || [];

  // Separate general steps from document uploads
  const generalSteps = checklist.filter((step) => !step.upload).slice(0, 6);
  const uploadSteps = checklist.filter((step) => step.upload);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>
          Checking existing applications...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>
        {visaType} Checklist for {country}
      </Text>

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

      {/* Start or Continue Application Button */}
      {existingAppId ? (
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: "green" }]}
          onPress={() =>
            router.push(`/checklist?applicationId=${existingAppId}`)
          }
        >
          <Text style={styles.saveButtonText}>
            Continue Existing Application
          </Text>
        </TouchableOpacity>
      ) : uploadSteps.length > 0 || generalSteps.length > 0 ? (
        <TouchableOpacity
          style={styles.saveButton}
          onPress={startApplicationProcess}
        >
          <Text style={styles.saveButtonText}>Start Application</Text>
        </TouchableOpacity>
      ) : (
        <Text style={styles.noDataText}>
          No checklist available for this Visa type.
        </Text>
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
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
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

  saveButton: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center",
  },
  noDataText: {
    fontSize: 16,
    color: "#fff",
    textAlign: "center",
    marginTop: 20,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#25292e",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingText: {
    marginTop: 10,
    color: "#fff",
    fontSize: 16,
  },
});
