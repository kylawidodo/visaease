// /types/Application.ts 
export type ApplicationStatus =
  | "Pending"
  | "In Progress"
  | "Approved"
  | "Completed"
  | "Denied";

export interface Application {
  id: string;
  country: string;
  visaType: string;
  status: ApplicationStatus ;
  submittedAt: Date;
}
