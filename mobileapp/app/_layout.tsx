import { Stack } from "expo-router";

export default function Layout() {
  return (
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
      <Stack.Screen name="documents" options={{ title: "My Documents" }} />
      <Stack.Screen name="document-viewer" options={{ headerTitle: "View Document" }} /> {/* added for doc view in profile */}
      <Stack.Screen name="visa-applications" options={{ title: "Past Visa Applications" }} />
      <Stack.Screen name="visa-selection" options={{ title: "Choose Your Visa Type" }} />


      {/* Handle not found route */}
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}