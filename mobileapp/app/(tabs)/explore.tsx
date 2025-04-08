// app/(tabs)/explore.tsx
import React, { useState, useEffect } from "react";
import { 
  Text, View, StyleSheet, FlatList, TextInput, 
  TouchableOpacity, ScrollView 
} from "react-native";
import CountryCard from "@/components/CountryCard";
import destinationCountries from "@/data/countries";
import { Country, CountryDisplay, VisaType } from "@/types/Country";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/services/firebaseConfig";
import { getCurrentUser } from "@/services/authService";

const visaTypes: VisaType[] = ["Visa-Free", "Visa on Arrival", "eVisa", "Visa Required"];
const allVisaTypes = ["All", ...visaTypes];

export default function ExploreScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("All");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [passportCountry, setPassportCountry] = useState<string>("");
  const [filteredCountries, setFilteredCountries] = useState<CountryDisplay[]>([]);

  useEffect(() => {
    const fetchUserPassportCountry = async () => {
      const currentUser = getCurrentUser();
      if (!currentUser) return;

      try {
        const userDocRef = doc(db, "users", currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setPassportCountry(userData.passportCountry);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserPassportCountry();
  }, []);

  useEffect(() => {
    if (!passportCountry) return;

    // Filter and transform countries based on passport country and search query
    const filtered = destinationCountries
      .filter((country) => {
        const matchesSearch = country.name.toLowerCase().includes(searchQuery.toLowerCase());
        const hasVisaRequirement = country.visaRequirements[passportCountry];
        return matchesSearch && hasVisaRequirement;
      })
      .map((country) => {
        const requirement = country.visaRequirements[passportCountry];
        return {
          id: country.id,
          name: country.name,
          isoCode: country.isoCode,
          visaType: requirement.visaType as VisaType,
          stayDuration: requirement.stayDuration
        };
      })
      .filter((country) => {
        return selectedFilter === "All" || country.visaType === selectedFilter;
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    setFilteredCountries(filtered);
  }, [searchQuery, selectedFilter, passportCountry]);

  // Toggle dropdown visibility
  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  // Handle dropdown selection
  const selectFilter = (filter: string) => {
    setSelectedFilter(filter);
    setIsDropdownOpen(false);
  };

  if (!passportCountry) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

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
            {allVisaTypes.map((type, index) => (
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
          <CountryCard country={item} />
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
  loadingText: {
    color: "#fff",
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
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
    top: 105,
    transform: [{ translateX: 20 }],
    width: "100%",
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
