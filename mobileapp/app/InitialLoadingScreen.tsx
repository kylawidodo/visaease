"use client";
import { useEffect } from "react";
import { router } from "expo-router";
import { View, ActivityIndicator, Image, StyleSheet } from "react-native";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../services/firebaseConfig";
import { isUserOnboarded } from "../services/authService";
import { useAppTheme } from "./hooks/useAppTheme";

export default function InitialLoadingScreen() {
  const { colors } = useAppTheme();

  useEffect(() => {
    console.log("🚀 Initial check: Auth & onboarding status...");

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        // No user logged in => navigate to login/signup page
        console.log("❌ No user, navigating to index");
        router.replace("/");
      } else {
        // User is logged in, check if onboarded
        console.log("✅ User logged in:", user.uid);
        try {
          const onboarded = await isUserOnboarded();
          if (!onboarded) {
            console.log("🚦 Not onboarded => going to /onboarding");
            router.replace("/onboarding");
          } else {
            console.log("✅ Already onboarded => / (tabs)/applications");
            router.replace("/(tabs)/applications");
          }
        } catch (err) {
          console.error("Error checking onboarded status:", err);
          // Optionally navigate to an error screen or login page on error
          router.replace("/");
        }
      }
    });

    return () => unsubscribe(); // Cleanup the listener
  }, []);

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/splash-icon.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <ActivityIndicator size="large" color={colors.primary} style={styles.activityIndicator} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // Background color will be applied from theme in the component
  },
  logo: {
    width: 250,
    height: 150,
    marginBottom: 20,
  },
  activityIndicator: {
    marginTop: 20,
  },
}); 