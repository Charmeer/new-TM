import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { PostImage } from "@/types/community";

interface LightboxProps {
  images: PostImage[];
  currentIndex: number;
  open: boolean;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function Lightbox({
  images,
  currentIndex,
  open,
  onClose,
  onNavigate,
}: LightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const count = images.length;
  const safeIndex = count > 0 ? ((currentIndex % count) + count) % count : 0;
  const current = images[safeIndex];

  useEffect(() => {
    if (!open || count === 0) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const raf = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowRight" && count > 1) {
        e.preventDefault();
        onNavigate((safeIndex + 1) % count);
      } else if (e.key === "ArrowLeft" && count > 1) {
        e.preventDefault();
        onNavigate((safeIndex - 1 + count) % count);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open, count, safeIndex, onClose, onNavigate]);

  if (!open || !current) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo lightbox (${safeIndex + 1} of ${count})`}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#163E48]/92 backdrop-blur-sm p-4 sm:p-8"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-5xl flex items-center justify-between gap-4 pb-3 text-[#FFEBAF]">
        <span className="font-display uppercase tracking-wider text-sm sm:text-base tabular-nums">
          {safeIndex + 1} / {count}
        </span>
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="min-w-[44px] min-h-[44px] rounded-full border-[1.5px] border-[#FFEBAF]/70 bg-[#1F4F5B] text-[#FFEBAF] hover:bg-[#FFEBAF] hover:text-[#163E48] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFEBAF]"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <div className="relative w-full max-w-5xl flex items-center justify-center gap-3 sm:gap-5 flex-1 min-h-0">
        {count > 1 && (
          <button
            type="button"
            onClick={() => onNavigate((safeIndex - 1 + count) % count)}
            aria-label="Previous image"
            className="min-w-[44px] min-h-[44px] rounded-full border-[1.5px] border-[#FFEBAF]/70 bg-[#1F4F5B] text-[#FFEBAF] hover:bg-[#FFEBAF] hover:text-[#163E48] flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFEBAF]"
          >
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </button>
        )}

        <figure className="flex flex-col items-center justify-center max-h-full min-w-0 flex-1">
          <div className="rounded-xl overflow-hidden border-2 border-[#FFF8E0] bg-[#1F4F5B] shadow-2xl max-h-[75vh] flex items-center justify-center">
            <img
              src={current.url}
              alt={current.altText || `Story photo ${safeIndex + 1}`}
              className="max-h-[75vh] max-w-full w-auto h-auto object-contain block"
            />
          </div>
          {current.altText && (
            <figcaption className="mt-3 text-center text-sm sm:text-base text-[#FFEBAF] max-w-2xl leading-relaxed">
              {current.altText}
            </figcaption>
          )}
        </figure>

        {count > 1 && (
          <button
            type="button"
            onClick={() => onNavigate((safeIndex + 1) % count)}
            aria-label="Next image"
            className="min-w-[44px] min-h-[44px] rounded-full border-[1.5px] border-[#FFEBAF]/70 bg-[#1F4F5B] text-[#FFEBAF] hover:bg-[#FFEBAF] hover:text-[#163E48] flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFEBAF]"
          >
            <ChevronRight className="w-6 h-6" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
