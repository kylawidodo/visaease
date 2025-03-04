import { useEffect } from "react";
import { Stack, Tabs } from "expo-router";
import { NavigationContainer } from "@react-navigation/native";
import { db } from "../services/firebaseConfig";
import { collection, getDocs } from "firebase/firestore";
import { testLogin } from "../services/authService";

export default function Layout() {
  useEffect(() => {
    testLogin(); // Runs when app starts
  }, []);

  return (
    <NavigationContainer>
      {" "}
      {/* Wrap everything */}
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#25292E",
          },
          headerTintColor: "#fff",
          headerTitleAlign: "center",
          headerShadowVisible: false,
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
    </NavigationContainer>
  );
}
