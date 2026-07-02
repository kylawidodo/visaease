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
import { useAppTheme } from "@/app/hooks/useAppTheme";
import { displayDocName } from "@/utils/documentNames";
import { Ionicons } from "@expo/vector-icons";

// Import all China visa checklists
import { checklist_steps_indo_china } from "@/data/checklist_steps_china_tourist";
import { checklist_steps_china_business } from "@/data/checklist_steps_china_business";
import { checklist_steps_china_exchange } from "@/data/checklist_steps_china_exchange";
import { checklist_steps_china_work } from "@/data/checklist_steps_china_work";
import { checklist_steps_usa_vietnam } from "@/data/checklist_steps_usa_vietnam";

export default function ChecklistPreview() {
  const { colors } = useAppTheme();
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
    } else if (
      country === "China" &&
      visaType.includes("Exchange/Visit Visa")
    ) {
      return "china_exchange";
    } else if (country === "China" && visaType.includes("Work Visa")) {
      return "china_work";
    } else if (
      country === "China" &&
      (visaType.includes("Study Visa") ||
        visaType.includes("Study Visa (X1)") ||
        visaType.includes("Study Visa (X2)"))
    ) {
      return "china_study";
    } else if (
      country === "Netherlands" &&
      visaType.includes("Airport Transit Visa")
    ) {
      return "indo_neth_airport_transit";
    } else if (
      country === "Netherlands" &&
      visaType.includes("Orange Carpet Visa Facility")
    ) {
      return "indo_neth_orange_carpet";
    } else if (country === "Vietnam") {
      // Check if a checklist exists for the specific visa type before returning templateKey
      if (visaChecklists.Vietnam?.[visaType]?.length > 0) {
        // Return the specific template key used in checklist.tsx for Vietnam
        return "usa_vietnam";
      }
      return visaType; // Fallback to visaType if no specific checklist template key is needed/found
    }
    return null;
  };

  // Add console logs to debug
  // console.log("Country:", country);
  // console.log("Visa Type:", visaType);
  const templateKey = getTemplateKey();
  // console.log("Template Key:", templateKey);
  // console.log("Available Checklists:", Object.keys(visaChecklists));
  // console.log("China Checklists:", Object.keys(visaChecklists.China || {}));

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
    case "usa_vietnam":
      checklist = checklist_steps_usa_vietnam;
      break;
    default:
      checklist = visaChecklists?.[country]?.[visaType] || [];
      break;
  }

  // console.log("Selected Checklist:", visaChecklists?.[country]?.[visaType]);
  // console.log("Checklist Steps for Preview:", checklist);

  // Separate steps into general and upload based on the 'upload' property
  const generalSteps = checklist
    .filter((step) => !(step.upload || step.childSteps))
    .map((step) => step.title);

  const uploadSteps = checklist.filter((step) => step.upload);

  const modifiedGeneralSteps = getModifiedStepTitles(
    generalSteps,
    uploadSteps.length > 0
  );

  // console.log("General Steps for Preview:", generalSteps);
  // console.log("Upload Steps for Preview:", uploadSteps);

  // --- Display-only derived values (no data/business logic) ---
  const previewCountryData = destinationCountries.find(
    (c) => c.name === country
  );
  const flagEmoji = (iso?: string) => {
    if (!iso || iso.length !== 2) return null;
    const cc = iso.toUpperCase();
    return String.fromCodePoint(
      ...[...cc].map((ch) => 0x1f1a5 + ch.charCodeAt(0))
    );
  };
  const countryFlag = flagEmoji(previewCountryData?.isoCode);
  const heroTitle = country || "Visa Checklist";
  const heroSubtitle = visaType || "Application preview";
  const stepCount = modifiedGeneralSteps.length;
  const documentCount = uploadSteps.length;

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
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Loading visa information...
        </Text>
      </View>
    );
  }

  // If visa is free for the user's passport country
  if (visaRequirement?.visaType === "Visa-Free") {
    return (
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={[
          styles.container,
          { backgroundColor: colors.background },
        ]}
      >
        <View
          style={[
            styles.freeHero,
            {
              backgroundColor: colors.cardHighlight,
              borderColor: colors.success,
            },
          ]}
        >
          <View
            style={[
              styles.freeIconCircle,
              { backgroundColor: colors.success },
            ]}
          >
            <Ionicons name="checkmark" size={34} color={colors.textInverted} />
          </View>
          <Text style={[styles.freeBadge, { color: colors.success }]}>
            VISA-FREE ENTRY
          </Text>
          <Text style={[styles.freeTitle, { color: colors.text }]}>
            {countryFlag ? `${countryFlag}  ` : ""}
            {country}
          </Text>
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              shadowColor: colors.shadow,
            },
          ]}
        >
          <View style={styles.infoRow}>
            <Ionicons
              name="person-circle-outline"
              size={22}
              color={colors.primary}
              style={styles.infoIcon}
            />
            <Text style={[styles.infoText, { color: colors.text }]}>
              As a holder of a {passportCountry} passport, you are eligible for
              visa-free entry to {country}.
            </Text>
          </View>
          {visaRequirement.stayDuration && (
            <View style={styles.infoRow}>
              <Ionicons
                name="time-outline"
                size={22}
                color={colors.primary}
                style={styles.infoIcon}
              />
              <Text style={[styles.infoText, { color: colors.text }]}>
                You can stay for up to {visaRequirement.stayDuration} days.
              </Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Ionicons
              name="airplane-outline"
              size={22}
              color={colors.primary}
              style={styles.infoIcon}
            />
            <Text style={[styles.infoText, { color: colors.text }]}>
              No additional visa application is required. You're all set to
              travel!
            </Text>
          </View>
        </View>
      </ScrollView>
    );
  }

  const statusStyle = (status: string) => {
    if (status === "Approved")
      return { tint: colors.success, label: status };
    if (status === "Denied") return { tint: colors.error, label: status };
    return { tint: colors.warning, label: status || "In Progress" };
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      {/* Hero / summary header */}
      <View
        style={[
          styles.hero,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            shadowColor: colors.shadowMedium,
          },
        ]}
      >
        <View style={styles.heroTop}>
          <View
            style={[
              styles.heroFlag,
              {
                backgroundColor: colors.cardAccent,
                borderColor: colors.borderLight,
              },
            ]}
          >
            {countryFlag ? (
              <Text style={styles.heroFlagEmoji}>{countryFlag}</Text>
            ) : (
              <Ionicons name="earth" size={26} color={colors.primary} />
            )}
          </View>
          <View style={styles.heroText}>
            <Text
              style={[styles.heroLabel, { color: colors.textTertiary }]}
            >
              APPLICATION CHECKLIST
            </Text>
            <Text
              style={[styles.heroTitle, { color: colors.text }]}
              numberOfLines={2}
            >
              {heroTitle}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.heroChip,
            { backgroundColor: colors.selection },
          ]}
        >
          <Ionicons
            name="document-text-outline"
            size={14}
            color={colors.primary}
          />
          <Text
            style={[styles.heroChipText, { color: colors.primary }]}
            numberOfLines={1}
          >
            {heroSubtitle}
          </Text>
        </View>

        <View
          style={[styles.heroStats, { borderTopColor: colors.divider }]}
        >
          <View style={styles.heroStat}>
            <Text style={[styles.heroStatNum, { color: colors.text }]}>
              {stepCount}
            </Text>
            <Text
              style={[styles.heroStatLabel, { color: colors.textSecondary }]}
            >
              {stepCount === 1 ? "Step" : "Steps"}
            </Text>
          </View>
          <View
            style={[styles.heroStatDivider, { backgroundColor: colors.divider }]}
          />
          <View style={styles.heroStat}>
            <Text style={[styles.heroStatNum, { color: colors.text }]}>
              {documentCount}
            </Text>
            <Text
              style={[styles.heroStatLabel, { color: colors.textSecondary }]}
            >
              {documentCount === 1 ? "Document" : "Documents"}
            </Text>
          </View>
        </View>
      </View>

      {/* General Steps */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            shadowColor: colors.shadow,
          },
        ]}
      >
        <View style={styles.sectionHeader}>
          <View
            style={[
              styles.sectionIcon,
              { backgroundColor: colors.selection },
            ]}
          >
            <Ionicons
              name="list-outline"
              size={18}
              color={colors.primary}
            />
          </View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            General Steps
          </Text>
          <View
            style={[
              styles.countBadge,
              { backgroundColor: colors.cardAccent },
            ]}
          >
            <Text
              style={[styles.countBadgeText, { color: colors.textSecondary }]}
            >
              {stepCount}
            </Text>
          </View>
        </View>

        {modifiedGeneralSteps.map((step, index) => (
          <View
            key={index}
            style={[
              styles.stepRow,
              index === modifiedGeneralSteps.length - 1 && styles.stepRowLast,
            ]}
          >
            <View
              style={[
                styles.stepNumber,
                { backgroundColor: colors.selection },
              ]}
            >
              <Text style={[styles.stepNumberText, { color: colors.primary }]}>
                {index + 1}
              </Text>
            </View>
            <Text style={[styles.stepText, { color: colors.text }]}>
              {step}
            </Text>
          </View>
        ))}
      </View>

      {/* Documents to Upload */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            shadowColor: colors.shadow,
          },
        ]}
      >
        <View style={styles.sectionHeader}>
          <View
            style={[
              styles.sectionIcon,
              { backgroundColor: colors.selection },
            ]}
          >
            <Ionicons
              name="cloud-upload-outline"
              size={18}
              color={colors.primary}
            />
          </View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Documents to Upload
          </Text>
          <View
            style={[
              styles.countBadge,
              { backgroundColor: colors.cardAccent },
            ]}
          >
            <Text
              style={[styles.countBadgeText, { color: colors.textSecondary }]}
            >
              {documentCount}
            </Text>
          </View>
        </View>

        {uploadSteps.length > 0 ? (
          uploadSteps.map((step, index) => (
            <View
              key={index}
              style={[
                styles.docRow,
                index === uploadSteps.length - 1 && styles.stepRowLast,
              ]}
            >
              <Ionicons
                name="document-attach-outline"
                size={20}
                color={colors.textTertiary}
                style={styles.docIcon}
              />
              <Text style={[styles.stepText, { color: colors.text }]}>
                {displayDocName(step.upload)}
              </Text>
            </View>
          ))
        ) : (
          <View style={styles.inlineEmpty}>
            <Ionicons
              name="information-circle-outline"
              size={18}
              color={colors.textTertiary}
            />
            <Text style={[styles.inlineEmptyText, { color: colors.textSecondary }]}>
              No documents required for upload.
            </Text>
          </View>
        )}
      </View>

      {/* Existing Applications */}
      {existingApps.length > 0 ? (
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              shadowColor: colors.shadow,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <View
              style={[
                styles.sectionIcon,
                { backgroundColor: colors.selection },
              ]}
            >
              <Ionicons
                name="folder-open-outline"
                size={18}
                color={colors.primary}
              />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Existing Applications
            </Text>
            <View
              style={[
                styles.countBadge,
                { backgroundColor: colors.cardAccent },
              ]}
            >
              <Text
                style={[styles.countBadgeText, { color: colors.textSecondary }]}
              >
                {existingApps.length}
              </Text>
            </View>
          </View>

          {existingApps.map((app) => {
            const s = statusStyle(app.status);
            return (
              <TouchableOpacity
                key={app.id}
                activeOpacity={0.75}
                style={[
                  styles.appRow,
                  {
                    backgroundColor: colors.cardAccent,
                    borderColor: colors.borderLight,
                  },
                ]}
                onPress={() => {
                  router.push(`/checklist?applicationId=${app.id}`);
                }}
              >
                <View style={styles.appRowText}>
                  <Text
                    style={[styles.appTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {app.country} - {app.visaType}
                  </Text>
                  <View style={styles.statusRow}>
                    <View
                      style={[styles.statusDot, { backgroundColor: s.tint }]}
                    />
                    <Text style={[styles.statusText, { color: s.tint }]}>
                      {s.label}
                    </Text>
                  </View>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={colors.textTertiary}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      ) : (
        <View
          style={[
            styles.card,
            styles.emptyCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              shadowColor: colors.shadow,
            },
          ]}
        >
          <View
            style={[
              styles.emptyIconCircle,
              { backgroundColor: colors.cardAccent },
            ]}
          >
            <Ionicons
              name="folder-open-outline"
              size={26}
              color={colors.textTertiary}
            />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            No existing applications
          </Text>
          <Text
            style={[styles.emptySubtitle, { color: colors.textSecondary }]}
          >
            You haven't started this checklist yet. Begin below to track your
            progress.
          </Text>
        </View>
      )}

      {!loading && (canStartNew || existingApps.length === 0) && (
        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.startButton,
            {
              backgroundColor: colors.primary,
              shadowColor: colors.primary,
            },
          ]}
          onPress={startNewApplication}
        >
          <Ionicons name="add-circle-outline" size={22} color="#FFFFFF" />
          <Text style={[styles.startButtonText, { color: "#FFFFFF" }]}>
            Start New Application
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

function getModifiedStepTitles(
  generalSteps: string[],
  hasDocuments: boolean
): string[] {
  const steps = [...generalSteps]; // copy to avoid mutation

  // Don't inject the "upload documents" step when there are no documents.
  if (!hasDocuments) {
    return steps;
  }

  const uploadStepTitle = "Upload Required Documents (see below)";

  for (let i = steps.length - 1; i >= 0; i--) {
    const title = steps[i].toLowerCase();
    if (title.includes("download")) {
      steps.splice(i + 1, 0, uploadStepTitle);
      return steps;
    }
  }

  // If no "download" found, insert at the beginning
  steps.unshift(uploadStepTitle);
  return steps;
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 44,
  },

  // Hero / summary header
  hero: {
    width: "100%",
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginBottom: 18,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 4,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroFlag: {
    width: 52,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  heroFlagEmoji: {
    fontSize: 30,
    lineHeight: 36,
  },
  heroText: {
    flex: 1,
  },
  heroLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.1,
    marginBottom: 3,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  heroChip: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    marginTop: 14,
    maxWidth: "100%",
  },
  heroChipText: {
    fontSize: 13,
    fontWeight: "600",
    flexShrink: 1,
  },
  heroStats: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    marginTop: 16,
    paddingTop: 14,
  },
  heroStat: {
    flex: 1,
    alignItems: "center",
  },
  heroStatNum: {
    fontSize: 22,
    fontWeight: "800",
  },
  heroStatLabel: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
  },
  heroStatDivider: {
    width: 1,
    height: 32,
  },

  // Generic card
  card: {
    width: "100%",
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 2,
  },

  // Section header (icon + title + count)
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    flex: 1,
  },
  countBadge: {
    minWidth: 26,
    height: 24,
    borderRadius: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  countBadgeText: {
    fontSize: 13,
    fontWeight: "700",
  },

  // Step rows
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 8,
  },
  stepRowLast: {
    paddingBottom: 0,
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    marginTop: 1,
  },
  stepNumberText: {
    fontSize: 13,
    fontWeight: "700",
  },
  stepText: {
    fontSize: 15.5,
    lineHeight: 23,
    flex: 1,
  },

  // Document rows
  docRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 8,
  },
  docIcon: {
    marginRight: 12,
    marginTop: 1,
  },

  // Inline empty (within a card)
  inlineEmpty: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
  },
  inlineEmptyText: {
    fontSize: 14.5,
    flex: 1,
  },

  // Existing application row
  appRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 10,
  },
  appRowText: {
    flex: 1,
    marginRight: 10,
  },
  appTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 6,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 13,
    fontWeight: "600",
  },

  // Standalone empty-state card
  emptyCard: {
    alignItems: "center",
    paddingVertical: 28,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    paddingHorizontal: 8,
  },

  // CTA
  startButton: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 17,
    borderRadius: 16,
    marginTop: 8,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 5,
  },
  startButtonText: {
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.2,
  },

  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
  },

  // Visa-free hero
  freeHero: {
    width: "100%",
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    paddingVertical: 26,
    paddingHorizontal: 18,
    marginBottom: 18,
  },
  freeIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  freeBadge: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  freeTitle: {
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 8,
  },
  infoIcon: {
    marginRight: 12,
    marginTop: 1,
  },
  infoText: {
    fontSize: 15.5,
    lineHeight: 23,
    flex: 1,
  },
});
