export type VisaType = "Visa-Free" | "Visa on Arrival" | "eVisa" | "Visa Required";

export interface VisaRequirement {
  visaType: VisaType;
  stayDuration?: number;
}

export interface Country {
  id: string;
  name: string;
  isoCode: string;
  visaRequirements: { [passportCountry: string]: VisaRequirement };
}

// Helper type for displaying country information in the UI
export interface CountryDisplay {
  id: string;
  name: string;
  isoCode: string;
  visaType: VisaType;
  stayDuration?: number;
}