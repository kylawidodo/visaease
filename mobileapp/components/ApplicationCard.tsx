import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Application } from "@/types/Application";
import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/services/firebaseConfig";
import { getCurrentUser } from "@/services/authService";
import { Swipeable } from "react-native-gesture-handler";

const statusColors: Record<Application["status"], string> = {
  Pending: "#FFA500", // Orange
  "In Progress": "#1E90FF", // Blue
  Approved: "#008000", // Green
  Denied: "#FF0000", // Red
};

const ApplicationCard = ({ application }: { application: Application }) => {
  const router = useRouter();

  const handleStatusUpdate = async (newStatus: "Approved" | "Denied") => {
    const user = getCurrentUser();
    if (!user) return;

    try {
      const appDocRef = doc(db, "users", user.uid, "applications", application.id);
      await updateDoc(appDocRef, { status: newStatus });
    } catch (error) {
      console.error("Error updating application status:", error);
    }
  };

  const handleDeleteApplication = async () => {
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
            await deleteDoc(doc(db, "users", user.uid, "applications", application.id));
          } catch (error) {
            console.error("Error deleting application:", error);
          }
        },
        style: "destructive",
      },
    ]);
  };

  const renderRightActions = () => (
    <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteApplication}>
      <Text style={styles.deleteButtonText}>Delete</Text>
    </TouchableOpacity>
  );

  return (
    <Swipeable renderRightActions={renderRightActions}>
      <View>
        <TouchableOpacity
          style={styles.card}
          onPress={() =>
            router.push({ pathname: "/checklist", params: { applicationId: application.id } })
          }
        >
          {/* Application Info */}
          <View style={styles.mainTitle}>
            <Text style={styles.countryName}>{application.country}</Text>
          </View>

          {/* Visa Type & Status */}
          <View style={styles.detailsContainer}>
            <View style={[styles.statusTag, { backgroundColor: statusColors[application.status] }]}>
              <Text style={styles.statusText}>{application.status}</Text>
            </View>
            <Text style={styles.visaType}>{application.visaType}</Text>
            <Text style={styles.submittedAt}>
              Started on: {application.submittedAt ? application.submittedAt.toLocaleString() : "Unknown"}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Approve/Deny Section */}
        {application.status === "Pending" && (
          <View style={styles.actionContainer}>
            <View style={styles.buttonRow}>
              <Text style={styles.markText}>Mark your application as:</Text>
              <TouchableOpacity style={styles.approveButton} onPress={() => handleStatusUpdate("Approved")}>
                <Text style={styles.buttonText}>Approved</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.denyButton} onPress={() => handleStatusUpdate("Denied")}>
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
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 15,
    marginVertical: 8,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
    elevation: 3,
    justifyContent: "space-between",
  },
  mainTitle: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 1,
  },
  countryName: {
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 10,
    flexWrap: "wrap",
    maxWidth: "95%",
  },
  detailsContainer: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
  },
  statusTag: {
    minWidth: 100,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  statusText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
    textAlign: "center",
  },
  visaType: {
    fontSize: 14,
    color: "#555",
    marginTop: 5,
    textAlign: "center",
  },
  submittedAt: {
    fontSize: 12,
    color: "#777",
    marginTop: 3,
    textAlign: "center",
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
