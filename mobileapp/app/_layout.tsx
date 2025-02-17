import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: "#25292e", 
        },
        headerTintColor: "#fff", 
        headerTitleAlign: "center", 
        headerShadowVisible: false, 
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="documents" options={{ title: "My Documents" }} />
      <Stack.Screen name="visa-applications" options={{ title: "Past Visa Applications" }} />
    </Stack>
  );
}
