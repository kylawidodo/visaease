// mobileapp/app/index.tsx
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { Link } from 'expo-router';

export default function Page() {
  return (
    <View style={styles.container}>
      <View style={styles.main}>
        <Text style={styles.title}>WELCOME TO{"\n"}VISAEASE</Text>
        <Text style={styles.subtitle}>
          We are here to help you simplify your visa application process
        </Text>
        
        {/* Link as a Button */}
        <Link href="/onboarding" style={styles.button}>
          <Text style={styles.buttonText}>Begin Process</Text>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    padding: 24,
  },
  main: {
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 16,
    color: "#000000",
    textAlign: "center",
    marginBottom: 40,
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
    alignItems: 'center', // Ensure the text is centered inside the button
  },
  buttonText: {
    fontSize: 16,
    color: "#000000",
    fontWeight: "bold",
    textAlign: "center",
  },
});

