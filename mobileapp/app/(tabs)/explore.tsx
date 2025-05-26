// app/(tabs)/explore.tsx
import React, { useState, useEffect } from "react";
import { 
  Text, View, StyleSheet, FlatList, TextInput, 
  TouchableOpacity, ScrollView 
} from "react-native";
import CountryCard from "@/components/CountryCard";
import destinationCountries from "@/data/countries";
import { Country, CountryDisplay, VisaType } from "@/types/Country";
import { useUser } from "../../context/UserContext";
import { AntDesign } from "@expo/vector-icons";
import { useAppTheme } from "../hooks/useAppTheme";

const visaTypes: VisaType[] = ["Visa-Free", "Visa on Arrival", "eVisa", "Visa Required"];
const allVisaTypes = ["All", ...visaTypes];

export default function ExploreScreen() {
  const { colors } = useAppTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("All");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { passportCountry, isLoadingPassportCountry } = useUser();
  const [filteredCountries, setFilteredCountries] = useState<CountryDisplay[]>([]);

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

  if (isLoadingPassportCountry) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.loadingText, { color: colors.text }]}>Loading passport information...</Text>
      </View>
    );
  }

  if (!passportCountry) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.loadingText, { color: colors.text }]}>Please set your passport country in the profile page.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Search Bar */}
      <TextInput
        style={[styles.searchBar, { 
          backgroundColor: colors.card,
          color: '#000000',
          borderColor: colors.border
        }]}
        placeholder="Search country..."
        placeholderTextColor={colors.placeholder}
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      {/* Custom Dropdown for Filter */}
      <TouchableOpacity 
        style={[styles.dropdownButton, { 
          backgroundColor: colors.card,
          borderColor: colors.border
        }]} 
        onPress={toggleDropdown}
      >
        <View style={styles.dropdownButtonContent}>
          <Text style={[styles.dropdownButtonText, { color: '#000000' }]}>
            {selectedFilter}
          </Text>
          <AntDesign
            name={isDropdownOpen ? "up" : "down"}
            size={16}
            color={colors.text}
          />
        </View>
      </TouchableOpacity>

      {isDropdownOpen && (
        <View style={[styles.dropdownList, { 
          backgroundColor: colors.card,
          borderColor: colors.border
        }]}>
          <ScrollView style={styles.scrollView}>
            {allVisaTypes.map((type, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.dropdownItem, { borderBottomColor: colors.border }]}
                onPress={() => selectFilter(type)}
              >
                <Text style={[styles.dropdownItemText, { color: '#000000' }]}>{type}</Text>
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
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
  },
  searchBar: {
    padding: 10,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 5, 
    borderWidth: 1,
  },
  dropdownButton: {
    width: "100%",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 10,
  },
  dropdownButtonText: {
    fontSize: 16,
    textAlign: "center",
  },
  dropdownButtonContent: {
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center",
  },
  dropdownList: {
    position: "absolute",
    top: 105,
    transform: [{ translateX: 20 }],
    width: "100%",
    borderRadius: 8,
    borderWidth: 1,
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
    alignItems: "center",
  },
  dropdownItemText: {
    fontSize: 17,
  },
});
