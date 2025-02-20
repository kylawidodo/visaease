export interface StepCardProps {
  title: string;
  subtitle?: string;
  downloadLink?: string;
  link?: string;
  upload?: string;
  onContinue?: () => void;
  onDownload?: () => void;
  onLink?: () => void;
  onUpload?: () => void;
}
