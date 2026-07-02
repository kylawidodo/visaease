import { VisaType } from "@/types/Country";

/** Canonical ordered list of visa types. */
export const VISA_TYPES: VisaType[] = [
  "Visa-Free",
  "Visa on Arrival",
  "eVisa",
  "Visa Required",
];

/** Filter options used by list/search UIs ("All" plus every visa type). */
export const VISA_FILTERS = ["All", ...VISA_TYPES] as const;

/** Single source of truth for visa-type coloring (hex matches the current app). */
export const VISA_COLORS: Record<VisaType, string> = {
  "Visa-Free": "#00a86b",
  "Visa on Arrival": "#ffd700",
  "eVisa": "#1e90ff",
  "Visa Required": "#ff4c4c",
};

/**
 * User-facing display labels for each visa type. The canonical types and colors
 * above remain the single source of truth (used for data + logic); only these
 * labels are shown in the UI.
 */
export const VISA_LABELS: Record<VisaType, string> = {
  "Visa-Free": "Easy Trips",
  "Visa on Arrival": "On Arrival",
  "eVisa": "eVisa",
  "Visa Required": "Required",
};

/** Resolve the user-facing label for a visa type. */
export function getVisaLabel(type?: VisaType): string {
  return type ? VISA_LABELS[type] : "Unknown";
}

/** Neutral grey used when a destination has no known visa requirement. */
export const VISA_UNKNOWN_COLOR = "#9CA3AF";

/** Short human-readable description for each visa type. */
export const VISA_DESCRIPTIONS: Record<VisaType, string> = {
  "Visa-Free": "Enter without applying for a visa in advance.",
  "Visa on Arrival": "Obtain your visa at the border on arrival.",
  "eVisa": "Apply online and receive an electronic visa before travel.",
  "Visa Required": "Apply for a visa at an embassy or consulate before travel.",
};

/** Resolve the display color for a visa type, falling back to grey when unknown. */
export function getVisaColor(type?: VisaType): string {
  return type ? VISA_COLORS[type] : VISA_UNKNOWN_COLOR;
}
