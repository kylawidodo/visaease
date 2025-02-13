import { Country } from "@/types/Country";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import CountryFlag from "react-native-country-flag";

const CountryCard = ({ country }: { country: Country }) => {
  return (
    //TouchableOpacity provided by ChatGPT for fancy clicking
    <TouchableOpacity style={styles.card}>
      <View style={styles.mainTitle}>
        <CountryFlag isoCode={country.isoCode} size={25} />
        <Text style={styles.name}>{country.name}</Text>
      </View>
      <Text style={styles.waitTime}>
        Wait Time: {country.waitTime}{" "}
        {country.waitTime === 1 ? "week" : "weeks"}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // Styles assisted by ChatGPT!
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
  name: { fontSize: 18, fontWeight: "bold", marginLeft: 10 },
  waitTime: { fontSize: 14, color: "gray" },
});

export default CountryCard;
