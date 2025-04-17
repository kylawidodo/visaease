import React, { useState } from "react";
import { 
  View, Text, StyleSheet, TouchableOpacity, ScrollView 
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { visaData } from "@/data/visaData"; // ✅ Import visa data
import { AntDesign } from "@expo/vector-icons";

export default function VisaSelectionScreen() {
  const { country: countryParam } = useLocalSearchParams();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const country = Array.isArray(countryParam) ? countryParam[0] : countryParam;
    const router = useRouter();

  // Get visa options for the selected country, or set an empty array if not found
  const visas = visaData[country as string] || [];

  const [selectedVisa, setSelectedVisa] = useState<string>(
    visas.length > 0 ? "" : "No Visa Data Available"
  );

  console.log("Country Param:", countryParam);
console.log("Parsed Country:", country);
console.log("Visa Data for Country:", visaData[country]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Visas for {country}</Text>

      {/* Dropdown Menu */}
      {visas.length > 0 ? (
        <>

          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <View style={styles.dropdownButtonContent}>
                <Text style={styles.dropdownButtonText}>
                  {selectedVisa || "Tap to select your Visa type"}
                </Text>
                <AntDesign
                  name={isDropdownOpen ? "up" : "down"}
                  size={16}
                  color="#333"
                />
              </View>
            </TouchableOpacity>

          {isDropdownOpen && (
            <View style={styles.dropdownList}>
              <ScrollView nestedScrollEnabled={true} style={styles.scrollView}>
                {visas.map((visa, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setSelectedVisa(visa.name);
                      setIsDropdownOpen(!isDropdownOpen);
                    }}
                  >
                    <Text>{visa.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Visa Description */}
          <View style={styles.descriptionBox}>
            <Text style={styles.descriptionText}>
              {visas.find(v => v.name === selectedVisa)?.description || "No details available."}
            </Text>
          </View>

          {/* ✅ See Checklist Button */}
          <TouchableOpacity 
            style={styles.applicationButton} 
            onPress={() => router.push({ pathname: "/checklist-preview", params: { country, visaType: selectedVisa } })}          >
            <Text style={styles.applicationButtonText}>Next</Text>
          </TouchableOpacity>
        </>
      ) : (
        <Text style={styles.noDataText}>No visa information available for this country.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#ffd33d",
    textAlign: "center",
    marginBottom: 20,
  },
  dropdownButton: {
    backgroundColor: "#F0F0F0",
    width: "100%",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    marginBottom: 10,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownList: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    maxHeight: 100,
    zIndex: 1000,
    elevation:5,
    marginBottom: 10,
  },
  dropdownItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  dropdownItemText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownButtonContent: {
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center",
  },
  descriptionBox: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  descriptionText: {
    fontSize: 16,
    color: "#333",
  },
  noDataText: {
    fontSize: 16,
    color: "#fff",
    textAlign: "center",
    marginTop: 20,
  },
  applicationButton: {
    backgroundColor: "#007AFF", // Blue button
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center",
  },
  applicationButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  scrollView: {
    maxHeight: 100,
  }
});
