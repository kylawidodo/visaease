// components/ApplicationCard.tsx
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Application } from "@/types/Application";


const statusColors: Record<Application["status"], string> = {
  Pending: "#FFA500", // Orange
  "In Progress": "#1E90FF", // Blue
  Approved: "#008000", // Green
  Completed: "#008000", // Green -- update colors at some point
  Denied: "#FF0000", // Red
};

const ApplicationCard = ({ application }: { application: Application }) => {
  const router = useRouter(); 

  return (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => router.push({ pathname: "/checklist", params: { applicationId: application.id } })}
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
        <Text style={styles.submittedAt}>Created: {application.submittedAt.toLocaleString()}</Text>
      </View>
    </TouchableOpacity>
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
});

export default ApplicationCard;
