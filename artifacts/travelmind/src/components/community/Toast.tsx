import { useEffect } from "react";
import { Check, AlertCircle, X } from "lucide-react";

export interface ToastMessage {
  id: number;
  text: string;
  tone?: "default" | "error";
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 3200);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const isError = toast.tone === "error";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[85] px-4 w-full max-w-sm pointer-events-none"
    >
      <div
        className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-full border-[1.5px] shadow-[0_12px_28px_rgba(22,62,72,0.22)] text-sm font-bold ${
          isError
            ? "bg-[#FFEBAF] border-[#163E48] text-[#163E48]"
            : "bg-[#163E48] border-[#1F4F5B] text-[#FFEBAF]"
        }`}
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          {isError ? (
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <Check className="w-4 h-4 text-[#4C9DB0] shrink-0" aria-hidden="true" />
          )}
          <span className="truncate">{toast.text}</span>
        </span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
