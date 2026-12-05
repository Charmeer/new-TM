import { useCallback, useEffect, useState } from "react";
import { Link, useRoute } from "wouter";
import { ArrowLeft, UserX } from "lucide-react";
import { communityApi } from "@/services/communityApi";
import { CommunityShell } from "@/components/community/CommunityShell";
import { FeedPost } from "@/components/community/FeedPost";
import { EmptyState } from "@/components/community/EmptyState";
import { ErrorState } from "@/components/community/ErrorState";
import { ProfileSkeleton } from "@/components/community/Skeletons";
import { Toast, type ToastMessage } from "@/components/community/Toast";
import type { Post, Profile } from "@/types/community";

export default function CommunityProfile() {
  const [, params] = useRoute("/u/:username");
  const username = params?.username ?? "";

  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: "default" | "error" = "default") => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  const loadProfile = useCallback(async () => {
    if (!username) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setNotFound(false);
    setError(null);

    try {
      const result = await communityApi.getProfile(username);
      if (!result) {
        setProfile(null);
        setPosts([]);
        setNotFound(true);
      } else {
        setProfile(result.profile);
        setPosts(result.posts);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load this traveler profile right now.",
      );
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  return (
    <CommunityShell variant="feed">
      <div className="max-w-[640px] mx-auto pt-6 pb-20">
        <div className="pb-4 border-b border-[#1F4F5B]/20">
          <Link
            href="/community/feed"
            className="inline-flex items-center gap-2 min-h-[40px] text-sm font-bold text-[#1F4F5B] hover:text-[#163E48] transition-colors rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to feed</span>
          </Link>
        </div>

        {loading ? (
          <ProfileSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void loadProfile()} />
        ) : notFound || !profile ? (
          <EmptyState
            icon={<UserX className="w-6 h-6 text-[#1F4F5B]" aria-hidden="true" />}
            title="Traveler not found"
            description={`We could not find a profile for "@${username}".`}
            action={
              <Link
                href="/community/feed"
                className="inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-full bg-[#1F4F5B] text-[#FFEBAF] font-display uppercase tracking-wider text-sm font-bold hover:bg-[#163E48] transition-colors"
              >
                Explore the feed
              </Link>
            }
          />
        ) : (
          <>
            {/* Open editorial profile header */}
            <section
              aria-labelledby="profile-display-name"
              className="py-8 border-b border-[#1F4F5B]/20 flex flex-col sm:flex-row sm:items-start gap-5"
            >
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={`${profile.displayName} avatar`}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover shrink-0 bg-[#1F4F5B]"
                />
              ) : (
                <span className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#1F4F5B] text-[#FFEBAF] font-display text-2xl flex items-center justify-center shrink-0">
                  {profile.displayName.slice(0, 2).toUpperCase()}
                </span>
              )}

              <div className="flex-1 min-w-0 space-y-2">
                <div>
                  <h1
                    id="profile-display-name"
                    className="font-display uppercase text-3xl sm:text-4xl tracking-wide text-[#163E48] leading-tight"
                  >
                    {profile.displayName}
                  </h1>
                  <p className="text-sm font-bold text-[#4C9DB0]">@{profile.username}</p>
                </div>

                {profile.bio && (
                  <p className="text-base text-[#2A5C69] leading-relaxed">{profile.bio}</p>
                )}

                <p className="text-sm font-bold text-[#163E48] tabular-nums pt-1">
                  {posts.length} {posts.length === 1 ? "story" : "stories"}
                </p>
              </div>
            </section>

            {/* Traveler's posts using the exact same FeedPost component */}
            {posts.length === 0 ? (
              <EmptyState
                title="No stories shared yet"
                description={`${profile.displayName} has not published a travel story yet.`}
                action={
                  <Link
                    href="/community/feed?compose=1"
                    className="inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-full bg-[#1F4F5B] text-[#FFEBAF] font-display uppercase tracking-wider text-sm font-bold hover:bg-[#163E48] transition-colors"
                  >
                    Share a story
                  </Link>
                }
              />
            ) : (
              <div>
                {posts.map((post) => (
                  <FeedPost
                    key={post.id}
                    post={post}
                    onPostUpdated={(updated) =>
                      setPosts((prev) =>
                        prev.map((p) => (p.id === updated.id ? updated : p)),
                      )
                    }
                    onPostDeleted={(postId) =>
                      setPosts((prev) => prev.filter((p) => p.id !== postId))
                    }
                    onNotify={showToast}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </CommunityShell>
  );
}
