// mobileapp/app/signIn.tsx
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "../services/firebaseConfig";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { isUserOnboarded } from "../services/authService";

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const router = useRouter();

  const handleAuthAction = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }

      // ✅ Save login state persistently
      await AsyncStorage.setItem("isLoggedIn", "true");

      // Check if user is onboarded
      const onboarded = await isUserOnboarded();
      if (!onboarded) {
        router.replace("/onboarding");
      } else {
        router.replace("/(tabs)/applications");
      }
    } catch (err: any) {
      Alert.alert("Authentication Error", err.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.welcomeTitle}>WELCOME TO{"\n"}VISAEASE</Text>
      <Text style={styles.welcomeSubtitle}>
        We are here to help you simplify your visa application process
      </Text>

      <Text style={styles.header}>
        {isSignUp ? "Create Account" : "Login"}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#ccc"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#ccc"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={handleAuthAction}>
        <Text style={styles.buttonText}>
          {isSignUp ? "Sign Up" : "Login"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)}>
        <Text style={styles.linkText}>
          {isSignUp
            ? "Already have an account? Log In"
            : "Need an account? Sign Up"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: "#000000",
    textAlign: "center",
    marginBottom: 40,
  },
  header: {
    fontSize: 24,
    marginBottom: 25,
  },
  input: {
    width: "90%",
    backgroundColor: "#F0F0F0",
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
  },
  button: {
    backgroundColor: "#C0C0C0",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 5,
    marginTop: 10,
  },
  buttonText: {
    color: "#000",
    fontWeight: "bold",
  },
  linkText: {
    color: "blue",
    marginTop: 15,
  },
});
