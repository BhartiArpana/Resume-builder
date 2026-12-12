export interface LoadingProps {
  show: boolean;
  message?: string;
}

export interface ErrorMessageProps {
  show: boolean;
  message?: string;
  onClose: () => void;
  onRetry?: () => void;
  retryText?: string;
}
