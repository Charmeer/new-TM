import { AlertCircle, RefreshCw } from "lucide-react";
import { FlowButton } from "@/components/ui/flow-button";

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = "Something went sideways",
  message,
  onRetry,
  retryLabel = "Retry",
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="py-14 px-4 text-center max-w-lg mx-auto flex flex-col items-center gap-4"
    >
      <div className="w-12 h-12 rounded-full bg-[#1F4F5B] text-[#FFEBAF] flex items-center justify-center">
        <AlertCircle className="w-6 h-6" aria-hidden="true" />
      </div>
      <div className="space-y-1.5">
        <h2 className="font-display uppercase text-2xl sm:text-3xl tracking-wide text-[#163E48]">
          {title}
        </h2>
        <p className="text-base text-[#2A5C69] leading-relaxed">{message}</p>
      </div>
      {onRetry && (
        <div className="pt-2">
          <FlowButton size="md" variant="primary" onClick={onRetry}>
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>{retryLabel}</span>
          </FlowButton>
        </div>
      )}
    </div>
  );
}
