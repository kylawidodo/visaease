import { useEffect, useState } from "react";
import { Stack, Tabs, router } from "expo-router";
import { NavigationContainer } from "@react-navigation/native";
import { db } from "../services/firebaseConfig";
import { collection, getDocs } from "firebase/firestore";
import { auth } from "../services/firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";
import { testLogin, isUserOnboarded } from "../services/authService";
import { View, ActivityIndicator } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function Layout() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    console.log("🚀 Checking auth and onboarding status...");

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log("🔄 Auth state changed:", user ? user.uid : "No user");

      if (!user) {
        console.log("❌ No user detected, logging in...");
        await testLogin();
        return;
      }

      console.log("✅ User logged in, checking onboarding...");
      const onboarded = await isUserOnboarded();

      if (onboarded) {
        console.log("✅ User onboarded, navigating to home...");
        router.replace("/(tabs)/applications");
      } else {
        console.log("🚦 User not onboarded, staying on index...");
      }

      setIsCheckingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* ✅ Wrap everything */}
      <NavigationContainer>
        {isCheckingAuth ? (
          <Stack screenOptions={{ headerShown: false, gestureEnabled: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="onboarding" />
          </Stack>
        ) : (
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: "#25292E" },
              headerTintColor: "#fff",
              headerTitleAlign: "center",
              headerShadowVisible: false,
              //gestureEnabled: false,
              headerBackTitle: "Back",
              headerBackButtonMenuEnabled: false,
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="onboarding" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="documents"
              options={{ title: "My Documents" }}
            />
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
            <Stack.Screen name="+not-found" />
          </Stack>
        )}
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
