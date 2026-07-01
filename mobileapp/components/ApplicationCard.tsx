import { useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, Animated } from "react-native";
import { useRouter } from "expo-router";
import { Application } from "@/types/Application";
import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/services/firebaseConfig";
import { getCurrentUser } from "@/services/authService";
import { Swipeable } from "react-native-gesture-handler";
import CountryFlag from "react-native-country-flag";
import countries from "@/data/countries";
import { useAppTheme } from "@/app/hooks/useAppTheme";

const statusColors: Record<Application["status"], string> = {
  Pending: "#FFA500", // Orange
  "In Progress": "#3498db", // Blue
  Approved: "#008000", // Green
  Denied: "#FF0000", // Red
};

const ApplicationCard = ({ application }: { application: Application }) => {
  const router = useRouter();
  const { colors } = useAppTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const pressIn = () =>
    Animated.spring(scale, { toValue: 0.98, useNativeDriver: true, speed: 40, bounciness: 4 }).start();
  const pressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 4 }).start();

  // Find the country code from our countries data
  const countryData = countries.find((c) => c.name === application.country);
  const countryCode = countryData?.isoCode || "";

  const handleStatusUpdate = async (newStatus: "Approved" | "Denied") => {
    const user = getCurrentUser();
    if (!user) return;

    try {
      const appDocRef = doc(
        db,
        "users",
        user.uid,
        "applications",
        application.id
      );
      await updateDoc(appDocRef, { status: newStatus });
    } catch (error) {
      console.error("Error updating application status:", error);
    }
  };

  const handleDeleteApplication = async () => {
    Alert.alert(
      "Confirm Deletion",
      "Are you sure you want to delete this application?",
      [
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
              await deleteDoc(
                doc(db, "users", user.uid, "applications", application.id)
              );
            } catch (error) {
              console.error("Error deleting application:", error);
            }
          },
          style: "destructive",
        },
      ]
    );
  };

  const renderRightActions = () => (
    <TouchableOpacity
      style={styles.deleteButton}
      onPress={handleDeleteApplication}
    >
      <Text style={styles.deleteButtonText}>Delete</Text>
    </TouchableOpacity>
  );

  return (
    <Swipeable renderRightActions={renderRightActions}>
      <View>
        <Animated.View style={{ transform: [{ scale }] }}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPressIn={pressIn}
          onPressOut={pressOut}
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              shadowColor: colors.shadowStrong,
            },
          ]}
          onPress={() =>
            router.push({
              pathname: "/checklist",
              params: { applicationId: application.id },
            })
          }
        >
          {/* Status-colored accent rail (mirrors CountryCard) */}
          <View style={[styles.accent, { backgroundColor: statusColors[application.status] }]} />

          {/* Application Info */}
          <View style={styles.mainTitle}>
            <View style={[styles.flagWrap, { borderColor: colors.border }]}>
              <CountryFlag isoCode={countryCode} size={26} />
            </View>
            <Text style={[styles.countryName, { color: colors.text }]}>{application.country}</Text>
            <View
              style={[
                styles.statusTag,
                { backgroundColor: statusColors[application.status] },
              ]}
            >
              <Text style={styles.statusText}>{application.status}</Text>
            </View>
          </View>

          {/* Visa Type & Date */}
          <View style={[styles.detailsContainer, { borderTopColor: colors.border }]}>
            <Text style={[styles.visaType, { color: colors.textSecondary }]}>{application.visaType}</Text>
            <Text style={[styles.submittedAt, { color: colors.textTertiary }]}>
              Started on:{" "}
              {application.submittedAt
                ? application.submittedAt.toLocaleDateString()
                : "Unknown"}
            </Text>
          </View>
        </TouchableOpacity>
        </Animated.View>

        {/* Approve/Deny Section */}
        {application.status === "Pending" && (
          <View style={[styles.actionContainer, { backgroundColor: colors.surfaceHover }]}>
            <View style={styles.buttonRow}>
              <Text style={[styles.markText, { color: colors.text }]}>Mark your application as:</Text>
              <TouchableOpacity
                style={styles.approveButton}
                onPress={() => handleStatusUpdate("Approved")}
              >
                <Text style={styles.buttonText}>Approved</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.denyButton}
                onPress={() => handleStatusUpdate("Denied")}
              >
                <Text style={styles.buttonText}>Denied</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "column",
    paddingVertical: 16,
    paddingLeft: 20,
    paddingRight: 16,
    marginVertical: 8,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 8,
    elevation: 3,
  },
  accent: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
  },
  mainTitle: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  flagWrap: {
    width: 38,
    height: 28,
    borderRadius: 6,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  countryName: {
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 12,
    flex: 1,
  },
  statusTag: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  statusText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },
  detailsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 5,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  visaType: {
    fontSize: 14,
    color: "#555",
  },
  submittedAt: {
    fontSize: 12,
    color: "#777",
  },
  actionContainer: {
    backgroundColor: "#ccc",
    padding: 10,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    marginTop: -15,
    alignItems: "center",
  },
  markText: {
    fontSize: 14,
    fontWeight: "bold",
    marginRight: 10,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  approveButton: {
    backgroundColor: "green",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginLeft: 10,
  },
  denyButton: {
    backgroundColor: "red",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginLeft: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
  },
  deleteButton: {
    backgroundColor: "red",
    justifyContent: "center",
    alignItems: "center",
    width: 100,
    height: "85%",
    borderRadius: 10,
    marginTop: 8,
  },
  deleteButtonText: {
    color: "white",
    fontWeight: "bold",
  },
});

export default ApplicationCard;
