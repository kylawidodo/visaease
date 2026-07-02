import React from "react";

export interface UploadedDoc {
  docId: string;
  name: string;
  type: string;
  urls: string[];
  updatedAt: any;
}

export interface StepCardProps {
  completed: boolean;
  title: string;
  subtitle?: string;
  subtitleComponent?: React.ReactNode;
  downloadLink?: string;
  visitLink?: string;
  upload?: string;
  dropdown?: string[];
  onContinue?: (completed?: boolean) => void;
  onDropdownSelect?: (selected: string) => void;
  applicationId?: string;
  stepIndex?: number;
  dropdownResponse?: string;
  visible?: boolean;
  childSteps?: number[]
  uploadedDocs?: UploadedDoc[];
}
