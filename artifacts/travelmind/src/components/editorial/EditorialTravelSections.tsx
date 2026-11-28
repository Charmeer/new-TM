import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ScrapbookSticker,
  useDiaryReveal,
  type StickerVariant,
} from "@/components/ScrapbookStickers";
import {
  HandDrawnUnderline,
  PaperclipPin,
  RubberPostmark,
  TapedPolaroid,
} from "@/components/ScrapbookElements";
import { CardCarousel } from "@/components/ui/card-carousel";

interface StatementWord {
  text: string;
  accent?: "purple" | "red" | "highlight";
}

function ScrollRevealStatement({
  words,
  kicker,
  kickerColor = "text-[#1F4F5B]",
}: {
  words: StatementWord[];
  kicker: string;
  kickerColor?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setProgress(1);
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.85;
      const end = vh * 0.25;
      const raw = (start - rect.top) / Math.max(1, start - end);
      setProgress(Math.max(0, Math.min(1, raw)));
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const total = words.length;

  return (
    <div ref={containerRef}>
      <div className="inline-flex flex-col mb-5">
        <p className={`font-note text-sm tracking-wide font-bold ${kickerColor}`}>
          {kicker}
        </p>
        <HandDrawnUnderline className="w-28 h-2.5 mt-0.5 opacity-75" />
      </div>
      <p className="font-display uppercase text-[clamp(2.1rem,4.6vw,3.9rem)] leading-[0.98] tracking-wide">
        {words.map((word, idx) => {
          const threshold = idx / Math.max(1, total - 1);
          const revealed = progress >= threshold * 0.9;

          let color = revealed ? "#163E48" : "#9EC6D0";
          if (revealed && (word.accent === "purple" || word.accent === "red" || word.accent === "highlight")) {
            color = "#4C9DB0";
          }

          return (
            <span
              key={`${word.text}-${idx}`}
              className="font-display inline-block mr-[0.22em] transition-colors duration-200"
              style={{ color }}
            >
              {word.text}
            </span>
          );
        })}
      </p>
    </div>
  );
}

const STATEMENT_ONE_WORDS: StatementWord[] = [
  { text: "Some" },
  { text: "places" },
  { text: "leave" },
  { text: "you" },
  { text: "with" },
  { text: "photographs,", accent: "highlight" },
  { text: "others" },
  { text: "leave" },
  { text: "you" },
  { text: "with" },
  { text: "a" },
  { text: "feeling", accent: "highlight" },
  { text: "you" },
  { text: "carry" },
  { text: "for" },
  { text: "the" },
  { text: "rest" },
  { text: "of" },
  { text: "your" },
  { text: "life.", accent: "purple" },
];

const STATEMENT_TWO_WORDS: StatementWord[] = [
  { text: "In" },
  { text: "a" },
  { text: "world" },
  { text: "that" },
  { text: "never" },
  { text: "stops" },
  { text: "changing,", accent: "red" },
  { text: "perhaps" },
  { text: "the" },
  { text: "most" },
  { text: "beautiful" },
  { text: "thing" },
  { text: "is" },
  { text: "finding" },
  { text: "places", accent: "highlight" },
  { text: "worth" },
  { text: "visiting" },
  { text: "and" },
  { text: "moments" },
  { text: "worth" },
  { text: "remembering.", accent: "purple" },
];

interface AgentCardData {
  name: string;
  role: string;
  desc: string;
  sticker: StickerVariant;
  tag: string;
  tape: "teal" | "amber" | "kraft";
}

const TRAVEL_MIND_AGENTS: AgentCardData[] = [
  {
    name: "Weather Analysis",
    role: "Forecast & Packing Guide",
    desc: "Checks destination meteorology, severe weather risks, and compiles intelligent packing lists.",
    sticker: "clock",
    tag: "01 · Weather Desk",
    tape: "teal",
  },
  {
    name: "Disruption Alerts",
    role: "Safety & Disruption Monitor",
    desc: "Scans for road closures, regional strikes, travel advisories, and tourist scams in real time.",
    sticker: "megaphone",
    tag: "02 · Safety Desk",
    tape: "amber",
  },
  {
    name: "Driving Intelligence",
    role: "Route & Road Safety",
    desc: "Analyzes highway conditions, toll requirements, local traffic rules, and parking tips.",
    sticker: "chess",
    tag: "03 · Road Desk",
    tape: "kraft",
  },
  {
    name: "Cuisine Guide",
    role: "Dining & Dietary Safety",
    desc: "Recommends must-try local dishes while filtering strictly for allergy and dietary restrictions.",
    sticker: "lightbulb",
    tag: "04 · Dining Desk",
    tape: "teal",
  },
  {
    name: "Cultural Briefing",
    role: "Etiquette & Customs Expert",
    desc: "Outlines local social customs, temple dress codes, tipping etiquette, and regional laws.",
    sticker: "statue",
    tag: "05 · Culture Desk",
    tape: "amber",
  },
  {
    name: "Budget Planner",
    role: "Financial & Currency Expert",
    desc: "Calculates realistic daily expenditures and currency breakdowns tailored to your trip size.",
    sticker: "envelope",
    tag: "06 · Budget Desk",
    tape: "kraft",
  },
  {
    name: "Language Assistant",
    role: "Phonetic Phrasebook",
    desc: "Provides essential on-the-ground phrases with phonetic pronunciation guides for quick communication.",
    sticker: "speech",
    tag: "07 · Phrase Desk",
    tape: "teal",
  },
];

const SCRAPBOOK_STEPS = [
  {
    num: "Note 01",
    title: "Pin the raw idea",
    body: "Jot down where you want to go, who is coming along, what you eat, and how you like to move.",
    footer: "4-step travel brief",
    tilt: "-rotate-1",
    pin: "paperclip" as const,
  },
  {
    num: "Note 02",
    title: "Seven desks sort it",
    body: "Weather, road conditions, local scams, dietary picks, customs, currency, and phrases come together.",
    footer: "Tailored to your dates",
    tilt: "rotate-1",
    pin: "teal" as const,
  },
  {
    num: "Note 03",
    title: "Carry one field book",
    body: "Every check lives inside one tidy, scannable notebook you can flip through before boarding.",
    footer: "Saved to your trip log",
    tilt: "-rotate-[0.75deg]",
    pin: "amber" as const,
  },
];

export function EditorialTravelSections() {
  const agentsSection = useDiaryReveal(0.12);
  const spreadSection = useDiaryReveal(0.12);

  return (
    <div className="overflow-x-clip">
      {/* SCROLL-REVEAL STATEMENT #1 + TAPED POLAROID */}
      <section
        id="philosophy"
        className="scroll-mt-24 px-4 sm:px-8 pt-16 pb-24 sm:pt-20 sm:pb-28 scrapbook-stitch bg-transparent"
      >
        <div className="max-w-5xl mx-auto grid lg:grid-cols-12 items-center gap-10 lg:gap-12">
          <div className="lg:col-span-8">
            <ScrollRevealStatement
              kicker="Entry 01 · Travel Philosophy"
              kickerColor="text-[#1F4F5B]"
              words={STATEMENT_ONE_WORDS}
            />
          </div>

          <div className="lg:col-span-4 relative flex justify-center lg:justify-end">
            <div className="relative w-64 sm:w-72">
              <TapedPolaroid
                src="/assets/aistudio/IMG-20260725-WA0002_47cb7171.jpg"
                alt="Still alpine lake reflecting sunlit mountain ridges"
                caption="High altitude calm"
                dateLabel="Log 01"
                tapeVariant="teal"
                rotateClass="rotate-2 hover:rotate-0"
              />
              <RubberPostmark
                topText="MOUNTAIN PASS • 4,270M •"
                bottomText="CHANDRATAL • LOG 01 •"
                className="w-32 absolute -bottom-7 -right-6 rotate-[-12deg] opacity-70"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SCRAPBOOK PINBOARD: THREE STEPS FROM SCATTER TO SORTED */}
      <section
        ref={spreadSection.ref}
        className="scroll-mt-24 px-4 sm:px-8 py-18 sm:py-22 scrapbook-stitch bg-transparent"
      >
        <div className="max-w-5xl mx-auto space-y-10">
          <div
            data-revealed={spreadSection.revealed}
            className="diary-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4"
          >
            <div className="space-y-2">
              <span className="font-note text-sm font-bold text-[#1F4F5B]">
                Inside the Scrapbook
              </span>
              <h2 className="font-display uppercase text-3xl sm:text-5xl tracking-wide text-[#163E48] leading-[0.98]">
                From Scattered Scraps{" "}
                <span className="text-[#4C9DB0]">to Sorted</span>
              </h2>
            </div>
            <p className="font-note text-sm sm:text-base text-[#2A5C69] font-bold max-w-xs">
              &ldquo;Like taping tickets, weather clippings, and café notes onto one clean page.&rdquo;
            </p>
          </div>

          <div
            data-revealed={spreadSection.revealed}
            style={{ "--reveal-delay": "100ms" } as CSSProperties}
            className="diary-reveal grid md:grid-cols-3 gap-6 sm:gap-7 pt-2"
          >
            {SCRAPBOOK_STEPS.map((step) => (
              <div
                key={step.num}
                className={`paper-card relative rounded-2xl p-6 flex flex-col justify-between gap-5 transition-transform duration-200 hover:rotate-0 ${step.tilt}`}
              >
                {step.pin === "paperclip" ? (
                  <PaperclipPin className="w-6 h-11 absolute -top-5 right-6 rotate-6" />
                ) : (
                  <span
                    aria-hidden="true"
                    className={`scrapbook-tape scrapbook-tape--${step.pin} left-1/2 -translate-x-1/2 -top-2.5 ${
                      step.pin === "teal" ? "-rotate-2" : "rotate-2"
                    }`}
                  />
                )}

                <div className="space-y-2 pt-1">
                  <span className="font-note text-xs font-bold text-[#4C9DB0] tracking-wider uppercase">
                    {step.num}
                  </span>
                  <h3 className="font-display uppercase text-2xl text-[#163E48] tracking-wide">
                    {step.title}
                  </h3>
                  <p className="scrapbook-ruled text-sm text-[#2A5C69] leading-[28px] pt-1">
                    {step.body}
                  </p>
                </div>

                <div className="pt-3 border-t border-dashed border-[#1F4F5B]/30 flex items-center justify-between text-xs font-note font-bold text-[#1F4F5B]">
                  <span>{step.footer}</span>
                  <span aria-hidden="true">✦</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AGENTS CAROUSEL SECTION */}
      <section
        id="agents"
        ref={agentsSection.ref}
        className="scroll-mt-24 relative z-[2] py-20 sm:py-24 px-4 sm:px-8 scrapbook-stitch bg-transparent overflow-x-clip"
      >
        <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
          <div
            data-revealed={agentsSection.revealed}
            className="diary-reveal text-center max-w-2xl mx-auto space-y-3"
          >
            <span className="font-note text-sm text-[#1F4F5B] font-bold">
              Specialized Intelligence · Index Cards
            </span>
            <h2 className="font-display uppercase text-4xl sm:text-6xl tracking-wide text-[#163E48] leading-[0.96]">
              TravelMind Offers{" "}
              <span className="font-display inline-block text-[#4C9DB0]">
                All
              </span>
            </h2>
            <p className="font-note text-sm sm:text-base text-[#2A5C69] font-bold">
              &ldquo;A team of AI agents, taped right into your trip book.&rdquo;
            </p>
          </div>

          <div
            data-revealed={agentsSection.revealed}
            style={{ "--reveal-delay": "120ms" } as CSSProperties}
            className="diary-reveal w-full"
          >
            <CardCarousel
              items={TRAVEL_MIND_AGENTS}
              ariaLabel="TravelMind agents"
              getItemKey={(agent) => agent.name}
              renderItem={(agent, { index }) => (
                <div className="paper-card relative rounded-2xl p-6 sm:p-7 h-full flex flex-col justify-between gap-5 transition-shadow duration-200 hover:shadow-[6px_8px_0_#4C9DB0]">
                  <span
                    aria-hidden="true"
                    className={`scrapbook-tape scrapbook-tape--${agent.tape} left-1/2 -translate-x-1/2 -top-2.5 ${
                      index % 2 === 0 ? "-rotate-2" : "rotate-2"
                    }`}
                  />

                  <div className="flex items-start justify-between gap-4 pt-1">
                    <div className="space-y-1">
                      <span className="font-note text-xs font-bold tracking-wider text-[#4C9DB0] inline-block">
                        {agent.tag}
                      </span>
                      <h3 className="font-display uppercase text-2xl tracking-wide text-[#163E48] pt-0.5">
                        {agent.name}
                      </h3>
                      <p className="font-note text-xs font-bold text-[#2A5C69]">{agent.role}</p>
                    </div>
                    <div className="w-14 h-14 shrink-0 flex items-center justify-center p-1 bg-[#FFEBAF]/75 rounded-xl border border-dashed border-[#1F4F5B]/60 shadow-[2px_2px_0_#4C9DB0] rotate-2">
                      <ScrapbookSticker variant={agent.sticker} className="w-10 h-10" />
                    </div>
                  </div>

                  <p className="scrapbook-ruled text-sm text-[#2A5C69] leading-[28px] pt-2 border-t border-dashed border-[#4C9DB0]/45">
                    {agent.desc}
                  </p>
                </div>
              )}
            />
          </div>
        </div>
      </section>

      {/* SECOND SCROLL-REVEAL STATEMENT + VALLEY POLAROID */}
      <section className="px-4 sm:px-8 py-20 sm:py-24 scrapbook-stitch bg-transparent">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-12 items-center gap-10 lg:gap-12">
          <div className="lg:col-span-4 order-2 lg:order-1 relative flex justify-center lg:justify-start">
            <div className="relative w-64 sm:w-72">
              <TapedPolaroid
                src="/assets/aistudio/IMG-20260725-WA0005_7c6f82fe.jpg"
                alt="Braided river winding through a dramatic high-mountain valley"
                caption="Valley crossings"
                dateLabel="Log 02"
                tapeVariant="amber"
                rotateClass="-rotate-2 hover:rotate-0"
              />
              <div className="paper-card relative -mt-4 ml-6 px-4 py-2.5 rounded-lg rotate-1 max-w-[14rem]">
                <p className="font-note text-xs font-bold text-[#1F4F5B] leading-snug">
                  &ldquo;Keep the tickets, ditch the guesswork.&rdquo;
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 order-1 lg:order-2">
            <ScrollRevealStatement
              kicker="Entry 02 · Architecture of Rest"
              kickerColor="text-[#1F4F5B]"
              words={STATEMENT_TWO_WORDS}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
