import { useRef } from "react";
import { Link } from "wouter";
import { ArrowRight, ChevronLeft, ChevronRight, Heart, MapPin } from "lucide-react";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";
import type { Post, Topic } from "@/types/community";

export type TopicLayoutVariant = "strip" | "featured-list" | "numbered-trio";

interface TopicSectionProps {
  id?: string;
  topic: Topic;
  title: string;
  subtitle: string;
  variant: TopicLayoutVariant;
  posts: Post[];
}

function getHeadlineSnippet(text: string, maxChars = 76): string {
  const firstSentence = text.split(/\n/)[0]?.trim() ?? text.trim();
  if (firstSentence.length <= maxChars) return firstSentence;
  return `${firstSentence.slice(0, maxChars - 1).trimEnd()}…`;
}

function formatLocation(post: Post): string | null {
  if (post.placeName && post.country) return `${post.placeName}, ${post.country}`;
  return post.placeName || post.country || null;
}

export function TopicSection({
  id,
  topic,
  title,
  subtitle,
  variant,
  posts,
}: TopicSectionProps) {
  const reveal = useRevealOnScroll<HTMLElement>();
  const stripRef = useRef<HTMLDivElement | null>(null);

  const scrollStrip = (direction: -1 | 1) => {
    const el = stripRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * distance, behavior: "smooth" });
  };

  if (posts.length === 0) return null;

  return (
    <section
      id={id}
      ref={reveal.ref}
      aria-labelledby={`topic-heading-${topic}`}
      className={`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 border-b border-[#1F4F5B]/20 ${reveal.className}`}
    >
      {/* Editorial section header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
        <div className="space-y-2 max-w-2xl">
          <h2
            id={`topic-heading-${topic}`}
            className="font-display uppercase text-3xl sm:text-5xl tracking-wide text-[#163E48] leading-[0.98]"
          >
            {title}
          </h2>
          <p className="text-base sm:text-lg text-[#2A5C69] leading-relaxed">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {variant === "strip" && (
            <div className="hidden md:flex items-center gap-2 mr-2">
              <button
                type="button"
                onClick={() => scrollStrip(-1)}
                aria-label={`Scroll ${title} left`}
                className="w-10 h-10 rounded-full border border-[#1F4F5B]/35 text-[#163E48] hover:bg-[#FFEBAF] transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollStrip(1)}
                aria-label={`Scroll ${title} right`}
                className="w-10 h-10 rounded-full border border-[#1F4F5B]/35 text-[#163E48] hover:bg-[#FFEBAF] transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          )}

          <Link
            href={`/community/feed?topic=${topic}`}
            className="inline-flex items-center gap-1.5 min-h-[44px] font-display uppercase tracking-wider text-sm sm:text-base text-[#163E48] hover:text-[#4C9DB0] underline decoration-[#4C9DB0]/70 decoration-2 underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4C9DB0]"
          >
            <span>See all</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* LAYOUT 1: Horizontally scrolling tall image strip (HIDDEN PLACES) */}
      {variant === "strip" && (
        <div
          ref={stripRef}
          className="-mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 flex gap-5 sm:gap-6 overflow-x-auto snap-x snap-mandatory pb-3 [scrollbar-width:thin]"
        >
          {posts.map((post) => {
            const cover = post.images[0];
            const loc = formatLocation(post);
            return (
              <article
                key={post.id}
                className="group snap-start shrink-0 w-[78vw] sm:w-[300px] md:w-[320px] flex flex-col"
              >
                <Link
                  href={`/community/post/${post.id}`}
                  className="relative block aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#1F4F5B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4C9DB0]"
                >
                  {cover ? (
                    <img
                      src={cover.url}
                      alt={cover.altText || loc || "Travel story photo"}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-b from-[#4C9DB0] to-[#163E48]" />
                  )}

                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#163E48]/95 via-[#163E48]/55 to-transparent"
                  />

                  <div className="absolute inset-x-0 bottom-0 p-5 text-[#FFF8E0]">
                    {loc && (
                      <p className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#FFEBAF] mb-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{loc}</span>
                      </p>
                    )}
                    <h3 className="font-display text-xl sm:text-2xl leading-snug tracking-wide text-[#FFF8E0] line-clamp-3">
                      {getHeadlineSnippet(post.text, 82)}
                    </h3>
                  </div>
                </Link>

                <div className="pt-3 flex items-center justify-between gap-3 text-sm text-[#2A5C69]">
                  <Link
                    href={`/u/${post.author.username}`}
                    className="inline-flex items-center gap-2 min-w-0 hover:text-[#163E48] transition-colors rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                  >
                    {post.author.avatarUrl && (
                      <img
                        src={post.author.avatarUrl}
                        alt={`${post.author.displayName} avatar`}
                        className="w-6 h-6 rounded-full object-cover shrink-0"
                      />
                    )}
                    <span className="font-bold text-[#163E48] truncate">
                      {post.author.displayName}
                    </span>
                  </Link>

                  <span className="inline-flex items-center gap-1 tabular-nums font-bold shrink-0">
                    <Heart className="w-3.5 h-3.5 text-[#4C9DB0]" aria-hidden="true" />
                    <span>{post.likeCount}</span>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* LAYOUT 2: Large featured story left + vertical divider-separated list right (HIKER STORIES) */}
      {variant === "featured-list" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Featured story on left */}
          {(() => {
            const lead = posts[0];
            const cover = lead.images[0];
            const loc = formatLocation(lead);
            return (
              <article className="lg:col-span-7 group">
                <Link
                  href={`/community/post/${lead.id}`}
                  className="block relative aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden rounded-xl bg-[#1F4F5B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4C9DB0]"
                >
                  {cover ? (
                    <img
                      src={cover.url}
                      alt={cover.altText || loc || "Featured hike photo"}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#4C9DB0] to-[#163E48]" />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#163E48]/90 via-[#163E48]/35 to-transparent"
                  />
                  {loc && (
                    <span className="absolute left-5 bottom-4 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#FFEBAF]">
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                      {loc}
                    </span>
                  )}
                </Link>

                <div className="pt-4 space-y-2.5">
                  <Link
                    href={`/community/post/${lead.id}`}
                    className="block rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                  >
                    <h3 className="font-display text-2xl sm:text-3xl leading-tight tracking-wide text-[#163E48] group-hover:text-[#1F4F5B] transition-colors">
                      {getHeadlineSnippet(lead.text, 115)}
                    </h3>
                  </Link>
                  <p className="text-base text-[#2A5C69] leading-relaxed line-clamp-2">
                    {lead.text}
                  </p>
                  <div className="pt-1 flex items-center gap-3 text-sm text-[#2A5C69]">
                    <Link
                      href={`/u/${lead.author.username}`}
                      className="inline-flex items-center gap-2 font-bold text-[#163E48] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                    >
                      {lead.author.avatarUrl && (
                        <img
                          src={lead.author.avatarUrl}
                          alt={`${lead.author.displayName} avatar`}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                      )}
                      <span>{lead.author.displayName}</span>
                    </Link>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums font-bold">
                      <Heart className="w-3.5 h-3.5 text-[#4C9DB0]" aria-hidden="true" />
                      {lead.likeCount} likes
                    </span>
                  </div>
                </div>
              </article>
            );
          })()}

          {/* Vertical list of smaller stories on right */}
          <div className="lg:col-span-5 divide-y divide-[#1F4F5B]/20 border-t lg:border-t-0 border-[#1F4F5B]/20">
            {posts.slice(1, 5).map((post) => {
              const cover = post.images[0];
              const loc = formatLocation(post);
              return (
                <article
                  key={post.id}
                  className="group py-5 first:pt-5 lg:first:pt-0 last:pb-0 flex items-start gap-4"
                >
                  <div className="flex-1 min-w-0 space-y-1.5">
                    {loc && (
                      <p className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#4C9DB0]">
                        <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{loc}</span>
                      </p>
                    )}
                    <Link
                      href={`/community/post/${post.id}`}
                      className="block rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                    >
                      <h3 className="font-display text-lg sm:text-xl leading-snug tracking-wide text-[#163E48] group-hover:text-[#4C9DB0] transition-colors line-clamp-2">
                        {getHeadlineSnippet(post.text, 88)}
                      </h3>
                    </Link>
                    <div className="flex items-center gap-2 text-xs sm:text-sm text-[#2A5C69]">
                      <Link
                        href={`/u/${post.author.username}`}
                        className="font-bold text-[#163E48] hover:underline truncate"
                      >
                        {post.author.displayName}
                      </Link>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
                        <Heart className="w-3.5 h-3.5 text-[#4C9DB0]" aria-hidden="true" />
                        {post.likeCount}
                      </span>
                    </div>
                  </div>

                  {cover && (
                    <Link
                      href={`/community/post/${post.id}`}
                      className="shrink-0 w-24 h-20 sm:w-28 sm:h-22 overflow-hidden rounded-lg bg-[#1F4F5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                    >
                      <img
                        src={cover.url}
                        alt={cover.altText || loc || "Trail story thumbnail"}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* LAYOUT 3: Full-width image-led row of 3 stories with large editorial numbers (FOOD TRAILS) */}
      {variant === "numbered-trio" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          {posts.slice(0, 3).map((post, idx) => {
            const cover = post.images[0];
            const loc = formatLocation(post);
            const num = String(idx + 1).padStart(2, "0");

            return (
              <article key={post.id} className="group flex flex-col">
                <div className="flex items-baseline justify-between gap-2 pb-2 mb-3 border-b border-[#1F4F5B]/25">
                  <span
                    aria-hidden="true"
                    className="font-display text-4xl sm:text-5xl leading-none text-[#4C9DB0] tabular-nums"
                  >
                    {num}
                  </span>
                  {loc && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#2A5C69] truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#4C9DB0] shrink-0" aria-hidden="true" />
                      <span className="truncate">{loc}</span>
                    </span>
                  )}
                </div>

                <Link
                  href={`/community/post/${post.id}`}
                  className="block relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#1F4F5B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4C9DB0]"
                >
                  {cover ? (
                    <img
                      src={cover.url}
                      alt={cover.altText || loc || "Food trail photo"}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#4C9DB0] to-[#163E48]" />
                  )}
                </Link>

                <div className="pt-4 space-y-2 flex-1 flex flex-col">
                  <Link
                    href={`/community/post/${post.id}`}
                    className="block rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                  >
                    <h3 className="font-display text-xl sm:text-2xl leading-snug tracking-wide text-[#163E48] group-hover:text-[#4C9DB0] transition-colors line-clamp-3">
                      {getHeadlineSnippet(post.text, 92)}
                    </h3>
                  </Link>

                  <div className="mt-auto pt-2 flex items-center justify-between gap-2 text-sm text-[#2A5C69]">
                    <Link
                      href={`/u/${post.author.username}`}
                      className="font-bold text-[#163E48] hover:underline truncate"
                    >
                      {post.author.displayName}
                    </Link>
                    <span className="inline-flex items-center gap-1 tabular-nums font-bold shrink-0">
                      <Heart className="w-3.5 h-3.5 text-[#4C9DB0]" aria-hidden="true" />
                      {post.likeCount}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
