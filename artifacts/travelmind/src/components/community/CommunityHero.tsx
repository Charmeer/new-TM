import { ArrowRight } from "lucide-react";
import { FlowButton } from "@/components/ui/flow-button";

interface CommunityHeroProps {
  onShareStory: () => void;
  onBrowseFeed: () => void;
}

export function CommunityHero({ onShareStory, onBrowseFeed }: CommunityHeroProps) {
  return (
    <section
      aria-labelledby="community-hero-heading"
      className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-20 sm:pb-24 border-b border-[#1F4F5B]/20"
    >
      <div className="max-w-4xl">
        <p className="font-note text-lg sm:text-xl font-bold text-[#2A5C69] mb-4">
          Field dispatches from travelers on the road
        </p>

        <h1
          id="community-hero-heading"
          className="font-display uppercase text-[clamp(2.85rem,7.2vw,5.75rem)] leading-[0.94] tracking-wide text-[#163E48] text-balance"
        >
          Real places, honest detours, told by the{" "}
          <span className="text-[#4C9DB0]">travelers</span> who went.
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-[#2A5C69] max-w-2xl leading-relaxed">
          No glossy brochures or sponsored lists—just morning trains, trailhead weather,
          late-night food stalls, and the quiet corners worth writing home about.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-4 sm:gap-6">
          <FlowButton
            size="lg"
            variant="primary"
            text="Share your story"
            onClick={onShareStory}
          />
          <button
            type="button"
            onClick={onBrowseFeed}
            className="inline-flex items-center gap-2 min-h-[44px] px-2 py-2 font-display uppercase tracking-wider text-sm sm:text-base text-[#163E48] hover:text-[#4C9DB0] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4C9DB0]"
          >
            <span>Open the live feed</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
