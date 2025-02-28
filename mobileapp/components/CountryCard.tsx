import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import CountryFlag from "react-native-country-flag";

const visaColors = {
  "Visa-Free": "#00a86b",  
  "Visa on Arrival": "#ffd700",  
  "eVisa": "#1e90ff",  
  "Visa Required": "#ff4c4c",  
};

interface Country {
  name: string;
  isoCode: string;
  visaType: "Visa-Free" | "Visa on Arrival" | "eVisa" | "Visa Required";
  stayDuration?: number;
}

const CountryCard = ({ country }: { country: Country }) => {
  const router = useRouter(); 

  return (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => {
        console.log("Navigating to Visa Selection for:", country.name);
        router.push({ pathname: "/visa-selection", params: { country: country.name } });
      }}
    >
      {/* Flag and Country Name */}
      <View style={styles.mainTitle}>
        <CountryFlag isoCode={country.isoCode} size={25} />
        <Text style={styles.name}>{country.name}</Text>
      </View>
      
      {/* Visa Type & Stay Duration */}
      <View style={styles.visaContainer}>
        <View style={[styles.visaTag, { backgroundColor: visaColors[country.visaType] }]}>
          <Text style={styles.visaText}>{country.visaType || "Unknown"}</Text>
        </View>
        {country.stayDuration !== undefined && (
          <Text style={styles.stayDuration}>Max Stay: {String(country.stayDuration)} Days</Text>
        )}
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
  name: { 
    fontSize: 18, 
    fontWeight: "bold", 
    marginLeft: 10,
    marginRight: 10,
    flexWrap: "wrap",
    maxWidth: "75%", 
  },
  visaContainer: {
    alignItems: "center",  //  Centers both elements vertically
    justifyContent: "center",
    flexDirection: "column",  //  Stacks Visa Tag & Stay Duration
  },
  visaTag: {
    minWidth: 120,  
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
    fontSize: 12,
    color: "#555",
    marginTop: 3,  //  Adds spacing between Visa Tag & Stay Duration
    textAlign: "center",
  },
});

export default CountryCard;
