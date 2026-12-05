import { Link } from "wouter";
import { ArrowRight, Heart, MapPin, MessageCircle } from "lucide-react";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";
import type { Post } from "@/types/community";

interface PopularListProps {
  posts: Post[];
}

function getTitleSnippet(text: string): string {
  const firstLine = text.split(/\n/)[0]?.trim() ?? text.trim();
  return firstLine.length > 95 ? `${firstLine.slice(0, 94).trimEnd()}…` : firstLine;
}

export function PopularList({ posts }: PopularListProps) {
  const reveal = useRevealOnScroll<HTMLElement>();

  if (posts.length === 0) return null;

  return (
    <section
      ref={reveal.ref}
      aria-labelledby="popular-stories-heading"
      className={`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 border-b border-[#1F4F5B]/20 ${reveal.className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
        <div className="space-y-2 max-w-2xl">
          <h2
            id="popular-stories-heading"
            className="font-display uppercase text-3xl sm:text-5xl tracking-wide text-[#163E48] leading-[0.98]"
          >
            Popular stories
          </h2>
          <p className="text-base sm:text-lg text-[#2A5C69]">
            The five dispatches travelers are bookmarking and talking about most right now.
          </p>
        </div>

        <Link
          href="/community/feed"
          className="inline-flex items-center gap-1.5 min-h-[44px] font-display uppercase tracking-wider text-sm sm:text-base text-[#163E48] hover:text-[#4C9DB0] underline decoration-[#4C9DB0]/70 decoration-2 underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4C9DB0]"
        >
          <span>See all</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      <ol className="divide-y divide-[#1F4F5B]/20 border-t border-b border-[#1F4F5B]/20">
        {posts.slice(0, 5).map((post, index) => {
          const thumb = post.images[0];
          const place =
            post.placeName && post.country
              ? `${post.placeName}, ${post.country}`
              : post.placeName || post.country;

          return (
            <li key={post.id} className="group py-5 sm:py-6">
              <div className="flex items-start sm:items-center gap-4 sm:gap-6">
                <span
                  aria-hidden="true"
                  className="font-display text-3xl sm:text-4xl leading-none text-[#4C9DB0] tabular-nums w-8 sm:w-11 shrink-0 pt-0.5 sm:pt-0"
                >
                  {index + 1}
                </span>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <Link
                    href={`/community/post/${post.id}`}
                    className="block rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                  >
                    <h3 className="font-display text-xl sm:text-2xl leading-snug tracking-wide text-[#163E48] group-hover:text-[#4C9DB0] transition-colors line-clamp-2">
                      {getTitleSnippet(post.text)}
                    </h3>
                  </Link>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#2A5C69]">
                    {place && (
                      <span className="inline-flex items-center gap-1 font-bold text-[#1F4F5B]">
                        <MapPin className="w-3.5 h-3.5 text-[#4C9DB0] shrink-0" aria-hidden="true" />
                        {place}
                      </span>
                    )}
                    {place && <span aria-hidden="true">·</span>}
                    <Link
                      href={`/u/${post.author.username}`}
                      className="font-bold text-[#163E48] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                    >
                      {post.author.displayName}
                    </Link>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Heart className="w-3.5 h-3.5 text-[#4C9DB0]" aria-hidden="true" />
                      {post.likeCount}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <MessageCircle className="w-3.5 h-3.5 text-[#4C9DB0]" aria-hidden="true" />
                      {post.commentCount}
                    </span>
                  </div>
                </div>

                {thumb && (
                  <Link
                    href={`/community/post/${post.id}`}
                    className="shrink-0 w-20 h-16 sm:w-28 sm:h-20 overflow-hidden rounded-lg bg-[#1F4F5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                  >
                    <img
                      src={thumb.url}
                      alt={thumb.altText || place || "Story thumbnail"}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
