import { useState, type ReactNode } from "react";
import { Compass } from "lucide-react";

/** Ink postmark stamp with wavy cancellation lines, tilted onto paper surfaces. */
export function RubberPostmark({
  topText = "TRAVELMIND • FIELD LOG •",
  bottomText = "FIELD LOG • EST. 2026 •",
  className = "",
  icon,
}: {
  topText?: string;
  bottomText?: string;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 140"
      fill="none"
      stroke="#1F4F5B"
      strokeWidth="2.2"
      strokeLinecap="round"
      className={`pointer-events-none select-none mix-blend-multiply opacity-75 ${className}`}
    >
      <defs>
        <path
          id="sb-pm-arc"
          d="M 148 70 m -44 0 a 44 44 0 1 1 88 0 a 44 44 0 1 1 -88 0"
        />
      </defs>
      <path d="M6 46q11-8 22 0t22 0t22 0t22 0" />
      <path d="M2 68q11-8 22 0t22 0t22 0t22 0t22 0" />
      <path d="M6 90q11-8 22 0t22 0t22 0t22 0" />
      <circle cx="148" cy="70" r="58" />
      <circle cx="148" cy="70" r="50" strokeWidth="1.2" strokeDasharray="4 3" />
      <text
        fill="#1F4F5B"
        stroke="none"
        fontSize="11"
        letterSpacing="2.2"
        style={{ fontFamily: "var(--app-font-display)" }}
      >
        <textPath href="#sb-pm-arc">
          {topText} {bottomText}
        </textPath>
      </text>
      {icon ?? <Compass x="131" y="53" width="34" height="34" strokeWidth={1.6} />}
    </svg>
  );
}

/** Bent wire paperclip SVG pinned over the top edge of a note scrap or card. */
export function PaperclipPin({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 68"
      fill="none"
      className={`pointer-events-none select-none drop-shadow-[1px_2px_0_rgba(22,62,72,0.28)] ${className}`}
    >
      <path
        d="M11 21V48C11 54.6 15.8 60 22 60C28.2 60 33 54.6 33 48V15C33 8.4 27.6 3 21 3C14.4 3 9 8.4 9 15V44C9 47.9 12.1 51 16 51C19.9 51 23 47.9 23 44V17"
        stroke="#1F4F5B"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M11 21V48C11 54.6 15.8 60 22 60C28.2 60 33 54.6 33 48V15C33 8.4 27.6 3 21 3C14.4 3 9 8.4 9 15V44C9 47.9 12.1 51 16 51C19.9 51 23 47.9 23 44V17"
        stroke="#4C9DB0"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Hand-drawn ink flourish underline SVG. */
export function HandDrawnUnderline({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 280 20"
      fill="none"
      preserveAspectRatio="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M4 13C66 5 142 3 274 11"
        stroke="#4C9DB0"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M28 17C98 12 182 11 252 15"
        stroke="#1F4F5B"
        strokeOpacity="0.45"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="6 5"
      />
    </svg>
  );
}

/** Taped Polaroid snapshot with caption and resilient fallback container. */
export function TapedPolaroid({
  src,
  alt,
  caption,
  dateLabel,
  tapeVariant = "teal",
  rotateClass = "-rotate-2",
  className = "",
}: {
  src: string;
  alt: string;
  caption: string;
  dateLabel?: string;
  tapeVariant?: "teal" | "amber" | "kraft";
  rotateClass?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <figure
      className={`scrapbook-polaroid relative rounded-sm p-2.5 pb-3 sm:p-3 sm:pb-4 ${rotateClass} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`scrapbook-tape scrapbook-tape--${tapeVariant} left-1/2 -translate-x-1/2 -top-2.5 -rotate-3`}
      />
      <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#1F4F5B]/35 bg-[#1F4F5B]">
        {failed ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1F4F5B] to-[#276F86] text-[#FFEBAF] p-4 text-center">
            <Compass className="w-6 h-6 opacity-85" />
            <span className="font-note text-xs">{caption}</span>
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover object-center block"
          />
        )}
      </div>
      <figcaption className="mt-2.5 px-1 flex items-baseline justify-between gap-2">
        <span className="font-note text-sm font-bold text-[#1F4F5B] leading-snug">
          {caption}
        </span>
        {dateLabel && (
          <span className="font-note text-xs text-[#2A5C69] shrink-0">
            {dateLabel}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
