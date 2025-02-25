export type VisaType = "Visa-Free" | "Visa on Arrival" | "eVisa" | "Visa Required";

export type Country = {
  id: string;
  name: string;
  isoCode: string;
  visaType: VisaType;
  stayDuration?: number;  // Optional for visa-free or visa-on-arrival
};