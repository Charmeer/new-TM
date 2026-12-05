import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const COMMUNITY_FAQS: readonly FaqItem[] = [
  {
    id: "who-can-post",
    question: "Who can post in the community?",
    answer:
      "Any signed-in TravelMind traveler can publish stories, photos, and route tips. You do not need to be a photographer or writer—honest, useful notes from places you actually visited are always welcome.",
  },
  {
    id: "need-account",
    question: "Do I need an account to read stories?",
    answer:
      "No. Anyone can browse the community landing page, filter the feed by topic, view full posts, and open traveler profiles without signing in. You only need an account when you post, like, comment, save, or report.",
  },
  {
    id: "add-photos",
    question: "How do I add photos to a post?",
    answer:
      "Click into the composer at the top of the feed and choose up to 6 JPEG, PNG, or WebP images (up to 5 MB each). TravelMind resizes and optimizes each photo right in your browser and lets you add alt text before posting.",
  },
  {
    id: "edit-delete",
    question: "Can I edit or delete my post?",
    answer:
      "Yes. Open the three-dot menu on any of your own posts to update the text, topic, or location, or remove the post permanently. You can also delete any of your own comments at any time.",
  },
  {
    id: "report-content",
    question: "How do I report something?",
    answer:
      "Use the three-dot menu on any post—or the report action inside a comment thread—and add a short note explaining the issue. Every report is logged for review.",
  },
  {
    id: "trip-data-shared",
    question: "Is my trip data shared automatically?",
    answer:
      "Never. Your itineraries, budgets, and saved plans inside TravelMind stay private to you. The community only shows stories, locations, and photos you explicitly choose to publish.",
  },
];

export function FaqAccordion() {
  const reveal = useRevealOnScroll<HTMLElement>();
  const [openId, setOpenId] = useState<string | null>(COMMUNITY_FAQS[0].id);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const count = COMMUNITY_FAQS.length;
    let nextIndex: number | null = null;

    if (e.key === "ArrowDown") nextIndex = (idx + 1) % count;
    else if (e.key === "ArrowUp") nextIndex = (idx - 1 + count) % count;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = count - 1;

    if (nextIndex !== null) {
      e.preventDefault();
      triggerRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <section
      id="faqs"
      ref={reveal.ref}
      aria-labelledby="community-faq-heading"
      className={`max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 scroll-mt-24 ${reveal.className}`}
    >
      <div className="space-y-2 mb-8 sm:mb-10">
        <h2
          id="community-faq-heading"
          className="font-display uppercase text-3xl sm:text-5xl tracking-wide text-[#163E48] leading-[0.98]"
        >
          FAQs
        </h2>
        <p className="text-base sm:text-lg text-[#2A5C69]">
          Quick answers about sharing stories, photos, and privacy in TravelMind Community.
        </p>
      </div>

      <div className="divide-y divide-[#1F4F5B]/20 border-t border-b border-[#1F4F5B]/20">
        {COMMUNITY_FAQS.map((item, idx) => {
          const isOpen = openId === item.id;
          const buttonId = `faq-trigger-${item.id}`;
          const panelId = `faq-panel-${item.id}`;

          return (
            <div key={item.id}>
              <h3>
                <button
                  ref={(el) => {
                    triggerRefs.current[idx] = el;
                  }}
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  className="w-full min-h-[56px] py-5 flex items-center justify-between gap-4 text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#4C9DB0]"
                >
                  <span className="font-display text-lg sm:text-2xl tracking-wide text-[#163E48] group-hover:text-[#4C9DB0] transition-colors">
                    {item.question}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`w-5 h-5 text-[#1F4F5B] shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
                      isOpen ? "rotate-180" : "rotate-0"
                    }`}
                  />
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!isOpen}
                className="pb-5 pr-8 text-base text-[#2A5C69] leading-relaxed"
              >
                {item.answer}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
