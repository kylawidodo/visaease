import { StepCardProps } from "@/types/StepCardProps";

export const checklist_steps_indo_neth = [
  {
    completed: false,
    title: "Download your Schengen Visa Form",
    subtitle:
      "After downloading, click Mark as Completed to continue to next step.",
    downloadLink:
      "https://consular.mfaservices.nl/assets/documents/pdf/forms/schengen_visa_application_form_english.pdf",
    visible: true,
    uploadedDocs: [],
  },
  {
    completed: false,
    title: "Upload your Completed Schengen Visa Form",
    subtitle:
      "Scan your form clearly, and click Mark as Completed to continue to next step.",
    upload: "Visa Form",
    visible: true,
    uploadedDocs: [],
  },
  {
    completed: false,
    title: "Upload Passport",
    subtitle:
      "Scan each page of your passport clearly, and click Mark as Completed to continue to next step.\n\nNote: Your passport or travel document must be valid for at least 3 months from the date on which you leave the Schengen area.\nYour passport or travel document must have at least 2 empty visa pages.\nYour passport or travel document cannot have been issued more than 10 years ago",
    upload: "Passport",
    visible: true,
    uploadedDocs: [],
  },
  {
    completed: false,
    title: "Upload Evidence of Legal Residence",
    subtitle:
      "Evidence of legal residence in the country you are applying from can be a passport, visa or residence permit and a copy of work permit (if applicable). Residence permit should be valid for at least 3 months after departure from Schengen.",
    upload: "Proof of Residence",
    visible: true,
    uploadedDocs: [],
  },
  {
    completed: false,
    title: "Upload Photo",
    subtitle:
      "This passport photo must meet Dutch passport requirements. This photo cannot have been taken more than 6 months ago and must bear a clear resemblance.",
    visitLink:
      "https://www.government.nl/documents/leaflets/2015/01/21/photomatrix-guidelines-2007",
    upload: "Photo",
    visible: true,
    uploadedDocs: [],
  },
  {
    completed: false,
    title: "Upload Proof of Financial Means",
    subtitle:
      "This can be any of the following:\n\n - Job letter indicating the duration of recruitment, responsibility, and salary\n - Copy of labour contract\n - Recent personal bank statement or balance over the last three months\n - International credit card with a photocopy\n - Proof of social ties: Kartu Keluarga (family card), birth certificate, etc.",
    dropdown: [
      "Job Letter",
      "Labour Contract",
      "Bank Statement",
      "Credit Card",
      "Social Ties",
    ],
    upload: "Proof of Financial Means",
    visible: true,
    uploadedDocs: [],
  },
  {
    completed: false,
    title: "Upload Proof of Travel: Plane Ticket",
    subtitle:
      "Plane ticket: copy of the flight reservation and travel itinerary.",
    upload: "Plane Ticket",
    visible: true,
    uploadedDocs: [],
  },
  {
    completed: false,
    title: "Upload Proof of Travel: Trip Type",
    subtitle:
      "Stay with Family or Friend (in private address): Proof of sponsorship, accommodation commitment from the host and/or private accommodation by means of a written and signed invitation\n\nGroup-Organised Trip: Confirmation of the reservation of the organised trip\n\nSelf-Organised Trip: ed: a complete travel itinerary, and confirmed hotel booking and/or proof of payment",
    dropdown: [
      "Stay with Family or Friend",
      "Group-Organised Trip",
      "Self-Organised Trip",
    ],
    upload: "Proof of Travel",
    visible: true,
    uploadedDocs: [],
  },
  {
    completed: false,
    title: "Upload Proof of Health Insurance",
    subtitle:
      "Upload a letter from your health insurer stating the following:\n\n - The insurance policy has been taken out in your name\n\n - Your insurance is valid throughout the Schengen area and for the duration of your stay\n\n - At least € 30.000 of medical costs are reimbursed, including hospital care, emergency treatment and repatriation (including in the event of death)\n\nNote: If your insurer will not provide an official document of this nature, you should take out travel insurance with appropriate medical coverage for this trip with one that does.",
    upload: "Proof of Health Insurance",
    visible: true,
    uploadedDocs: [],
  },
  {
    completed: false,
    title: "Visit Dutch Consulate",
    subtitle:
      "Based on your location, visit the nearest Dutch consulate to submit your application in person. The address and opening hours will be shown based on your city.",
    visible: true,
    uploadedDocs: [],
  },
  {
    completed: false,
    title: "Payment",
    subtitle:
      "Payment of consular fees with the visa application: the counter value of EUR 60 in IDR at the consular rate of the diplomatic mission. Infants under 6 years of age free, from 6 to 12 years: 35 euros. Diplomats and holders of Service Passports who provide a Note Verbale specifying the purpose of their trip are free of charge.",
    visible: true,
    uploadedDocs: [],
  },
  {
    completed: false,
    title: "Visa for Final Destination",
    subtitle:
      "A visa, residence permit or passport which gives entry to your final destination after your visit to to the Schengen area.",
    upload: "Visa",
    visible: true,
    uploadedDocs: [],
  },
  {
    completed: false,
    title: "Additional Requirements for Minors",
    subtitle:
      "The following are required for those under 18 travelling alone or with only one parent:\n\n - the minor's birth certificate(photocopy)\n - An authorisation to travel (alone or with one parent) indicating the purpose of the trip and signed by both parents/legal guardians or from the parent/guardian who does not travel, with copy of their passports or national identification cards. The signature(s) should be legalised by a notary office, or the parents/legal guardians may lodge the application and authorisation in person.",
    visible: true,
    uploadedDocs: [],
  },
  {
    completed: false,
    title: "Are you filling out an Application Form for a Minor?",
    dropdown: ["Yes", "No"],
    childSteps: [13, 14],
    visible: true,
    uploadedDocs: [],
  },
  {
    completed: false,
    title: "Upload Birth Certificate (for Minors)",
    subtitle:
      "Scan your form clearly, and click Mark as Completed to continue to next step.",
    upload: "Birth Certificate",
    visible: false,
    uploadedDocs: [],
  },
  {
    completed: false,
    title: "Upload Signed Travel Authorisation (for Minors)",
    subtitle:
      "Travel authorization must indicate the purpose of the trip and be signed by both parents/legal guardians or from the parent/guardian who does not travel, with copy of their passports or national identification cards. The signature(s) should be legalised by a notary office, or the parents/legal guardians may lodge the application and authorisation in person.",
    upload: "Travel Authorisation",
    visible: false,
    uploadedDocs: [],
  },
] as StepCardProps[];
