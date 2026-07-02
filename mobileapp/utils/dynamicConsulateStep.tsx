import React from "react";
import { Text, View, Linking } from "react-native";
import { StepCardProps } from "@/types/StepCardProps";
import { useAppTheme } from "@/app/hooks/useAppTheme";

// Themed subtitle for the injected "nearest consulate" step. Uses the app theme
// so body copy and links render correctly in both light and dark mode.
function ConsulateSubtitle({
  userCity,
  consulateType,
  consulate,
  withAppointmentLink,
}: {
  userCity?: string | null;
  consulateType: string;
  consulate: any;
  withAppointmentLink: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <View>
      <Text style={{ color: colors.text }}>
        Based on your location in {userCity}, we recommend visiting the{" "}
        {consulateType} in {consulate.city}:{"\n"}
      </Text>
      <Text style={{ color: colors.textBrand, fontWeight: "bold" }}>
        {consulate.address}
      </Text>
      <Text style={{ color: colors.text, fontWeight: "bold", marginTop: 8 }}>
        {"\n"}Open Hours:
      </Text>
      <Text style={{ color: colors.text }}>{consulate.openHours}</Text>
      {withAppointmentLink &&
        consulate.appointmentLink &&
        typeof consulate.appointmentLink === "string" && (
          <Text
            accessibilityRole="link"
            style={{
              color: colors.primary,
              textDecorationLine: "underline",
              marginTop: 8,
            }}
            onPress={() => Linking.openURL(consulate.appointmentLink!)}
          >
            {"\n"}Make an appointment
          </Text>
        )}
      <Text style={{ color: colors.text }}>
        {"\n"}Please bring all your original documents and photocopies for
        verification.
      </Text>
    </View>
  );
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  function toRad(x: number) { return x * Math.PI / 180; }
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export function injectDynamicConsulateStep(
  steps: StepCardProps[],
  userLocation: { city?: string | null; country?: string | null; latitude?: number; longitude?: number },
  consulates: any[],
  stepTitle: string,
  withAppointmentLink: boolean = false
): StepCardProps[] {
  if (!userLocation) return steps;
  const normalize = (str: string) => str.trim().toLowerCase();
  const getNearestConsulateGeneric = (
    userLocation: { city?: string | null; country?: string | null; latitude?: number; longitude?: number },
    consulates: any[]
  ) => {
    // Prefer geographic distance if possible
    if (userLocation.latitude && userLocation.longitude && consulates[0].lat && consulates[0].lng) {
      let minDist = Infinity;
      let nearest = consulates[0];
      for (const consulate of consulates) {
        if (consulate.lat && consulate.lng) {
          const dist = haversine(
            userLocation.latitude, userLocation.longitude,
            consulate.lat, consulate.lng
          );
          if (dist < minDist) {
            minDist = dist;
            nearest = consulate;
          }
        }
      }
      return nearest;
    }
    // Otherwise, fallback to city name matching
    if (!userLocation?.city || !userLocation?.country) return null;
    const userCity = normalize(userLocation.city);
    let nearestConsulate = consulates.find(
      consulate => normalize(consulate.city) === userCity
    );
    if (!nearestConsulate) {
      nearestConsulate = consulates.find(
        consulate =>
          normalize(consulate.city).includes(userCity) ||
          userCity.includes(normalize(consulate.city))
      );
    }
    return nearestConsulate || consulates[0];
  };

  const nearestConsulate = getNearestConsulateGeneric(userLocation, consulates);
  if (!nearestConsulate) return steps;

  return steps.map(step => {
    if (step.title === stepTitle) {
      return {
        ...step,
        subtitle: undefined,
        subtitleComponent: (
          <ConsulateSubtitle
            userCity={userLocation.city}
            consulateType={stepTitle.replace("Visit ", "")}
            consulate={nearestConsulate}
            withAppointmentLink={withAppointmentLink}
          />
        )
      };
    }
    return step;
  });
} 