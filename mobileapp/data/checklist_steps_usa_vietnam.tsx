import { StepCardProps } from "@/types/StepCardProps";

export const checklist_steps_usa_vietnam: StepCardProps[] = [
  {
    title: "Upload Passport Photo",
    subtitle: "Upload a recent passport-style photo (4x6 cm, white background).",
    completed: false,
    upload: "passportPhoto",
    visible: true,
  },
  {
    title: "Upload Passport Copy",
    subtitle: "Upload a clear copy of your passport's data page.",
    completed: false,
    upload: "passportCopy",
    visible: true,
  },
  {
    title: "Upload Proof of Residence",
    subtitle: "Upload a driver's license, utility bill, or bank statement proving your current residence.",
    completed: false,
    upload: "residenceProof",
    visible: true,
  },
  {
    title: "Upload Travel Itinerary",
    subtitle: "Upload your flight reservations and complete travel itinerary.",
    completed: false,
    upload: "travelItinerary",
    visible: true,
  },
  {
    title: "Upload Hotel Reservations",
    subtitle: "Upload confirmed hotel bookings for your stay in Vietnam.",
    completed: false,
    upload: "hotelReservations",
    visible: true,
  },
  {
    title: "Upload Financial Proof",
    subtitle: "Upload recent bank statements (last 3 months) showing sufficient funds for your stay.",
    completed: false,
    upload: "financialProof",
    visible: true,
  },
  {
    title: "E-Visa Application",
    subtitle: "Complete the online application form on the official Vietnam Immigration website.",
    visitLink: "https://evisa.xuatnhapcanh.gov.vn",
    completed: false,
    visible: true,
  },
  {
    title: "Pay E-Visa Fee",
    subtitle: "Pay the processing fee using a valid credit/debit card.",
    completed: false,
    visible: true,
  },
  {
    title: "Download E-Visa",
    subtitle: "Download and print your e-visa once approved (usually within 3-5 business days).",
    completed: false,
    visible: true,
  },

]; 
