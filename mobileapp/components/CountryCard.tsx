import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router"; // Import router for navigation
import CountryFlag from "react-native-country-flag";

const visaColors = {
  "Visa-Free": "#00a86b",  // Green
  "Visa on Arrival": "#ffd700",  // Yellow
  "eVisa": "#1e90ff",  // Blue
  "Visa Required": "#ff4c4c",  // Red
};

interface Country {
  name: string;
  isoCode: string;
  visaType: "Visa-Free" | "Visa on Arrival" | "eVisa" | "Visa Required";
  stayDuration?: number;
}

const CountryCard = ({ country }: { country: Country }) => {
  const router = useRouter(); // Initialize router

  return (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => router.push({ pathname: "/visa-selection", params: { country: country.name } })} // Navigate to visa selection page
    >
      {/* Flag and Country Name */}
      <View style={styles.mainTitle}>
        <CountryFlag isoCode={country.isoCode} size={25} />
        <Text style={styles.name}>{country.name}</Text>
      </View>
      
      {/* Visa Type Tag */}
      <View style={[styles.visaTag, { backgroundColor: visaColors[country.visaType] }]}>
      <Text style={styles.visaText}>{country.visaType || "Unknown"}</Text>
      </View>

      {/* Stay Duration (If Available) */}
      {country.stayDuration !== undefined && (
  <Text style={styles.stayDuration}>{String(country.stayDuration)} Days</Text>
)}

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
  },
  name: { 
    fontSize: 18, 
    fontWeight: "bold", 
    marginLeft: 10 
  },
  visaTag: {
    minWidth: 120,  // ✅ Ensures all tags are the same width
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  visaText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
    textAlign: "center",
  },
  stayDuration: {
    fontSize: 14,
    color: "#555",
    marginTop: 3,
  },
});

export default CountryCard;