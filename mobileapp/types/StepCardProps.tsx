export interface StepCardProps {
  title: string;
  subtitle: string;
  download?: boolean;
  downloadLink?: string;
  link?: boolean;
  linkSite?: string;
  upload?: boolean;
  continueStep?: boolean;
  onContinue?: () => void;
  onDownload?: () => void;
  onLink?: () => void;
  onUpload?: () => void;
}
