import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { PenLine } from "lucide-react";
import { communityApi } from "@/services/communityApi";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { CommunityShell } from "@/components/community/CommunityShell";
import { TopicTabs, type FeedTabValue } from "@/components/community/TopicTabs";
import { Composer, type ComposerHandle } from "@/components/community/Composer";
import { FeedPost } from "@/components/community/FeedPost";
import { TrendingSidebar } from "@/components/community/TrendingSidebar";
import { FeedPostSkeleton } from "@/components/community/Skeletons";
import { EmptyState } from "@/components/community/EmptyState";
import { ErrorState } from "@/components/community/ErrorState";
import { Toast, type ToastMessage } from "@/components/community/Toast";
import {
  TOPIC_LABELS,
  isTopic,
  type CreatePostInput,
  type Post,
  type Topic,
} from "@/types/community";

const PAGE_SIZE = 10;

function readInitialSearchParams(): { tab: FeedTabValue; compose: boolean } {
  if (typeof window === "undefined") {
    return { tab: "for-you", compose: false };
  }
  const params = new URLSearchParams(window.location.search);
  const rawTopic = params.get("topic");
  const tab: FeedTabValue = isTopic(rawTopic) ? rawTopic : "for-you";
  const compose = params.get("compose") === "1";
  return { tab, compose };
}

