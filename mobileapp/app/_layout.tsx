// mobileapp/app/_layout.tsx
"use client";
import { useEffect, useState } from "react";
import { Stack, router } from "expo-router";
import { NavigationContainer } from "@react-navigation/native";
import { db } from "../services/firebaseConfig";
import { collection, getDocs } from "firebase/firestore";
import { auth } from "../services/firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";
import { testLogin, isUserOnboarded } from "../services/authService";
import { View, ActivityIndicator, LogBox } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { UserProvider } from "../context/UserContext";
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { lightTheme, darkTheme } from './theme/theme';

// Suppress specific warnings
LogBox.ignoreLogs([
  "Text strings must be rendered within a <Text> component",
]);

function RootLayoutNav() {
  const { isDarkMode } = useTheme();
  const currentTheme = isDarkMode ? darkTheme : lightTheme;
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    console.log("🚀 Checking auth & onboarding status...");

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        // No user logged in => stay on index (which is now the sign in page)
        console.log("❌ No user, staying on index");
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
        }
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: currentTheme.background }}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: currentTheme.navigationBar },
          headerTintColor: currentTheme.text,
          headerTitleAlign: "center",
          headerShadowVisible: false,
          headerBackTitle: "Back",
          headerBackButtonMenuEnabled: false,
          contentStyle: { backgroundColor: currentTheme.background },
        }}
        initialRouteName="index"
      >
        <Stack.Screen name="index" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="documents" options={{ title: "My Documents" }} />
        <Stack.Screen name="location" options={{ title: "Location" }} />
        <Stack.Screen
          name="document-viewer"
          options={{ headerTitle: "View Document" }}
        />
        <Stack.Screen
          name="visa-selection"
          options={{ title: "Choose Your Visa Type" }}
        />
        <Stack.Screen name="checklist" options={{ title: "Checklist" }} />
        <Stack.Screen
          name="checklist-preview"
          options={{ title: "Checklist Preview" }}
        />
        <Stack.Screen
          name="settings"
          options={{ title: "Settings" }}
        />
        <Stack.Screen name="+not-found" />
      </Stack>
    </GestureHandlerRootView>
  );
}

export default function Layout() {
  return (
    <ThemeProvider>
      <RootLayoutNav />
    </ThemeProvider>
  );
}
