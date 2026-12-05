import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PostImage } from "@/types/community";

interface ImageCarouselProps {
  images: PostImage[];
  onOpenLightbox: (index: number) => void;
}

export function ImageCarousel({ images, onOpenLightbox }: ImageCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  if (images.length === 0) return null;

  // 1 image: full width
  if (images.length === 1) {
    const img = images[0];
    return (
      <button
        type="button"
        onClick={() => onOpenLightbox(0)}
        aria-label={`Open photo in lightbox: ${img.altText || "Travel photo"}`}
        className="group relative block w-full overflow-hidden rounded-xl bg-[#1F4F5B] cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
      >
        <img
          src={img.url}
          alt={img.altText || "Travel story photo"}
          loading="lazy"
          className="w-full aspect-[16/10] object-cover transition-transform duration-300 group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </button>
    );
  }

  // 2 images: side by side
  if (images.length === 2) {
    return (
      <div className="grid grid-cols-2 gap-1.5 overflow-hidden rounded-xl">
        {images.map((img, idx) => (
          <button
            key={img.id}
            type="button"
            onClick={() => onOpenLightbox(idx)}
            aria-label={`Open photo ${idx + 1} of 2 in lightbox`}
            className="group relative block w-full overflow-hidden bg-[#1F4F5B] cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#4C9DB0]"
          >
            <img
              src={img.url}
              alt={img.altText || `Travel story photo ${idx + 1}`}
              loading="lazy"
              className="w-full aspect-[4/3] object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          </button>
        ))}
      </div>
    );
  }

  // 3 to 6 images: swipeable carousel with arrows and dots
  const count = images.length;
  const safeIdx = ((activeIndex % count) + count) % count;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  return (
    <div
      className="relative group"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-roledescription="carousel"
      aria-label={`Photo gallery with ${count} images`}
    >
      <div className="overflow-hidden rounded-xl bg-[#1F4F5B]">
        <div
          className="flex transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${safeIdx * 100}%)` }}
        >
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => onOpenLightbox(idx)}
              tabIndex={idx === safeIdx ? 0 : -1}
              aria-label={`Open photo ${idx + 1} of ${count} in lightbox`}
              className="w-full shrink-0 block cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#FFEBAF]"
            >
              <img
                src={img.url}
                alt={img.altText || `Travel story photo ${idx + 1}`}
                loading="lazy"
                className="w-full aspect-[4/3] object-cover block"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Photo counter */}
      <span
        aria-live="polite"
        className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#163E48]/80 text-[#FFEBAF] text-xs font-bold tabular-nums"
      >
        {safeIdx + 1} / {count}
      </span>

      {/* Left / right arrows */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous photo"
        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#163E48]/75 text-[#FFEBAF] hover:bg-[#163E48] flex items-center justify-center transition-opacity sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFEBAF]"
      >
        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={goNext}
        aria-label="Next photo"
        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#163E48]/75 text-[#FFEBAF] hover:bg-[#163E48] flex items-center justify-center transition-opacity sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFEBAF]"
      >
        <ChevronRight className="w-5 h-5" aria-hidden="true" />
      </button>

      {/* Dots */}
      <div className="mt-2.5 flex items-center justify-center gap-1.5">
        {images.map((img, idx) => (
          <button
            key={img.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Show photo ${idx + 1} of ${count}`}
            aria-current={idx === safeIdx ? "true" : undefined}
            className={`h-2 rounded-full transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0] ${
              idx === safeIdx
                ? "w-5 bg-[#1F4F5B]"
                : "w-2 bg-[#1F4F5B]/30 hover:bg-[#1F4F5B]/55"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
