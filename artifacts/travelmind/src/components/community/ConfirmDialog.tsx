import { useEffect, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const raf = window.requestAnimationFrame(() => {
      cancelBtnRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) {
        e.preventDefault();
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#163E48]/60 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onCancel();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-desc"
        className="paper-card relative w-full max-w-md rounded-2xl p-6 sm:p-7 space-y-5 animate-step-enter"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#FFEBAF] border-[1.5px] border-[#1F4F5B] flex items-center justify-center text-[#163E48] shrink-0">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </span>
            <h2
              id="confirm-dialog-title"
              className="font-display uppercase text-2xl tracking-wide text-[#163E48]"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            aria-label="Close dialog"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#2A5C69] hover:text-[#163E48] hover:bg-[#FFEBAF] transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p id="confirm-dialog-desc" className="text-base text-[#2A5C69] leading-relaxed">
          {description}
        </p>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="min-h-[42px] px-5 py-2 rounded-full border-[1.5px] border-[#1F4F5B]/60 bg-[#FFF8E0] text-[#163E48] font-bold text-sm hover:bg-[#FFEBAF] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`min-h-[42px] px-5 py-2 rounded-full border-[1.5px] font-bold text-sm transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0] ${
              destructive
                ? "border-[#163E48] bg-[#163E48] text-[#FFEBAF] hover:bg-[#1F4F5B]"
                : "border-[#1F4F5B] bg-[#4C9DB0] text-[#163E48] hover:bg-[#1F4F5B] hover:text-[#FFEBAF]"
            }`}
          >
            {loading ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
