import { FlowButton } from "@/components/ui/flow-button";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";
import type { Profile } from "@/types/community";

interface ExploreCtaProps {
  profiles: Profile[];
  onExplore: () => void;
}

export function ExploreCta({ profiles, onExplore }: ExploreCtaProps) {
  const reveal = useRevealOnScroll<HTMLElement>();

  return (
    <section
      ref={reveal.ref}
      aria-labelledby="explore-community-heading"
      className={`w-full bg-[#FFEBAF]/70 border-b border-[#1F4F5B]/20 ${reveal.className}`}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center flex flex-col items-center">
        <div
          className="flex items-center justify-center -space-x-3 mb-6"
          aria-label="Community travelers"
        >
          {profiles.slice(0, 5).map((person) => (
            <img
              key={person.id}
              src={person.avatarUrl}
              alt={person.displayName}
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-[#FFF8E0] object-cover bg-[#1F4F5B]"
            />
          ))}
        </div>

        <h2
          id="explore-community-heading"
          className="font-display uppercase text-4xl sm:text-6xl tracking-wide text-[#163E48] leading-[0.96] text-balance max-w-3xl"
        >
          Every detour starts with someone who went first.
        </h2>

        <p className="mt-4 text-base sm:text-xl text-[#2A5C69] max-w-xl leading-relaxed">
          Jump into the live traveler feed to browse by topic, ask questions in the comments,
          or drop your own notes from the road.
        </p>

        <div className="mt-8">
          <FlowButton
            size="lg"
            variant="primary"
            text="Explore more community"
            onClick={onExplore}
          />
        </div>
      </div>
    </section>
  );
}
