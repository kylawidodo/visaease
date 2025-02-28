// /types/Application.ts 
  export type Application = {
    id: string;
    country: string;
    visaType: string;
    status: "Pending" | "In Progress" | "Approved" | "Completed" | "Denied";
    submittedAt: Date;
  };