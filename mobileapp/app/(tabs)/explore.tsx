import { Text, View, StyleSheet, FlatList } from "react-native";
import CountryCard from "@/components/CountryCard";
import { Country } from "@/types/Country";

const countries: Country[] = [
  { id: "1", name: "Denmark", isoCode: "de", waitTime: 4 },
  { id: "2", name: "Austria", isoCode: "at", waitTime: 1 },
  { id: "3", name: "UAE", isoCode: "ae", waitTime: 2 },
];

// Define the props type

export default function ExploreScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Select Your Destination!</Text>
      <FlatList
        data={countries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <CountryCard country={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
  },

  text: {
    color: "#fff",
  },
});
