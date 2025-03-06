import { useEffect, useState } from "react";
import { Stack, Tabs, router } from "expo-router";
import { NavigationContainer } from "@react-navigation/native";
import { db } from "../services/firebaseConfig";
import { collection, getDocs } from "firebase/firestore";
import { auth } from "../services/firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";
import { testLogin, isUserOnboarded } from "../services/authService";
import { View, ActivityIndicator } from "react-native";

export default function Layout() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    console.log("🚀 Checking auth and onboarding status...");

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log("🔄 Auth state changed:", user ? user.uid : "No user");

      if (!user) {
        console.log("❌ No user detected, logging in...");
        await testLogin();
        return; // Stop execution here until login is complete
      }

      console.log("✅ User logged in, checking onboarding...");
      const onboarded = await isUserOnboarded();

      if (onboarded) {
        console.log("✅ User onboarded, navigating to home...");
        router.replace("/(tabs)/applications");
        console.log("🚦 Redirected to home");
      } else {
        console.log("🚦 User not onboarded, staying on index...");
        //router.replace("/onboarding"); // Ensure user lands on the right page
      }

      setIsCheckingAuth(false); // Stop showing loading screen after navigation
      console.log(
        "🛑 Finished checking auth and onboarding status: ",
        isCheckingAuth
      );
    });

    return () => unsubscribe(); // Cleanup listener on unmount
  }, []);

  // 🔄 Show a loading screen while checking auth
  // if (isCheckingAuth) {
  //   return (
  //     <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
  //       <ActivityIndicator size="large" color="#0000ff" />
  //     </View>
  //   );
  // }

  // export default function Layout() {
  //   useEffect(() => {
  //     testLogin(); // Runs when app starts
  //   }, []);

  return (
    <NavigationContainer>
      {/* Wrap everything */}
      {isCheckingAuth ? (
        <Stack
          screenOptions={{
            headerShown: false,
            gestureEnabled: false,
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
        </Stack>
      ) : (
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: "#25292E",
            },
            headerTintColor: "#fff",
            headerTitleAlign: "center",
            headerShadowVisible: false,
            gestureEnabled: false,
            headerBackTitle: "Back",
          }}
        >
          {/* Define the welcome page (index.tsx) and onboarding screen */}
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />

          {/* Define the tabs section, accessible only after onboarding */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

          {/* Move documents inside tabs to associate it with profile */}
          <Stack.Screen
            name="documents"
            options={{ headerTitle: "My Documents" }}
          />
          <Stack.Screen
            name="document-viewer"
            options={{ headerTitle: "View Document" }}
          />
          <Stack.Screen
            name="visa-selection"
            options={{ title: "Choose Your Visa Type" }}
          />
          <Stack.Screen
            name="checklist-preview"
            options={{ title: "Checklist Preview" }}
          />

          {/* Handle not found route */}
          <Stack.Screen name="+not-found" />
        </Stack>
      )}
    </NavigationContainer>
  );
}
