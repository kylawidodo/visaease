import { StepCardProps } from "@/types/StepCardProps";

export const checklist_steps_indo_neth: StepCardProps[] = [
  {
    completed: false,
    title: "Download your Schengen Visa Form",
    subtitle:
      "After downloading, click Mark as Completed to continue to next step.",
    downloadLink:
      "https://consular.mfaservices.nl/assets/documents/pdf/forms/schengen_visa_application_form_english.pdf",
  },
  {
    completed: false,
    title: "Upload your Completed Schengen Visa Form",
    subtitle:
      "Scan your form clearly, and click Mark as Completed to continue to next step.",
    upload: "Visa Form",
  },
  {
    completed: false,
    title: "Upload Passport",
    subtitle:
      "Scan each page of your passport clearly, and click Mark as Completed to continue to next step.\n\nNote: Your passport or travel document must be valid for at least 3 months from the date on which you leave the Schengen area.\nYour passport or travel document must have at least 2 empty visa pages.\nYour passport or travel document cannot have been issued more than 10 years ago",
    upload: "Passport",
  },
  {
    completed: false,
    title: "Upload Evidence of Legal Residence",
    subtitle:
      "Evidence of legal residence in the country you are applying from can be a passport, visa or residence permit and a copy of work permit (if applicable). Residence permit should be valid for at least 3 months after departure from Schengen.",
    upload: "Evidence of Legal Residence",
  },
  {
    completed: false,
    title: "Upload Photo",
    subtitle:
      "This passport photo must meet Dutch passport requirements. This photo cannot have been taken more than 6 months ago and must bear a clear resemblance.",
    visitLink:
      "https://www.government.nl/documents/leaflets/2015/01/21/photomatrix-guidelines-2007",
    upload: "Photo",
  },
  {
    completed: false,
    title: "Additional Requirements for Minors",
    subtitle:
      "The following are required for those under 18 travelling alone or with only one parent:\n\n - the minor’s birth certificate(photocopy)\n - An authorisation to travel (alone or with one parent) indicating the purpose of the trip and signed by both parents/legal guardians or from the parent/guardian who does not travel, with copy of their passports or national identification cards. The signature(s) should be legalised by a notary office, or the parents/legal guardians may lodge the application and authorisation in person.",
  },
  {
    completed: false,
    title: "Are you filling out an Application Form for a Minor?",
    dropdown: ["Yes", "No"],
  },
  {
    completed: false,
    title: "Upload Birth Certificate (for Minors)",
    subtitle:
      "Scan your form clearly, and click Mark as Completed to continue to next step.",
    upload: "Birth Certificate",
  },
  {
    completed: false,
    title: "Upload Signed Travel Authorisation (for Minors)",
    subtitle:
      "Travel authorization must indicate the purpose of the trip and be signed by both parents/legal guardians or from the parent/guardian who does not travel, with copy of their passports or national identification cards. The signature(s) should be legalised by a notary office, or the parents/legal guardians may lodge the application and authorisation in person.",
    upload: "Travel Authorisation",
  },
];
