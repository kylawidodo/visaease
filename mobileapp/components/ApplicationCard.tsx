import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Application } from "@/types/Application";
import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/services/firebaseConfig";
import { getCurrentUser } from "@/services/authService";
import { Swipeable } from "react-native-gesture-handler";
import CountryFlag from "react-native-country-flag";
import countries from "@/data/countries";

const statusColors: Record<Application["status"], string> = {
  Pending: "#FFA500", // Orange
  "In Progress": "#3498db", // Blue
  Approved: "#008000", // Green
  Denied: "#FF0000", // Red
};

const ApplicationCard = ({ application }: { application: Application }) => {
  const router = useRouter();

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
        <TouchableOpacity
          style={styles.card}
          onPress={() =>
            router.push({
              pathname: "/checklist",
              params: { applicationId: application.id },
            })
          }
        >
          {/* Application Info */}
          <View style={styles.mainTitle}>
            <CountryFlag isoCode={countryCode} size={25} />
            <Text style={styles.countryName}>{application.country}</Text>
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
          <View style={styles.detailsContainer}>
            <Text style={styles.visaType}>{application.visaType}</Text>
            <Text style={styles.submittedAt}>
              Started on:{" "}
              {application.submittedAt
                ? application.submittedAt.toLocaleDateString()
                : "Unknown"}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Approve/Deny Section */}
        {application.status === "Pending" && (
          <View style={styles.actionContainer}>
            <View style={styles.buttonRow}>
              <Text style={styles.markText}>Mark your application as:</Text>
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
    backgroundColor: "#fff",
    padding: 15,
    marginVertical: 8,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
    elevation: 3,
  },
  mainTitle: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  countryName: {
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 10,
    flex: 1,
  },
  statusTag: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  statusText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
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
