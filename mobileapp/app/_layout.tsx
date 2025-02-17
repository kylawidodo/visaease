// import { Stack } from "expo-router";

// export default function RootLayout() {
//   return (
//     <Stack>
//       <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
//       <Stack.Screen name="+not-found" />
//     </Stack>
//   );
// }

import { Stack } from "expo-router";

// Root layout setup with stack and tabs integration
export default function RootLayout() {
  return (
    <Stack>
      {/* Define the welcome page (index.tsx) and onboarding screen */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />

      {/* Define the tabs section, accessible only after onboarding */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      
      {/* Handle not found route */}
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

