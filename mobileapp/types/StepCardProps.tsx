export interface StepCardProps {
  completed: boolean;
  title: string;
  subtitle?: string;
  downloadLink?: string;
  visitLink?: string;
  upload?: string;
  dropdown?: string[];
  onContinue?: () => void;
  onDownload?: () => void;
  onLink?: () => void;
  onUpload?: () => void;
}
