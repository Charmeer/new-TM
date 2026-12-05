import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight } from "lucide-react";
import { SEEDED_PROFILES, communityApi } from "@/services/communityApi";
import { CommunityShell } from "@/components/community/CommunityShell";
import { CommunityHero } from "@/components/community/CommunityHero";
import { TopicSection } from "@/components/community/TopicSection";
import { PopularList } from "@/components/community/PopularList";
import { ExploreCta } from "@/components/community/ExploreCta";
import { FaqAccordion } from "@/components/community/FaqAccordion";
import { LandingSectionSkeleton } from "@/components/community/Skeletons";
import { ErrorState } from "@/components/community/ErrorState";
import type { Post } from "@/types/community";

export default function CommunityLanding() {
  const [, setLocation] = useLocation();

  const [hiddenPlaces, setHiddenPlaces] = useState<Post[]>([]);
  const [hikerStories, setHikerStories] = useState<Post[]>([]);
  const [foodTrails, setFoodTrails] = useState<Post[]>([]);
  const [popularStories, setPopularStories] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLanding = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [hidden, hikers, food, top] = await Promise.all([
        communityApi.listStoriesByTopic("hidden-places", 6),
        communityApi.listStoriesByTopic("hiker-stories", 5),
        communityApi.listStoriesByTopic("food-trails", 3),
        communityApi.listTopStories(5),
      ]);
      setHiddenPlaces(hidden);
      setHikerStories(hikers);
      setFoodTrails(food);
      setPopularStories(top);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load community stories right now.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLanding();
  }, [loadLanding]);

  useEffect(() => {
    if (typeof window === "undefined" || window.location.hash !== "#faqs") {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      document.getElementById("faqs")?.scrollIntoView({ behavior: "smooth" });
    }, 150);
    return () => window.clearTimeout(timer);
  }, [loading]);

  const goToComposer = () => {
    setLocation("/community/feed?compose=1");
    window.scrollTo({ top: 0 });
  };

  const goToFeed = () => {
    setLocation("/community/feed");
    window.scrollTo({ top: 0 });
  };

  return (
    <CommunityShell variant="wide">
      <CommunityHero onShareStory={goToComposer} onBrowseFeed={goToFeed} />

      {loading ? (
        <LandingSectionSkeleton />
      ) : error ? (
        <div className="max-w-4xl mx-auto px-4 py-12">
          <ErrorState message={error} onRetry={() => void loadLanding()} />
        </div>
      ) : (
        <>
          <TopicSection
            id="hidden-places"
            topic="hidden-places"
            title="Hidden places"
            subtitle="Quiet bays, mountain hamlets, and detours worth leaving the main road behind."
            variant="strip"
            posts={hiddenPlaces}
          />

          <TopicSection
            id="hiker-stories"
            topic="hiker-stories"
            title="Hiker stories"
            subtitle="Early trailheads, high passes, gear notes, and miles earned under open sky."
            variant="featured-list"
            posts={hikerStories}
          />

          <TopicSection
            id="food-trails"
            topic="food-trails"
            title="Food trails"
            subtitle="Smoke-filled market aisles, 6 AM broth counters, and regional tables worth a journey."
            variant="numbered-trio"
            posts={foodTrails}
          />

          <PopularList posts={popularStories} />

          <ExploreCta profiles={SEEDED_PROFILES} onExplore={goToFeed} />

          <FaqAccordion />

          <footer className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-[#1F4F5B]/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#2A5C69]">
            <p className="font-note text-base font-bold text-[#163E48]">
              Ready to see what travelers are sharing right now?
            </p>
            <Link
              href="/community/feed"
              className="inline-flex items-center gap-1.5 font-display uppercase tracking-wider text-sm sm:text-base text-[#163E48] hover:text-[#4C9DB0] underline decoration-[#4C9DB0] decoration-2 underline-offset-4 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4C9DB0]"
            >
              <span>Go to the community feed</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </footer>
        </>
      )}
    </CommunityShell>
  );
}
