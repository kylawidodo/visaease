import { StepCardProps } from "@/types/StepCardProps";

export const checklist_steps_indo_neth_airport_transit: StepCardProps[] = [
  {
    completed: false,
    title: "Complete and Sign Schengen Visa Application Form",
    subtitle:
      "Fill out and sign the Schengen visa application form completely. Provide the original and one copy of the completed form. The documents must be in Dutch, English, French, or Spanish.",
    upload: "Schengen Visa Application Form",
    visible: true,
  },
  {
    completed: false,
    title: "Provide Passport or Travel Document",
    subtitle:
      "Submit your original passport or travel document and one copy. Ensure:\n" +
      "- Your passport/travel document is valid for at least 3 months after you leave the Schengen area.\n" +
      "- It has at least 2 empty visa pages.\n" +
      "- It was issued within the last 10 years.",
    upload: "Passport",
    visible: true,
  },
  {
    completed: false,
    title: "Copy of All Passport Pages",
    subtitle:
      "Upload a clear copy of every page of your passport, including blank pages.",
    upload: "Passport Pages Copy",
    visible: true,
  },
  {
    completed: false,
    title: "Additional Requirements for Minors (Under 18)",
    subtitle:
      "If applicable, upload:\n" +
      "- Written travel permission from both parents/guardians, or from the parent who does not travel. The permission must be legalized by a notary office (IDR 6,000 stamp NOT accepted).\n" +
      "- Birth certificate of the minor.\n" +
      "The minor must carry this authorization at all times during travel.",
    dropdown: ["Applicable", "Not Applicable"],
    childSteps: [4, 5],
    visible: true,
  },
  {
    completed: false,
    title: "Upload Written Parental Authorization (for Minors)",
    subtitle:
      "Upload the legalized travel permission signed by the appropriate parent(s)/guardian(s).",
    upload: "Parental Authorization",
    visible: false,
  },
  {
    completed: false,
    title: "Upload Birth Certificate (for Minors)",
    upload: "Birth Certificate",
    visible: false,
  },
  {
    completed: false,
    title: "Evidence of Legal Residence in Indonesia",
    subtitle:
      "Upload evidence such as passport, visa, residence permit, or work permit (if applicable). Residence permit must be valid at least 3 months after departure from Schengen.",
    upload: "Legal Residence Proof",
    visible: true,
  },
  {
    completed: false,
    title: "Upload Passport Photo",
    subtitle:
      "Upload a passport photo meeting Dutch requirements: taken within last 6 months, clear resemblance. See photo guidelines.",
    visitLink:
      "https://www.government.nl/documents/leaflets/2015/01/21/photomatrix-guidelines-2007",
    upload: "Passport Photo",
    visible: true,
  },
  {
    completed: false,
    title: "Proof of Financial Means",
    subtitle:
      "Upload one or more from the following:\n" +
      "- Job letter stating recruitment duration, responsibility, and salary\n" +
      "- Labour contract\n" +
      "- Recent personal bank statements (last 3 months)\n" +
      "- International credit card and associated bank statement\n" +
      "- Proof of social ties (e.g. Kartu Keluarga, birth certificate)",
    dropdown: [
      "Job Letter",
      "Labour Contract",
      "Bank Statement",
      "Credit Card",
      "Social Ties",
    ],
    upload: "Proof of Financial Means",
    visible: true,
  },
  {
    completed: false,
    title: "Proof of Travel - Plane Ticket",
    subtitle:
      "Upload flight reservation and itinerary including Passenger Registration Number or booking number. Ticket must show Schengen stay under 90 days.",
    upload: "Plane Ticket",
    visible: true,
  },
  {
    completed: false,
    title: "Proof of Travel - Visa/Reservation for Final Destination",
    subtitle:
      "Upload visa, residence permit, or passport for entry to the final destination after transit, plus airline ticket(s) for onward travel. Include hotel reservation if an overnight stay is needed in the final destination.",
    upload: "Visa or Final Destination Travel Proof",
    visible: true,
  },
  {
    completed: false,
    title: "Proof of Health Insurance",
    subtitle:
      "Upload insurance policy showing:\n" +
      "- Policy in your name\n" +
      "- Coverage valid throughout Schengen area and for entire stay\n" +
      "- Minimum coverage of €30,000 including hospital, emergency, repatriation\n" +
      "If your insurer doesn't provide official proof, take out appropriate travel insurance.",
    upload: "Health Insurance",
    visible: true,
  },
  {
    completed: false,
    title: "Visa Application Fee Payment",
    subtitle:
      "Pay the visa fee equivalent to EUR 60 in IDR at the consular rate. Fees:\n" +
      "- Infants under 6 years: Free\n" +
      "- Ages 6 to 12: 35 euros\n" +
      "- Diplomats/Service Passport holders with Note Verbale: Free\n\n" +
      "Payment is made upon application submission in person.",
    visible: true,
  },
  {
    completed: false,
    title: "Important Notice",
    subtitle:
      "Note:\n" +
      "- Applications (including for babies and children) must be submitted in person.\n" +
      "- Only travel documents are returned; submitted documents are not.\n" +
      "- Incomplete applications may be rejected.\n" +
      "- Visa fees are non-refundable if application is refused.\n" +
      "- You will not have possession of your passport during processing.",
    visible: true,
  },
];