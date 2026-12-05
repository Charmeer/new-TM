import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { ArrowLeft } from "lucide-react";
import { communityApi } from "@/services/communityApi";
import { CommunityShell } from "@/components/community/CommunityShell";
import { FeedPost } from "@/components/community/FeedPost";
import { EmptyState } from "@/components/community/EmptyState";
import { ErrorState } from "@/components/community/ErrorState";
import { PostDetailSkeleton } from "@/components/community/Skeletons";
import { Toast, type ToastMessage } from "@/components/community/Toast";
import type { Post } from "@/types/community";

export default function CommunityPostDetail() {
  const [, params] = useRoute("/community/post/:postId");
  const postId = params?.postId ?? "";
  const [, setLocation] = useLocation();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: "default" | "error" = "default") => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  const loadPost = useCallback(async () => {
    if (!postId) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setNotFound(false);
    setError(null);

    try {
      const found = await communityApi.getPost(postId);
      if (!found) {
        setPost(null);
        setNotFound(true);
      } else {
        setPost(found);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load this story right now.",
      );
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    void loadPost();
  }, [loadPost]);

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
          <PostDetailSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void loadPost()} />
        ) : notFound || !post ? (
          <EmptyState
            title="Story not found"
            description="This travel story may have been removed or the link may be out of date."
            action={
              <Link
                href="/community/feed"
                className="inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-full bg-[#1F4F5B] text-[#FFEBAF] font-display uppercase tracking-wider text-sm font-bold hover:bg-[#163E48] transition-colors"
              >
                Return to feed
              </Link>
            }
          />
        ) : (
          <FeedPost
            post={post}
            expandedByDefault
            showFullComments
            onPostUpdated={(updated) => setPost(updated)}
            onPostDeleted={() => {
              setLocation("/community/feed");
              window.scrollTo({ top: 0 });
            }}
            onNotify={showToast}
          />
        )}
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </CommunityShell>
  );
}
