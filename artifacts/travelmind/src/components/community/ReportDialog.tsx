import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Flag, X } from "lucide-react";
import { communityApi } from "@/services/communityApi";

const MAX_REASON_LENGTH = 500;

interface ReportDialogProps {
  open: boolean;
  postId?: string;
  commentId?: string;
  targetLabel?: string;
  onClose: () => void;
}

export function ReportDialog({
  open,
  postId,
  commentId,
  targetLabel = "this content",
  onClose,
}: ReportDialogProps) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setReason("");
    setError(null);
    setSubmitting(false);
    setSubmitted(false);

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const raf = window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const trimmedLength = reason.trim().length;
  const isValid = trimmedLength >= 1 && reason.length <= MAX_REASON_LENGTH;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValid) {
      setError("Please describe why you are reporting this (1 to 500 characters).");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await communityApi.reportContent({
        postId,
        commentId,
        reason: reason.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#163E48]/60 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-dialog-title"
        className="paper-card relative w-full max-w-md rounded-2xl p-6 sm:p-7 space-y-4 animate-step-enter"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#FFEBAF] border-[1.5px] border-[#1F4F5B] flex items-center justify-center text-[#163E48] shrink-0">
              <Flag className="w-5 h-5" aria-hidden="true" />
            </span>
            <h2
              id="report-dialog-title"
              className="font-display uppercase text-2xl tracking-wide text-[#163E48]"
            >
              Report content
            </h2>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close report dialog"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#2A5C69] hover:text-[#163E48] hover:bg-[#FFEBAF] transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="space-y-4 pt-1">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-[#FFEBAF] border-[1.5px] border-[#1F4F5B]">
              <CheckCircle2 className="w-5 h-5 text-[#1F4F5B] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-bold text-[#163E48]">Report received</p>
                <p className="text-sm text-[#2A5C69] leading-relaxed">
                  Thank you for helping keep TravelMind Community thoughtful and safe. Our team has logged your note.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-5 py-2 rounded-full border-[1.5px] border-[#163E48] bg-[#1F4F5B] text-[#FFEBAF] font-bold text-sm hover:bg-[#163E48] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <p className="text-sm text-[#2A5C69] leading-relaxed">
              Tell us why you are reporting {targetLabel}.
            </p>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="report-reason" className="text-sm font-bold text-[#163E48]">
                  Reason <span aria-hidden="true">*</span>
                </label>
                <span className="text-xs font-bold tabular-nums text-[#2A5C69]">
                  {reason.length} / {MAX_REASON_LENGTH}
                </span>
              </div>
              <textarea
                ref={textareaRef}
                id="report-reason"
                rows={4}
                maxLength={MAX_REASON_LENGTH}
                required
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Share a brief note about what is wrong..."
                className="w-full rounded-xl bg-[rgba(255,248,225,0.85)] border-[1.5px] border-[#4C9DB0] px-3.5 py-2.5 text-base text-[#163E48] placeholder:text-[#2A5C69]/70 focus:outline-none focus:border-[#1F4F5B] focus:ring-2 focus:ring-[#4C9DB0]/40 resize-y"
              />
              {error && (
                <p role="alert" className="text-xs font-bold text-[#163E48] bg-[#FFEBAF] border border-[#1F4F5B] rounded-lg px-3 py-1.5">
                  {error}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                className="min-h-[42px] px-5 py-2 rounded-full border-[1.5px] border-[#1F4F5B]/60 bg-[#FFF8E0] text-[#163E48] font-bold text-sm hover:bg-[#FFEBAF] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !isValid}
                className="min-h-[42px] px-5 py-2 rounded-full border-[1.5px] border-[#163E48] bg-[#1F4F5B] text-[#FFEBAF] font-bold text-sm hover:bg-[#163E48] transition-colors cursor-pointer disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
              >
                {submitting ? "Submitting..." : "Submit report"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
