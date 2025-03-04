// /types/Application.ts 
  export type Application = {
    createdAt: string | number | Date;
    id: string;
    country: string;
    visaType: string;
    status: "Pending" | "In Progress" | "Approved" | "Denied";
    submittedAt: Date;
  };