export const documentNameMap: Record<string, string> = {
  passport: "Passport",
  birthCertificate: "Birth Certificate",
  oldPassport: "Old Passport",
  residenceProof: "Proof of Residence",
  driversLicense: "Driver’s License / ID",
  i20: "I-20",
  i94: "I-94",
};

// Fallback humanizer: turns storage keys like "passportPhoto" / "travel_itinerary"
// into readable "Passport Photo" / "Travel Itinerary". Used only when a key is not
// already in documentNameMap so no UI surfaces raw camelCase. Single shared source.
export const humanizeDocName = (key: string): string =>
  key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2") // split camelCase
    .replace(/[_-]+/g, " ") // snake_case / kebab-case
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

// Convenience: map a key through documentNameMap, falling back to humanizeDocName.
export const displayDocName = (key: string): string =>
  documentNameMap[key] || humanizeDocName(key);
