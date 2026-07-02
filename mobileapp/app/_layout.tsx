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

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: currentTheme.background }}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: currentTheme.navigationBar },
          headerTintColor: currentTheme.text,
          headerTitleAlign: "left",
          headerShadowVisible: false,
          headerBackTitle: "Back",
          headerBackButtonMenuEnabled: false,
          contentStyle: { backgroundColor: currentTheme.background },
        }}
        initialRouteName="InitialLoadingScreen"
      >
        <Stack.Screen name="InitialLoadingScreen" options={{ headerShown: false, animation: 'none' }} />
        <Stack.Screen name="index" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="documents" options={{ title: "My Documents" }} />
        <Stack.Screen name="location" options={{ title: "Location" }} />
        <Stack.Screen
          name="document-viewer"
          options={{ headerTitle: "Document Preview" }}
        />
        <Stack.Screen
          name="visa-selection"
          options={{
            headerTitle: "",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="checklist"
          options={{
            title: "Checklist",
            headerStyle: { backgroundColor: currentTheme.background },
          }}
        />
        <Stack.Screen
          name="checklist-preview"
          options={{ title: "Checklist Preview" }}
        />
        <Stack.Screen
          name="settings"
          options={{ title: "Settings" }}
        />
        <Stack.Screen
          name="legal/help-center/index"
          options={{
            headerTitle: "",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="legal/privacy-policy/index"
          options={{
            headerTitle: "",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="legal/terms-of-service/index"
          options={{
            headerTitle: "",
            headerBackTitle: "Back",
          }}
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
