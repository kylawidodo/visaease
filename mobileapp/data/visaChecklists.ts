import { StepCardProps } from "@/types/StepCardProps";
import { checklist_steps_indo_neth } from "@/data/checklist_steps_indo_short_stay"; // Import Indonesia-Netherlands checklist
import { checklist_steps_indo_china } from "../data/checklist_steps_china_tourist"; //  Import China checklist
import { checklist_steps_usa_vietnam } from "../data/checklist_steps_usa_vietnam";
import { checklist_steps_china_business } from "../data/checklist_steps_china_business"; // Import China business checklist

export type VisaChecklist = {
  [country: string]: {
    [visaType: string]: StepCardProps[];
  };
};

// Visa checklists organized by country
export const visaChecklists: VisaChecklist = {
  Netherlands: {
    "Short-stay Schengen Visa": [
      {
        title: "Download Schengen Visa Form",
        subtitle: "Download and fill out the application form.",
        downloadLink: "https://consular.mfaservices.nl/?lang=en",
        completed: false,
      },
      {
        title: "Book Appointment",
        subtitle: "Schedule an appointment at the consulate.",
        completed: false,
      },
      {
        title: "Prepare Documents",
        subtitle: "Gather all necessary documents such as passport, photos, and bank statements.",
        completed: false,
      },
      {
        title: "Submit Application",
        subtitle: "Visit the consulate and submit your application.",
        completed: false,
      },
      ...checklist_steps_indo_neth, // ✅ Merge in the additional Indonesia-Netherlands checklist steps
    ],
    "Airport Transit Visa": [
      {
        title: "Check Eligibility",
        subtitle: "Ensure you need an airport transit visa.",
        completed: false,
      },
      {
        title: "Download Visa Form",
        subtitle: "Fill out the required transit visa form.",
        downloadLink: "https://consular.mfaservices.nl/?lang=en",
        completed: false,
      },
      {
        title: "Prepare Documents",
        subtitle: "Gather passport, flight tickets, and visa for final destination.",
        completed: false,
      },
      {
        title: "Submit Application",
        subtitle: "Visit the Dutch consulate or embassy to submit the application.",
        completed: false,
      },
    ],
  },

  China: {
    "L: Tourist Visa": [
      {
        title: "Download & Fill COVA Visa Form",
        subtitle: "Fill out the COVA form online and print it.",
        visitLink: "https://cova.mfa.gov.cn",
        completed: false,
      },
      {
        title: "Book Visa Appointment",
        subtitle: "Schedule an appointment at the visa office.",
        completed: false,
      },
      {
        title: "Prepare Passport & Photocopies",
        subtitle: "Ensure your passport has at least 6 months validity with 2 blank pages.",
        completed: false,
      },
      {
        title: "Upload Required Documents",
        subtitle: "Prepare and upload necessary visa documents such as proof of residence, previous Chinese visa (if applicable), and name change documents.",
        completed: false,
      },
      {
        title: "Submit Physical Application",
        subtitle: "Bring all required documents to the visa office in person.",
        completed: false,
      },
      {
        title: "Payment",
        subtitle: "Pay the visa fee during document submission at the visa office.",
        completed: false,
      },
      ...checklist_steps_indo_china,
    ],
    
    "M: Business Visa": checklist_steps_china_business,

    "F: Exchange/Visit Visa": [
      {
        title: "Fill COVA Visa Form",
        subtitle: "Complete the online COVA application and print it.",
        visitLink: "https://cova.mfa.gov.cn",
        completed: false,
      },
      {
        title: "Obtain Invitation Letter",
        subtitle: "From a relevant Chinese organization or individual for your visit.",
        completed: false,
      },
      {
        title: "Prepare Required Documents",
        subtitle: "Include passport, photo, proof of residence, and invitation letter.",
        completed: false,
      },
      {
        title: "Book Appointment",
        subtitle: "Schedule a time slot at your nearest Chinese visa office.",
        completed: false,
      },
      {
        title: "Submit Application",
        subtitle: "Submit your printed form and documents in person.",
        completed: false,
      },
      {
        title: "Pay Fees",
        subtitle: "Pay during your in-person appointment.",
        completed: false,
      },
    ],
    "Z: Work Visa": [
      {
        title: "COVA Form & Print",
        subtitle: "Fill and print the COVA form.",
        completed: false,
      },
      {
        title: "Obtain Work Permit Notice",
        subtitle: "Secure your official work permit notice from Chinese authorities.",
        completed: false,
      },
      {
        title: "Gather Required Docs",
        subtitle: "Include passport, COVA form, proof of residence, and work permit.",
        completed: false,
      },
      {
        title: "Schedule Visa Appointment",
        subtitle: "Book a time at the visa center.",
        completed: false,
      },
      {
        title: "Submit Application",
        subtitle: "Bring and submit all documents in person.",
        completed: false,
      },
      {
        title: "Pay Visa Fee",
        subtitle: "Complete payment at submission.",
        completed: false,
      },
    ],
  },

  Vietnam: {
    "Tourist Visa (DL)": [
      {
        title: "Choose Application Method",
        subtitle: "Decide between E-Visa, Visa on Arrival, or Embassy application.",
        completed: false,
      },
      {
        title: "Prepare Required Documents",
        subtitle: "Gather passport (valid for 6+ months), photos, and travel itinerary.",
        completed: false,
      },
      {
        title: "Apply for E-Visa",
        subtitle: "Visit the official Vietnam Immigration website to apply for e-visa.",
        visitLink: "https://evisa.xuatnhapcanh.gov.vn",
        completed: false,
      },
      {
        title: "Pay Visa Fee",
        subtitle: "Pay the visa processing fee online or at the embassy.",
        completed: false,
      },
      {
        title: "Wait for Processing",
        subtitle: "E-visa processing takes 3-5 business days.",
        completed: false,
      },
      ...checklist_steps_usa_vietnam,
    ],
    "Business Visa (DN)": [
      {
        title: "Obtain Invitation Letter",
        subtitle: "Get an invitation letter from your Vietnamese business partner.",
        completed: false,
      },
      {
        title: "Prepare Business Documents",
        subtitle: "Gather company registration, business license, and other relevant documents.",
        completed: false,
      },
      {
        title: "Complete Application Form",
        subtitle: "Fill out the business visa application form.",
        completed: false,
      },
      {
        title: "Submit Application",
        subtitle: "Submit application at Vietnamese embassy/consulate or through e-visa system.",
        completed: false,
      },
      {
        title: "Pay Processing Fee",
        subtitle: "Pay the business visa processing fee.",
        completed: false,
      },
    ],
    "E-Visa": [
      {
        title: "Visit Official Website",
        subtitle: "Go to the Vietnam Immigration website to apply for e-visa.",
        visitLink: "https://evisa.xuatnhapcanh.gov.vn",
        completed: false,
      },
      {
        title: "Fill Application Form",
        subtitle: "Complete the online application form with your personal and travel details.",
        completed: false,
      },
      {
        title: "Upload Documents",
        subtitle: "Upload required documents including passport photo and passport copy.",
        completed: false,
      },
      {
        title: "Pay Processing Fee",
        subtitle: "Pay the e-visa processing fee online.",
        completed: false,
      },
      {
        title: "Receive E-Visa",
        subtitle: "Download your e-visa once approved (usually within 3-5 business days).",
        completed: false,
      },
    ],
  },
};
