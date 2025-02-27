// app/(tabs)/explore.tsx
import React, { useState } from "react";
import { 
  Text, View, StyleSheet, FlatList, TextInput, 
  TouchableOpacity, ScrollView 
} from "react-native";
import CountryCard from "@/components/CountryCard";
import countries from "@/data/countries";

const visaTypes = ["All", "Visa-Free", "Visa on Arrival", "eVisa", "Visa Required"];

export default function ExploreScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Filter countries based on search query and visa type
  const filteredCountries = countries
  .filter((country) => {
    const matchesSearch = country.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedFilter === "All" || country.visaType === selectedFilter;
    return matchesSearch && matchesFilter;
  })
  .sort((a, b) => a.name.localeCompare(b.name)); // ✅ Sort alphabetically by country name


  // Toggle dropdown visibility
  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  // Handle dropdown selection
  const selectFilter = (filter: string) => {
    setSelectedFilter(filter);
    setIsDropdownOpen(false);
  };

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <TextInput
        style={styles.searchBar}
        placeholder="Search country..."
        placeholderTextColor="#aaa"
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      {/* Custom Dropdown for Filter */}
      <TouchableOpacity 
        style={styles.dropdownButton} 
        onPress={toggleDropdown}
      >
        <Text style={styles.dropdownButtonText}>
          {selectedFilter}
        </Text>
      </TouchableOpacity>

      {isDropdownOpen && (
        <View style={styles.dropdownList}>
          <ScrollView style={styles.scrollView}>
            {visaTypes.map((type, index) => (
              <TouchableOpacity
                key={index}
                style={styles.dropdownItem}
                onPress={() => selectFilter(type)}
              >
                <Text style={styles.dropdownItemText}>{type}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Country List */}
      <FlatList
        data={filteredCountries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
<CountryCard country={{ 
  ...item, 
  stayDuration: item.stayDuration ? item.stayDuration : undefined 
}} />       
 )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    padding: 20,
  },
  searchBar: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 5, 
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
    textAlign: "center",
  },
  dropdownList: {
    position: "absolute",
    top: 105,  // Ensures dropdown appears right below the button
    transform: [{ translateX: 20 }], // Fine-tunes the position
    width: "100%", // Adjust width for better appearance
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    maxHeight: 200,
    zIndex: 1000,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  scrollView: {
    maxHeight: 200,
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    alignItems: "center",
  },
  dropdownItemText: {
    fontSize: 17,
    color: "#333",
  },
});