export default function CommunityFeed() {
  const [, setLocation] = useLocation();
  const { currentUser } = useCurrentUser();
  const initial = readInitialSearchParams();

  const [selectedTab, setSelectedTab] = useState<FeedTabValue>(initial.tab);
  const [autoFocusComposer] = useState<boolean>(initial.compose);

  const [posts, setPosts] = useState<Post[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [highlightedPostId, setHighlightedPostId] = useState<string | null>(null);

  const [topicCounts, setTopicCounts] = useState<Record<Topic, number>>({
    "hidden-places": 0,
    "hiker-stories": 0,
    "food-trails": 0,
    "solo-travel": 0,
  });
  const [popularStories, setPopularStories] = useState<Post[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const composerRef = useRef<ComposerHandle | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const requestSeqRef = useRef(0);

  const showToast = useCallback((text: string, tone: "default" | "error" = "default") => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  const refreshSidebar = useCallback(async () => {
    try {
      const [counts, top] = await Promise.all([
        communityApi.listTopicCounts(),
        communityApi.listTopStories(3),
      ]);
      setTopicCounts(counts);
      setPopularStories(top);
    } catch {
      // Sidebar stays resilient if background refresh fails
    }
  }, []);

  const loadFeed = useCallback(
    async (tab: FeedTabValue, cursor?: string | null) => {
      const isPagination = Boolean(cursor);
      const seq = ++requestSeqRef.current;

      if (isPagination) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError(null);
      }

      try {
        const res = await communityApi.listPosts({
          topic: tab === "for-you" ? null : tab,
          cursor: cursor ?? null,
          limit: PAGE_SIZE,
        });

        if (seq !== requestSeqRef.current) return;

        setPosts((prev) => (isPagination ? [...prev, ...res.posts] : res.posts));
        setNextCursor(res.nextCursor);
      } catch (err) {
        if (seq !== requestSeqRef.current) return;
        const msg =
          err instanceof Error ? err.message : "Could not load the community feed.";
        if (isPagination) {
          showToast(msg, "error");
        } else {
          setError(msg);
        }
      } finally {
        if (seq === requestSeqRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [showToast],
  );

  useEffect(() => {
    void loadFeed(selectedTab);
  }, [selectedTab, loadFeed]);

  useEffect(() => {
    void refreshSidebar();
  }, [refreshSidebar]);

  // Infinite scroll using IntersectionObserver
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !nextCursor || loading || loadingMore) return;
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void loadFeed(selectedTab, nextCursor);
        }
      },
      { rootMargin: "240px 0px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [nextCursor, loading, loadingMore, selectedTab, loadFeed]);

  const handleSelectTab = (tab: FeedTabValue) => {
    setSelectedTab(tab);
    const nextUrl = tab === "for-you" ? "/community/feed" : `/community/feed?topic=${tab}`;
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", nextUrl);
    } else {
      setLocation(nextUrl);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCreatePost = async (input: CreatePostInput) => {
    if (!currentUser) return;

    const tempId = `temp-post-${Date.now()}`;
    const optimisticPost: Post = {
      id: tempId,
      author: currentUser,
      text: input.text,
      topic: input.topic,
      placeName: input.placeName,
      country: input.country,
      images: input.images.map((img, idx) => ({
        id: `${tempId}-img-${idx}`,
        url: img.url,
        altText: img.altText,
        position: idx,
      })),
      likeCount: 0,
      commentCount: 0,
      likedByMe: false,
      savedByMe: false,
      createdAt: new Date().toISOString(),
      status: "published",
    };

    const matchesFilter = selectedTab === "for-you" || selectedTab === input.topic;
    if (!matchesFilter) {
      setSelectedTab(input.topic);
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `/community/feed?topic=${input.topic}`);
      }
    }

    setPosts((prev) => [optimisticPost, ...prev]);
    setHighlightedPostId(tempId);

    try {
      const created = await communityApi.createPost(input);
      setPosts((prev) => prev.map((p) => (p.id === tempId ? created : p)));
      setHighlightedPostId(created.id);
      window.setTimeout(() => {
        setHighlightedPostId((curr) => (curr === created.id ? null : curr));
      }, 2400);
      showToast("Story published");
      void refreshSidebar();
    } catch (err) {
      setPosts((prev) => prev.filter((p) => p.id !== tempId));
      setHighlightedPostId(null);
      showToast(
        err instanceof Error ? err.message : "Could not publish your story.",
        "error",
      );
      throw err;
    }
  };

  const handlePostUpdated = (updated: Post) => {
    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    void refreshSidebar();
  };

  const handlePostDeleted = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    void refreshSidebar();
  };

  const activeTopicForComposer: Topic =
    selectedTab === "for-you" ? "hidden-places" : selectedTab;

  return (
    <CommunityShell variant="feed">
      <div className="flex items-start justify-center gap-10 pb-24">
        {/* Main centered 640px social feed column */}
        <div className="w-full max-w-[640px] min-w-0">
          <TopicTabs selected={selectedTab} onSelect={handleSelectTab} />

          <Composer
            ref={composerRef}
            defaultTopic={activeTopicForComposer}
            autoFocus={autoFocusComposer}
            onCreatePost={handleCreatePost}
            onNotify={showToast}
          />

          {loading ? (
            <FeedPostSkeleton count={4} />
          ) : error ? (
            <ErrorState message={error} onRetry={() => void loadFeed(selectedTab)} />
          ) : posts.length === 0 ? (
            <EmptyState
              title={
                selectedTab === "for-you"
                  ? "No stories yet"
                  : `No ${TOPIC_LABELS[selectedTab].toLowerCase()} yet`
              }
              description="Be the first traveler to share notes and photos in this topic."
              action={
                <button
                  type="button"
                  onClick={() => composerRef.current?.focusComposer()}
                  className="min-h-[42px] px-5 py-2 rounded-full bg-[#1F4F5B] text-[#FFEBAF] font-display uppercase tracking-wider text-sm font-bold hover:bg-[#163E48] transition-colors cursor-pointer"
                >
                  Write the first story
                </button>
              }
            />
          ) : (
            <>
              <div>
                {posts.map((post) => (
                  <FeedPost
                    key={post.id}
                    post={post}
                    isHighlighted={highlightedPostId === post.id}
                    onSelectTopic={(t) => handleSelectTab(t)}
                    onPostUpdated={handlePostUpdated}
                    onPostDeleted={handlePostDeleted}
                    onNotify={showToast}
                  />
                ))}
              </div>

              {/* Infinite scroll sentinel + loading skeletons + end-of-feed */}
              <div ref={sentinelRef} className="pt-2">
                {loadingMore && <FeedPostSkeleton count={2} />}
                {!nextCursor && !loadingMore && (
                  <p className="py-10 text-center font-note text-base font-bold text-[#2A5C69]">
                    You&apos;ve reached the end of the trail—share a story above or switch topics.
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Sticky desktop right sidebar (>= 1100px) */}
        <TrendingSidebar
          selectedTopic={selectedTab === "for-you" ? null : selectedTab}
          topicCounts={topicCounts}
          popularStories={popularStories}
          onSelectTopic={(t) => handleSelectTab(t)}
        />
      </div>

      {/* Mobile floating Post button */}
      <button
        type="button"
        onClick={() => composerRef.current?.focusComposer()}
        aria-label="Scroll to composer and write a post"
        className="md:hidden fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 min-h-[48px] px-5 rounded-full bg-[#1F4F5B] text-[#FFEBAF] border-[1.5px] border-[#163E48] shadow-[0_10px_26px_rgba(22,62,72,0.28)] font-display uppercase tracking-wider text-sm font-bold hover:bg-[#163E48] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
      >
        <PenLine className="w-4 h-4" aria-hidden="true" />
        <span>Post</span>
      </button>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </CommunityShell>
  );
}
