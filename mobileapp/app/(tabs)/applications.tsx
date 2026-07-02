import React, { useState, useEffect } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Alert, Platform } from "react-native";
import { useRouter } from "expo-router";
import { collection, onSnapshot, query, doc, deleteDoc } from "firebase/firestore"; 
import { db } from "../../services/firebaseConfig";
import { getCurrentUser } from "../../services/authService";
import { Application } from "@/types/Application";
import ApplicationCard from "../../components/ApplicationCard";
import { Swipeable } from "react-native-gesture-handler";
import { TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../hooks/useAppTheme";

export default function ApplicationsScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Web preview-only: `?demo` seeds sample applications so the populated UI can
    // be screenshot-verified without auth. No effect on native or normal web usage.
    if (
      Platform.OS === "web" &&
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).has("demo")
    ) {
      setApplications([
        { id: "demo-1", country: "Brazil", visaType: "Tourist Visa", submittedAt: new Date(), status: "In Progress", createdAt: "", countryCode: "br" },
        { id: "demo-2", country: "Belarus", visaType: "Business Visa", submittedAt: new Date(), status: "Pending", createdAt: "", countryCode: "by" },
        { id: "demo-3", country: "Barbados", visaType: "eVisa", submittedAt: new Date(), status: "Approved", createdAt: "", countryCode: "bb" },
      ] as Application[]);
      setLoading(false);
      return;
    }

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
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={[styles.loadingText, { color: colors.text }]}>Loading applications...</Text>
      </View>
    );
  }

  const renderApplication = ({ item }: { item: Application }) => (
    <Swipeable
      renderRightActions={() => (
        <TouchableOpacity 
          style={[styles.deleteButton, { backgroundColor: colors.error }]} 
          onPress={() => handleDeleteApplication(item.id)}
        >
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

  const SectionHeader = ({ title, count }: { title: string; count: number }) => (
    <View style={styles.sectionHeaderRow}>
      <Text style={[styles.header, { color: colors.textSecondary }]}>{title}</Text>
      <View style={[styles.countPill, { backgroundColor: colors.surfaceHover, borderColor: colors.border }]}>
        <Text style={[styles.countPillText, { color: colors.textSecondary }]}>{count}</Text>
      </View>
    </View>
  );

  const renderEmpty = (
    icon: string,
    title: string,
    subtitle: string,
    cta?: { label: string; onPress: () => void }
  ) => (
    <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.emptyIconWrap, { backgroundColor: colors.surfaceHover }]}>
        <Ionicons name={icon as any} size={28} color={colors.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
      {cta && (
        <TouchableOpacity
          style={[styles.emptyCta, { backgroundColor: colors.primary }]}
          onPress={cta.onPress}
          activeOpacity={0.85}
        >
          <Ionicons name="compass-outline" size={16} color="#fff" />
          <Text style={styles.emptyCtaText}>{cta.label}</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SectionHeader title="Active Applications" count={activeApps.length} />
      {activeApps.length > 0 ? (
        <FlatList
          data={activeApps}
          keyExtractor={(item) => item.id}
          renderItem={renderApplication}
        />
      ) : (
        renderEmpty(
          "document-text-outline",
          "No active applications",
          "Start a visa application from Explore and track its progress right here.",
          { label: "Explore visa requirements", onPress: () => router.push("/explore") }
        )
      )}

      <SectionHeader title="Past Applications" count={pastApps.length} />
      {pastApps.length > 0 ? (
        <FlatList
          data={pastApps}
          keyExtractor={(item) => item.id}
          renderItem={renderApplication}
        />
      ) : (
        renderEmpty(
          "time-outline",
          "No past applications",
          "Approved and denied applications will be archived here for your records."
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
    marginBottom: 12,
  },
  header: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  countPill: {
    marginLeft: 10,
    minWidth: 26,
    height: 22,
    paddingHorizontal: 8,
    borderRadius: 11,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  countPillText: {
    fontSize: 12,
    fontWeight: "700",
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 28,
    paddingHorizontal: 22,
    alignItems: "center",
  },
  emptyIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: "center",
    maxWidth: 300,
  },
  emptyCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 18,
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 999,
  },
  emptyCtaText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
  },
  deleteButton: {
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