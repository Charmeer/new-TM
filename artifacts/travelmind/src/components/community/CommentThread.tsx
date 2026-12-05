import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Flag, Heart, Trash2 } from "lucide-react";
import { communityApi } from "@/services/communityApi";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { formatRelativeTime } from "@/lib/communityTime";
import { CommentInput } from "@/components/community/CommentInput";
import { ConfirmDialog } from "@/components/community/ConfirmDialog";
import { ReportDialog } from "@/components/community/ReportDialog";
import type { Comment } from "@/types/community";

interface CommentThreadProps {
  postId: string;
  mode: "inline" | "full";
  totalCount: number;
  onCountChange?: (nextCount: number) => void;
  onNotify?: (message: string, tone?: "default" | "error") => void;
}

export function CommentThread({
  postId,
  mode,
  totalCount,
  onCountChange,
  onNotify,
}: CommentThreadProps) {
  const { currentUser, requireAuth } = useCurrentUser();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Comment | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [reportTargetId, setReportTargetId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    communityApi
      .listComments(postId)
      .then((list) => {
        if (!active) return;
        setComments(list);
        onCountChange?.(list.length);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load comments.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [postId]);

  const handleAddComment = async (body: string) => {
    if (!currentUser) return;

    const tempId = `temp-c-${Date.now()}`;
    const optimistic: Comment = {
      id: tempId,
      postId,
      author: currentUser,
      body,
      createdAt: new Date().toISOString(),
      likeCount: 0,
      likedByMe: false,
    };

    setComments((prev) => {
      const next = [...prev, optimistic];
      onCountChange?.(next.length);
      return next;
    });

    try {
      const created = await communityApi.addComment(postId, body);
      setComments((prev) => prev.map((c) => (c.id === tempId ? created : c)));
    } catch (err) {
      setComments((prev) => {
        const rolledBack = prev.filter((c) => c.id !== tempId);
        onCountChange?.(rolledBack.length);
        return rolledBack;
      });
      onNotify?.(
        err instanceof Error ? err.message : "Could not post your comment.",
        "error",
      );
      throw err;
    }
  };

  const handleToggleCommentLike = async (comment: Comment) => {
    if (!requireAuth(`/community/post/${postId}`)) return;

    const prevLiked = comment.likedByMe;
    const prevCount = comment.likeCount;
    const nextLiked = !prevLiked;
    const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

    setComments((prev) =>
      prev.map((c) =>
        c.id === comment.id
          ? { ...c, likedByMe: nextLiked, likeCount: nextCount }
          : c,
      ),
    );

    try {
      const res = await communityApi.toggleCommentLike(comment.id);
      setComments((prev) =>
        prev.map((c) =>
          c.id === comment.id
            ? { ...c, likedByMe: res.liked, likeCount: res.likeCount }
            : c,
        ),
      );
    } catch (err) {
      setComments((prev) =>
        prev.map((c) =>
          c.id === comment.id
            ? { ...c, likedByMe: prevLiked, likeCount: prevCount }
            : c,
        ),
      );
      onNotify?.(
        err instanceof Error ? err.message : "Could not update comment like.",
        "error",
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await communityApi.deleteComment(deleteTarget.id);
      setComments((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      onCountChange?.(res.commentCount);
      setDeleteTarget(null);
      onNotify?.("Comment deleted");
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : "Could not delete comment.",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  const visibleComments = mode === "inline" ? comments.slice(-3) : comments;
  const effectiveTotal = Math.max(totalCount, comments.length);

  return (
    <div className="mt-3 pt-3 border-t border-[#1F4F5B]/15 space-y-3">
      {loading ? (
        <div className="space-y-2.5 py-1" aria-busy="true">
          <div className="h-3.5 w-2/3 rounded bg-[#1F4F5B]/12 animate-pulse" />
          <div className="h-3.5 w-1/2 rounded bg-[#1F4F5B]/10 animate-pulse" />
        </div>
      ) : error ? (
        <p role="alert" className="text-sm text-[#163E48] font-bold">
          {error}
        </p>
      ) : visibleComments.length === 0 ? (
        <p className="text-sm text-[#2A5C69]">
          No comments yet. Be the first to ask a question or share a tip.
        </p>
      ) : (
        <ul className="space-y-3">
          {visibleComments.map((comment) => {
            const isOwn = currentUser?.id === comment.author.id;
            return (
              <li key={comment.id} className="flex items-start gap-2.5 text-sm">
                <Link
                  href={`/u/${comment.author.username}`}
                  className="shrink-0 mt-0.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                >
                  {comment.author.avatarUrl ? (
                    <img
                      src={comment.author.avatarUrl}
                      alt={`${comment.author.displayName} avatar`}
                      className="w-7 h-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-[#1F4F5B] text-[#FFEBAF] font-display text-[11px] flex items-center justify-center">
                      {comment.author.displayName.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <Link
                      href={`/u/${comment.author.username}`}
                      className="font-bold text-[#163E48] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                    >
                      {comment.author.displayName}
                    </Link>
                    <span className="text-xs text-[#2A5C69]">
                      @{comment.author.username}
                    </span>
                    <span aria-hidden="true" className="text-xs text-[#2A5C69]/60">
                      ·
                    </span>
                    <time
                      dateTime={comment.createdAt}
                      className="text-xs text-[#2A5C69]"
                    >
                      {formatRelativeTime(comment.createdAt)}
                    </time>
                  </div>

                  <p className="mt-0.5 text-[#163E48] leading-relaxed whitespace-pre-line break-words">
                    {comment.body}
                  </p>

                  <div className="mt-1 flex items-center gap-3 text-xs text-[#2A5C69]">
                    <button
                      type="button"
                      onClick={() => void handleToggleCommentLike(comment)}
                      aria-pressed={comment.likedByMe}
                      aria-label={
                        comment.likedByMe ? "Unlike comment" : "Like comment"
                      }
                      className="inline-flex items-center gap-1 py-1 hover:text-[#163E48] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                    >
                      <Heart
                        aria-hidden="true"
                        className={`w-3.5 h-3.5 ${
                          comment.likedByMe
                            ? "fill-[#4C9DB0] text-[#163E48]"
                            : "fill-transparent"
                        }`}
                      />
                      <span className="tabular-nums font-bold">
                        {comment.likeCount > 0 ? comment.likeCount : "Like"}
                      </span>
                    </button>

                    {isOwn ? (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(comment)}
                        className="inline-flex items-center gap-1 py-1 hover:text-[#163E48] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (!requireAuth(`/community/post/${postId}`)) return;
                          setReportTargetId(comment.id);
                        }}
                        className="inline-flex items-center gap-1 py-1 hover:text-[#163E48] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                      >
                        <Flag className="w-3 h-3" aria-hidden="true" />
                        <span>Report</span>
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {mode === "inline" && effectiveTotal > 3 && (
        <div>
          <Link
            href={`/community/post/${postId}`}
            className="text-sm font-bold text-[#1F4F5B] hover:text-[#163E48] underline decoration-[#4C9DB0] underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
          >
            View all {effectiveTotal} comments
          </Link>
        </div>
      )}

      <CommentInput
        onSubmit={handleAddComment}
        returnTo={`/community/post/${postId}`}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete comment?"
        description="This removes your comment from the thread."
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />

      <ReportDialog
        open={Boolean(reportTargetId)}
        postId={postId}
        commentId={reportTargetId ?? undefined}
        targetLabel="this comment"
        onClose={() => setReportTargetId(null)}
      />
    </div>
  );
}
