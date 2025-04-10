import { StepCardProps } from "@/types/StepCardProps";

export const checklist_steps_indo_china: StepCardProps[] = [
  {
    completed: false,
    title: "Download & Fill COVA Visa Form",
    subtitle:
      "Log on to the China Online Visa Application (COVA) website to fill out the form online. Print the full set (8-9 pages) and sign the Confirmation Page and the 8th page.",
    visitLink: "https://cova.mfa.gov.cn",
    visible: true,
  },
  {
    completed: false,
    title: "Upload Completed COVA Visa Form",
    subtitle:
      "Ensure your COVA form is printed, signed, and scanned before uploading.",
    upload: "COVA Visa Form",
    visible: true,
  },
  {
    completed: false,
    title: "Upload Passport",
    subtitle:
      "Scan and upload a photocopy of your passport bio-page. Your passport must be valid for at least 6 months with at least 2 blank visa pages. If your previous multi-year visa is on an old passport, upload the old passport as well.",
    upload: "Passport",
    visible: true,
  },
  {
    completed: false,
    title: "Upload Latest Chinese Visa or Residence Permit (if applicable)",
    subtitle:
      "If you have a previous Chinese visa or a Chinese residence permit, upload a photocopy.",
    upload: "Previous Chinese Visa or Residence Permit",
    visible: true,
  },
  {
    completed: false,
    title: "Upload Proof of Residence",
    subtitle:
      "This can be a driver's license, utility bill, or bank bill proving your current residence.",
    upload: "Proof of Residence",
    visible: true,
  },
  {
    completed: false,
    title: "Upload Legal Residence Proof in the U.S.",
    subtitle:
      "If you are a foreigner in the U.S., upload a photocopy of your green card, visa, I-20, or I-94.",
    upload: "Legal Residence Proof",
    visible: true,
  },
  {
    completed: false,
    title: "Upload Birth Cirtificate",
    upload: "Birth Certificate",
    visible: true,
  },
  {
    completed: false,
    title: "Upload Chinese Passport & Naturalization Certificate (if applicable)",
    subtitle:
      "If you were of Chinese nationality and this is your first Chinese visa application after naturalization, upload:\n\n- Two photocopies of your old Chinese passport bio-page\n- A photocopy of your naturalization certificate\n- Your last physical Chinese passport",
    upload: "Old Chinese Passport & Naturalization Certificate",
    visible: true,
  },
  {
    completed: false,
    title: "Payment",
    subtitle:
      "Pay the visa fee using MasterCard, Visa card, money order, or cashier's check at the Visa Office during pick-up.",
    visible: true,
  },
];

