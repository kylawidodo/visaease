import { StepCardProps } from "@/types/StepCardProps";
import { checklist_steps_indo_neth } from "@/data/checklist_steps_indo_neth"; // Import Indonesia-Netherlands checklist
import { checklist_steps_indo_china } from "../data/checklist_steps_indo_china"; //  Import China checklist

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
  },
};
