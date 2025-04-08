// mobileapp/app/_layout.tsx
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
    console.log("🚀 Checking auth & onboarding status...");

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        // No user logged in => go to signIn.tsx
        console.log("❌ No user, redirecting to /signIn");
        router.replace("/signIn");
        setIsCheckingAuth(false);
      } else {
        // User is logged in, check if onboarded
        console.log("✅ User logged in:", user.uid);
        try {
          const onboarded = await isUserOnboarded();
          // If user doc has passportCountry & currentLocation, etc.
          if (!onboarded) {
            console.log("🚦 Not onboarded => going to /onboarding");
            router.replace("/onboarding");
          } else {
            console.log("✅ Already onboarded => / (tabs)/applications or wherever");
            router.replace("/(tabs)/applications");
          }
        } catch (err) {
          console.error("Error checking onboarded status:", err);
        } finally {
          setIsCheckingAuth(false);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* ✅ Wrap everything */}
      <NavigationContainer>
        {isCheckingAuth ? (
          <Stack screenOptions={{ headerShown: false, gestureEnabled: false }}>
            <Stack.Screen name="signIn" />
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
            <Stack.Screen name="signIn" options={{ headerShown: false }} />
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
