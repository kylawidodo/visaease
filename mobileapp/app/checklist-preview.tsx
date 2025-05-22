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
  getDoc,
} from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import { getCurrentUser } from "../services/authService";
import uuid from "react-native-uuid";
import { visaChecklists } from "@/data/visaChecklists";
import destinationCountries from "@/data/countries";
import { checklist_steps_china_study } from "@/data/checklist_steps_china_study";
import { StepCardProps } from "@/types/StepCardProps";

// Import all China visa checklists
import { checklist_steps_indo_china } from "@/data/checklist_steps_china_tourist";
import { checklist_steps_china_business } from "@/data/checklist_steps_china_business";
import { checklist_steps_china_exchange } from "@/data/checklist_steps_china_exchange";
import { checklist_steps_china_work } from "@/data/checklist_steps_china_work";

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
  const [passportCountry, setPassportCountry] = useState<string>("");
  const [visaRequirement, setVisaRequirement] = useState<any>(null);

  const router = useRouter();

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      const user = getCurrentUser();
      if (!user || !country || !visaType) {
        setLoading(false);
        return;
      }

      try {
        // Fetch user's passport country
        const userDocRef = doc(db, "users", user.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          const userData = userDocSnap.data();
          setPassportCountry(userData.passportCountry);

          // Get visa requirement for the user's passport country
          const countryData = destinationCountries.find(
            (c) => c.name === country
          );
          if (countryData) {
            const requirement =
              countryData.visaRequirements[userData.passportCountry];
            setVisaRequirement(requirement);
          }
        }

        // Fetch existing applications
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

        const allCompleted = apps.every(
          (app) => app.status === "Approved" || app.status === "Denied"
        );
        setCanStartNew(allCompleted);
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [country, visaType]);

  const getTemplateKey = () => {
    if (country === "Netherlands" && visaType === "Short-stay Schengen Visa") {
      return "indo_neth";
    } else if (country === "China" && visaType.includes("Tourist Visa")) {
      return "china";
    } else if (country === "China" && visaType.includes("Business Visa")) {
      return "china_business";
    } else if (country === "China" && visaType.includes("Exchange/Visit Visa")) {
      return "china_exchange";
    } else if (country === "China" && (visaType.includes("Work Visa"))) {
      return "china_work";
    } else if (country === "China" && (visaType.includes("Study Visa") || visaType.includes("Study Visa (X1)") || visaType.includes("Study Visa (X2)"))) {
      return "china_study";
    } else if (country === "Netherlands" && visaType.includes("Airport Transit Visa")) {
      return "indo_neth_airport_transit";
    } else if (country === "Netherlands" && visaType.includes("Orange Carpet Visa Facility")) {
      return "indo_neth_orange_carpet"
    }
    return null;
  };

  // Add console logs to debug
  console.log("Country:", country);
  console.log("Visa Type:", visaType);
  const templateKey = getTemplateKey();
  console.log("Template Key:", templateKey);
  console.log("Available Checklists:", Object.keys(visaChecklists));
  console.log("China Checklists:", Object.keys(visaChecklists.China || {}));

  // Get the checklist based on the templateKey
  let checklist: StepCardProps[] = [];
  switch (templateKey) {
    case "indo_neth":
      checklist = visaChecklists.Netherlands["Short-stay Schengen Visa"];
      break;
    case "china":
      checklist = checklist_steps_indo_china;
      break;
    case "china_business":
      checklist = checklist_steps_china_business;
      break;
    case "china_exchange":
      checklist = checklist_steps_china_exchange;
      break;
    case "china_work":
      checklist = checklist_steps_china_work;
      break;
    case "china_study":
      checklist = checklist_steps_china_study;
      break;
    default:
      checklist = visaChecklists?.[country]?.[visaType] || [];
      break;
  }

  console.log("Selected Checklist:", visaChecklists?.[country]?.[visaType]);
  console.log("Checklist Steps for Preview:", checklist);
  
  // Separate steps into general and upload based on the 'upload' property
  const generalSteps = checklist.filter((step) => !step.upload);
  const uploadSteps = checklist.filter((step) => step.upload);

  console.log("General Steps for Preview:", generalSteps);
  console.log("Upload Steps for Preview:", uploadSteps);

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
      const countryData = destinationCountries.find((c) => c.name === country);
      const countryCode = countryData?.isoCode || "";

      await setDoc(doc(db, "users", user.uid, "applications", applicationId), {
        visaType,
        country,
        countryCode,
        createdAt: new Date().toISOString(),
        submittedAt: serverTimestamp(),
        isActive: true,
        templateKey,
        status: "In Progress",
      });

      router.dismissAll();
      router.replace("/(tabs)/applications");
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
        <Text style={styles.loadingText}>Loading visa information...</Text>
      </View>
    );
  }

  // If visa is free for the user's passport country
  if (visaRequirement?.visaType === "Visa-Free") {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Visa-Free Entry to {country}</Text>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Good News!</Text>
          <Text style={styles.stepText}>
            As a holder of a {passportCountry} passport, you are eligible for
            visa-free entry to {country}.
          </Text>
          {visaRequirement.stayDuration && (
            <Text style={styles.stepText}>
              You can stay for up to {visaRequirement.stayDuration} days.
            </Text>
          )}
          <Text style={styles.stepText}>
            No additional visa application is required. You're all set to
            travel!
          </Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>
        {visaType} Checklist for {country}
      </Text>

      {generalSteps.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>General Steps</Text>
          {generalSteps.map((step, index) => (
            <View key={index} style={styles.stepItemContainer}>
              <Text style={styles.stepNumber}>{index + 1}.</Text>
              <Text style={styles.stepText}>{step.title}</Text>
            </View>
          ))}
        </View>
      )}

      {uploadSteps.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Documents to Upload</Text>
          {uploadSteps.map((step, index) => (
            <View key={index} style={styles.uploadItemContainer}>
              <Text style={styles.uploadNumber}>{index + 1}.</Text>
              <Text style={styles.uploadText}>{step.upload}</Text>
            </View>
          ))}
        </View>
      )}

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
  stepText: {
    fontSize: 16,
    color: "#333",
    flexShrink: 1,
  },
  uploadItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  uploadNumber: {
    fontSize: 16,
    fontWeight: "bold",
    marginRight: 5,
    color: "#3498db",
  },
  uploadText: {
    fontSize: 16,
    color: "#333",
    flexShrink: 1,
  },
  appButton: { padding: 10, borderRadius: 5, marginBottom: 10 },
  appButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    color: "#fff",
  },
  approved: { backgroundColor: "green" },
  denied: { backgroundColor: "red" },
  inProgress: { backgroundColor: "#3498db" },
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
  stepNumber: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#3498db",
    marginRight: 5,
  },
  stepItemContainer: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  uploadItemContainer: {
    flexDirection: 'row',
    alignItems: "center",
    marginBottom: 10,
  },
});
