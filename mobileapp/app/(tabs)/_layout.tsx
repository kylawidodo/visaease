import { View } from "react-native";
import { Tabs } from "expo-router";
import { UserProvider } from "../../context/UserContext";
import { useAppTheme } from "../hooks/useAppTheme";
import PassportChip from "@/components/PassportChip";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

function TabLayoutContent() {
  const { colors } = useAppTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerShadowVisible: false,
        headerTintColor: colors.text,
        headerTitleAlign: "left",
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          height: 86,
          paddingTop: 14,
          paddingBottom: 18,
        },
        tabBarInactiveTintColor: colors.disabled,
      }}
    >
      <Tabs.Screen
        name="explore"
        options={{
          title: "Explore",
          headerRight: () => (
            <View style={{ marginRight: 12 }}>
              <PassportChip />
            </View>
          ),
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons name="explore" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="applications"
        options={{
          title: "Applications",
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons name="assignment" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={
                focused ? "information-circle" : "information-circle-outline"
              }
              color={color}
              size={24}
            />
          ),
        }}
      />
    </Tabs>
  );
}

export default function TabLayout() {
  return (
    <UserProvider>
      <TabLayoutContent />
    </UserProvider>
  );
}
