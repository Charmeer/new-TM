import { Link } from "wouter";
import { ArrowRight, Heart } from "lucide-react";
import { COMMUNITY_TOPICS, type Post, type Topic } from "@/types/community";

interface TrendingSidebarProps {
  selectedTopic: Topic | null;
  topicCounts: Record<Topic, number>;
  popularStories: Post[];
  onSelectTopic: (topic: Topic) => void;
}

function shortSnippet(text: string): string {
  const first = text.split(/\n/)[0]?.trim() ?? text.trim();
  return first.length > 64 ? `${first.slice(0, 63).trimEnd()}…` : first;
}

export function TrendingSidebar({
  selectedTopic,
  topicCounts,
  popularStories,
  onSelectTopic,
}: TrendingSidebarProps) {
  return (
    <aside
      aria-label="Trending topics and popular stories"
      className="hidden min-[1100px]:block w-[320px] shrink-0 pl-8 border-l border-[#1F4F5B]/20"
    >
      <div className="sticky top-[104px] space-y-8 py-5">
        {/* Trending topics */}
        <section aria-labelledby="sidebar-topics-heading" className="space-y-3">
          <h2
            id="sidebar-topics-heading"
            className="font-display uppercase text-xl tracking-wide text-[#163E48]"
          >
            Trending topics
          </h2>

          <ul className="divide-y divide-[#1F4F5B]/15">
            {COMMUNITY_TOPICS.map((item) => {
              const active = selectedTopic === item.slug;
              const count = topicCounts[item.slug] ?? 0;
              return (
                <li key={item.slug}>
                  <button
                    type="button"
                    onClick={() => onSelectTopic(item.slug)}
                    className={`w-full py-2.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0] ${
                      active
                        ? "text-[#163E48] font-bold"
                        : "text-[#2A5C69] hover:text-[#163E48]"
                    }`}
                  >
                    <span className="text-sm font-bold">{item.label}</span>
                    <span className="text-xs font-bold tabular-nums text-[#4C9DB0]">
                      {count} {count === 1 ? "story" : "stories"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Popular stories top 3 */}
        <section
          aria-labelledby="sidebar-popular-heading"
          className="pt-6 border-t border-[#1F4F5B]/20 space-y-3.5"
        >
          <h2
            id="sidebar-popular-heading"
            className="font-display uppercase text-xl tracking-wide text-[#163E48]"
          >
            Popular stories
          </h2>

          {popularStories.length === 0 ? (
            <div className="space-y-3">
              {[0, 1, 2].map((n) => (
                <div key={n} className="h-14 rounded bg-[#1F4F5B]/10 animate-pulse" />
              ))}
            </div>
          ) : (
            <ol className="divide-y divide-[#1F4F5B]/15">
              {popularStories.slice(0, 3).map((story, idx) => {
                const thumb = story.images[0];
                return (
                  <li key={story.id} className="py-3 first:pt-0">
                    <Link
                      href={`/community/post/${story.id}`}
                      className="group flex items-start gap-3 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                    >
                      <span
                        aria-hidden="true"
                        className="font-display text-xl leading-none text-[#4C9DB0] tabular-nums pt-0.5 w-4 shrink-0"
                      >
                        {idx + 1}
                      </span>
                      <div className="flex-1 min-w-0 space-y-1">
                        <p className="text-sm font-bold text-[#163E48] group-hover:text-[#4C9DB0] transition-colors line-clamp-2 leading-snug">
                          {shortSnippet(story.text)}
                        </p>
                        <p className="text-xs text-[#2A5C69] flex items-center gap-2">
                          <span className="truncate">{story.author.displayName}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
                            <Heart className="w-3 h-3 text-[#4C9DB0]" aria-hidden="true" />
                            {story.likeCount}
                          </span>
                        </p>
                      </div>
                      {thumb && (
                        <img
                          src={thumb.url}
                          alt={thumb.altText || "Popular story thumbnail"}
                          className="w-12 h-12 rounded-md object-cover shrink-0 bg-[#1F4F5B]"
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* Short FAQ link */}
        <section className="pt-6 border-t border-[#1F4F5B]/20 space-y-1.5">
          <p className="text-sm text-[#2A5C69] leading-relaxed">
            New to TravelMind Community?
          </p>
          <Link
            href="/community#faqs"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#163E48] hover:text-[#4C9DB0] underline decoration-[#4C9DB0] underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
          >
            <span>Read the community FAQs</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </aside>
  );
}
