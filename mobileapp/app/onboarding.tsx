import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router'; // Use router for navigation
import CountryFlag from 'react-native-country-flag';

interface Country {
  name: string;
  code: string;
}

const countries: Country[] = [
  { name: 'Australia', code: 'AU' },
  { name: 'Brazil', code: 'BR' },
  { name: 'Canada', code: 'CA' },
  { name: 'Egypt', code: 'EG' },
  { name: 'France', code: 'FR' },
  { name: 'Indonesia', code: 'ID' },
  { name: 'Netherlands', code: 'NL' },
  { name: 'Panama', code: 'PA' },
  { name: 'South Korea', code: 'KR' }, 
  { name: 'Sweden', code: 'SE' },
  { name: 'United Kingdom', code: 'GB' }, 
  { name: 'United States', code: 'US' },
];

export default function OnboardingPage() {
  const [isPassportDropdownOpen, setIsPassportDropdownOpen] = useState(false);
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const [selectedPassport, setSelectedPassport] = useState<string>('');
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  
  const router = useRouter(); // Get the router for navigation

  const togglePassportDropdown = () => {
    setIsPassportDropdownOpen(!isPassportDropdownOpen);
    setIsLocationDropdownOpen(false);
  };

  const toggleLocationDropdown = () => {
    setIsLocationDropdownOpen(!isLocationDropdownOpen);
    setIsPassportDropdownOpen(false);
  };

  const selectPassport = (country: string) => {
    setSelectedPassport(country);
    setIsPassportDropdownOpen(false);
  };

  const selectLocation = (country: string) => {
    setSelectedLocation(country);
    setIsLocationDropdownOpen(false);
  };

  // Check if both selections are made to enable the button
  const isButtonDisabled = !selectedPassport || !selectedLocation;

  // Handle the button click and navigate to the tabs page if both selections are made
  const handleContinue = () => {
    if (!isButtonDisabled) {
      router.push("/(tabs)/explore"); // Navigate to the explore page
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.main}>
        <Text style={styles.questionText}>What Country{'\n'}are You From?</Text>
        
        <TouchableOpacity 
          style={styles.dropdownButton}
          onPress={togglePassportDropdown}
        >
          <Text style={styles.dropdownButtonText}>
            {selectedPassport || 'Select Country'}
          </Text>
        </TouchableOpacity>

        {isPassportDropdownOpen && (
          <View style={[styles.dropdownList, { top: 136 }]}>
            <ScrollView style={styles.scrollView}>
              {countries.map((country, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.dropdownItem}
                  onPress={() => selectPassport(country.name)}
                >
                  <Text style={styles.dropdownItemText}>
                    <CountryFlag isoCode={country.code} size={13} />
                    {country.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <Text style={[styles.questionText, styles.marginTop]}>
          Where are{'\n'}you Located?
        </Text>

        <TouchableOpacity 
          style={styles.dropdownButton}
          onPress={toggleLocationDropdown}
        >
          <Text style={styles.dropdownButtonText}>
            {selectedLocation || 'Select Country'}
          </Text>
        </TouchableOpacity>

        {isLocationDropdownOpen && (
          <View style={[styles.dropdownList, { top: 325 }]}>
            <ScrollView style={styles.scrollView}>
              {countries.map((country, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.dropdownItem}
                  onPress={() => selectLocation(country.name)}
                >
                  <Text style={styles.dropdownItemText}>
                  <CountryFlag isoCode={country.code} size={13} />
                    {country.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* TouchableOpacity for the continue button */}
        <TouchableOpacity 
          style={[styles.button, isButtonDisabled && styles.disabledButton]} 
          onPress={handleContinue} // Handle navigation when button is clicked
          disabled={isButtonDisabled} // Disable the button if no selections
        >
          <Text style={styles.buttonText}>Start Exploring</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 24,
  },
  main: {
    flex: 1,
    alignItems: 'center',
    marginTop: 60,
  },
  questionText: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  marginTop: {
    marginTop: 40,
  },
  dropdownButton: {
    backgroundColor: '#F0F0F0',
    width: '100%',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 10,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: '#333',
  },
  dropdownList: {
    position: 'absolute',
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    maxHeight: 200,
    zIndex: 1000,
  },
  scrollView: {
    maxHeight: 200, // Limit the height of the dropdown list to ensure scrolling
  },
  dropdownItem: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  dropdownItemText: {
    fontSize: 17,
    color: '#333',
    flexDirection: 'row', 
    alignItems: 'center'
  },
  button: {
    backgroundColor: "#C0C0C0",
    paddingVertical: 15,
    paddingHorizontal: 50,
    borderRadius: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    alignItems: 'center', 
    justifyContent: 'center',
    textDecorationLine: 'none', 
  },
  buttonText: {
    fontSize: 16,
    color: "#000000",
    fontWeight: "bold",
    textAlign: "center",
  },
  disabledButton: {
    backgroundColor: "#E0E0E0", 
  },
});
