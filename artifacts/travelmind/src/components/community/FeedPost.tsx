import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "wouter";
import {
  Flag,
  Link2,
  MapPin,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { communityApi } from "@/services/communityApi";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { formatRelativeTime } from "@/lib/communityTime";
import { ImageCarousel } from "@/components/community/ImageCarousel";
import { Lightbox } from "@/components/community/Lightbox";
import { PostActions } from "@/components/community/PostActions";
import { CommentThread } from "@/components/community/CommentThread";
import { ConfirmDialog } from "@/components/community/ConfirmDialog";
import { ReportDialog } from "@/components/community/ReportDialog";
import {
  COMMUNITY_TOPICS,
  TOPIC_LABELS,
  type Post,
  type Topic,
} from "@/types/community";

const TRUNCATE_LENGTH = 280;
const MAX_EDIT_TEXT = 2000;

interface FeedPostProps {
  post: Post;
  expandedByDefault?: boolean;
  showFullComments?: boolean;
  isHighlighted?: boolean;
  onSelectTopic?: (topic: Topic) => void;
  onPostUpdated?: (updated: Post) => void;
  onPostDeleted?: (postId: string) => void;
  onNotify?: (text: string, tone?: "default" | "error") => void;
}

export function FeedPost({
  post,
  expandedByDefault = false,
  showFullComments = false,
  isHighlighted = false,
  onSelectTopic,
  onPostUpdated,
  onPostDeleted,
  onNotify,
}: FeedPostProps) {
  const { currentUser, requireAuth } = useCurrentUser();
  const isAuthor = currentUser?.id === post.author.id;

  const [liked, setLiked] = useState(post.likedByMe);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [saved, setSaved] = useState(post.savedByMe);
  const [commentCount, setCommentCount] = useState(post.commentCount);
  const [commentsOpen, setCommentsOpen] = useState(showFullComments);
  const [textExpanded, setTextExpanded] = useState(expandedByDefault);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [reportOpen, setReportOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(post.text);
  const [editTopic, setEditTopic] = useState<Topic>(post.topic);
  const [editPlace, setEditPlace] = useState(post.placeName ?? "");
  const [editCountry, setEditCountry] = useState(post.country ?? "");
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    setLiked(post.likedByMe);
    setLikeCount(post.likeCount);
    setSaved(post.savedByMe);
    setCommentCount(post.commentCount);
  }, [post.likedByMe, post.likeCount, post.savedByMe, post.commentCount]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  const postPath = `/community/post/${post.id}`;
  const fullUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${postPath}`
      : postPath;

  const copyPostLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullUrl);
      }
      onNotify?.("Link copied");
    } catch {
      onNotify?.("Could not copy link to clipboard.", "error");
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: post.placeName
            ? `${post.placeName} — TravelMind Community`
            : "TravelMind Community Story",
          text: post.text.slice(0, 140),
          url: fullUrl,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    await copyPostLink();
  };

  const handleToggleLike = async () => {
    if (!requireAuth(postPath)) return;

    const prevLiked = liked;
    const prevCount = likeCount;
    const nextLiked = !prevLiked;
    const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

    setLiked(nextLiked);
    setLikeCount(nextCount);

    try {
      const res = await communityApi.toggleLike(post.id);
      setLiked(res.liked);
      setLikeCount(res.likeCount);
      onPostUpdated?.({
        ...post,
        likedByMe: res.liked,
        likeCount: res.likeCount,
      });
    } catch (err) {
      setLiked(prevLiked);
      setLikeCount(prevCount);
      onNotify?.(
        err instanceof Error ? err.message : "Could not update like.",
        "error",
      );
    }
  };

  const handleToggleSave = async () => {
    if (!requireAuth(postPath)) return;

    const prevSaved = saved;
    const nextSaved = !prevSaved;
    setSaved(nextSaved);

    try {
      const res = await communityApi.toggleSave(post.id);
      setSaved(res.saved);
      onPostUpdated?.({ ...post, savedByMe: res.saved });
      onNotify?.(res.saved ? "Saved to bookmarks" : "Removed from bookmarks");
    } catch (err) {
      setSaved(prevSaved);
      onNotify?.(
        err instanceof Error ? err.message : "Could not update bookmark.",
        "error",
      );
    }
  };

  const handleStartEdit = () => {
    setEditText(post.text);
    setEditTopic(post.topic);
    setEditPlace(post.placeName ?? "");
    setEditCountry(post.country ?? "");
    setEditing(true);
    setMenuOpen(false);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editText.trim()) return;
    setSavingEdit(true);
    try {
      const updated = await communityApi.updatePost(post.id, {
        text: editText.trim(),
        topic: editTopic,
        placeName: editPlace.trim() || undefined,
        country: editCountry.trim() || undefined,
      });
      onPostUpdated?.(updated);
      setEditing(false);
      onNotify?.("Post updated");
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : "Could not save changes.",
        "error",
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await communityApi.deletePost(post.id);
      setDeleteOpen(false);
      onPostDeleted?.(post.id);
      onNotify?.("Post deleted");
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : "Could not delete post.",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  const locationText =
    post.placeName && post.country
      ? `${post.placeName}, ${post.country}`
      : post.placeName || post.country || null;

  const shouldTruncate = !textExpanded && post.text.length > TRUNCATE_LENGTH;
  const visibleText = shouldTruncate
    ? `${post.text.slice(0, TRUNCATE_LENGTH).trimEnd()}…`
    : post.text;

  return (
    <article
      className={`py-6 border-b border-[#1F4F5B]/20 transition-colors duration-700 ${
        isHighlighted ? "bg-[#FFEBAF]/55 -mx-3 px-3 rounded-xl" : ""
      }`}
    >
      <div className="flex items-start gap-3 sm:gap-3.5">
        {/* Author avatar */}
        <Link
          href={`/u/${post.author.username}`}
          className="shrink-0 mt-0.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
        >
          {post.author.avatarUrl ? (
            <img
              src={post.author.avatarUrl}
              alt={`${post.author.displayName} avatar`}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover"
            />
          ) : (
            <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#1F4F5B] text-[#FFEBAF] font-display text-sm flex items-center justify-center">
              {post.author.displayName.slice(0, 2).toUpperCase()}
            </span>
          )}
        </Link>

        {/* Main post body */}
        <div className="flex-1 min-w-0">
          {/* Header row: author, @handle, time, menu */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm">
                <Link
                  href={`/u/${post.author.username}`}
                  className="font-bold text-[#163E48] hover:underline truncate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                >
                  {post.author.displayName}
                </Link>
                <Link
                  href={`/u/${post.author.username}`}
                  className="text-[#2A5C69] hover:text-[#163E48] truncate"
                >
                  @{post.author.username}
                </Link>
                <span aria-hidden="true" className="text-[#2A5C69]/60">
                  ·
                </span>
                <Link
                  href={postPath}
                  className="text-[#2A5C69] hover:underline whitespace-nowrap"
                >
                  <time dateTime={post.createdAt}>
                    {formatRelativeTime(post.createdAt)}
                  </time>
                </Link>
              </div>

              {/* Quiet unboxed metadata line: topic + place/country */}
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#2A5C69]">
                {onSelectTopic ? (
                  <button
                    type="button"
                    onClick={() => onSelectTopic(post.topic)}
                    className="font-bold text-[#4C9DB0] hover:text-[#1F4F5B] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                  >
                    {TOPIC_LABELS[post.topic]}
                  </button>
                ) : (
                  <Link
                    href={`/community/feed?topic=${post.topic}`}
                    className="font-bold text-[#4C9DB0] hover:text-[#1F4F5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                  >
                    {TOPIC_LABELS[post.topic]}
                  </Link>
                )}

                {locationText && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#1F4F5B]">
                      <MapPin className="w-3.5 h-3.5 text-[#4C9DB0] shrink-0" aria-hidden="true" />
                      <span>{locationText}</span>
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Three-dot post menu */}
            <div ref={menuRef} className="relative shrink-0">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="More options for this post"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#2A5C69] hover:text-[#163E48] hover:bg-[#FFEBAF]/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
              >
                <MoreHorizontal className="w-5 h-5" aria-hidden="true" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-1 w-44 rounded-xl border-[1.5px] border-[#1F4F5B] bg-[#FFF8E0] shadow-[0_12px_28px_rgba(22,62,72,0.18)] py-1.5 z-30"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      void copyPostLink();
                    }}
                    className="w-full px-3.5 py-2 text-left text-sm font-bold text-[#163E48] hover:bg-[#FFEBAF] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Link2 className="w-4 h-4 text-[#4C9DB0]" aria-hidden="true" />
                    <span>Copy link</span>
                  </button>

                  {isAuthor ? (
                    <>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleStartEdit}
                        className="w-full px-3.5 py-2 text-left text-sm font-bold text-[#163E48] hover:bg-[#FFEBAF] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4 text-[#4C9DB0]" aria-hidden="true" />
                        <span>Edit post</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          setDeleteOpen(true);
                        }}
                        className="w-full px-3.5 py-2 text-left text-sm font-bold text-[#163E48] hover:bg-[#FFEBAF] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 text-[#163E48]" aria-hidden="true" />
                        <span>Delete post</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        if (!requireAuth(postPath)) return;
                        setReportOpen(true);
                      }}
                      className="w-full px-3.5 py-2 text-left text-sm font-bold text-[#163E48] hover:bg-[#FFEBAF] flex items-center gap-2.5 cursor-pointer"
                    >
                      <Flag className="w-4 h-4 text-[#4C9DB0]" aria-hidden="true" />
                      <span>Report</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Inline edit mode or post prose */}
          {editing ? (
            <form onSubmit={handleSaveEdit} className="mt-3 space-y-3">
              <textarea
                rows={4}
                maxLength={MAX_EDIT_TEXT}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                aria-label="Edit post text"
                className="w-full rounded-xl bg-[#FFEBAF]/40 border border-[#1F4F5B]/35 p-3 text-base text-[#163E48] focus:outline-none focus:border-[#1F4F5B] focus:ring-2 focus:ring-[#4C9DB0]/40 resize-y"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={editTopic}
                  onChange={(e) => setEditTopic(e.target.value as Topic)}
                  aria-label="Edit topic"
                  className="min-h-[38px] rounded-lg bg-[#FFEBAF]/45 border border-[#1F4F5B]/25 px-2.5 text-sm font-bold text-[#163E48] focus:outline-none focus:border-[#1F4F5B]"
                >
                  {COMMUNITY_TOPICS.map((t) => (
                    <option key={t.slug} value={t.slug}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={editPlace}
                  onChange={(e) => setEditPlace(e.target.value)}
                  placeholder="Place"
                  aria-label="Edit place"
                  className="min-h-[38px] rounded-lg bg-[#FFEBAF]/35 border border-[#1F4F5B]/25 px-2.5 text-sm text-[#163E48] focus:outline-none focus:border-[#1F4F5B]"
                />
                <input
                  type="text"
                  value={editCountry}
                  onChange={(e) => setEditCountry(e.target.value)}
                  placeholder="Country"
                  aria-label="Edit country"
                  className="min-h-[38px] rounded-lg bg-[#FFEBAF]/35 border border-[#1F4F5B]/25 px-2.5 text-sm text-[#163E48] focus:outline-none focus:border-[#1F4F5B]"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={savingEdit}
                  onClick={() => setEditing(false)}
                  className="min-h-[38px] px-4 rounded-full border border-[#1F4F5B]/40 text-sm font-bold text-[#163E48] hover:bg-[#FFEBAF] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit || !editText.trim()}
                  className="min-h-[38px] px-4 rounded-full bg-[#1F4F5B] text-[#FFEBAF] text-sm font-bold hover:bg-[#163E48] disabled:opacity-45 cursor-pointer"
                >
                  {savingEdit ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-2.5 space-y-1.5">
              <p className="text-[15px] sm:text-base text-[#163E48] leading-relaxed whitespace-pre-line break-words">
                {visibleText}
              </p>
              {post.text.length > TRUNCATE_LENGTH && !expandedByDefault && (
                <button
                  type="button"
                  onClick={() => setTextExpanded((prev) => !prev)}
                  className="text-sm font-bold text-[#1F4F5B] hover:text-[#4C9DB0] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                >
                  {textExpanded ? "Show less" : "Show more"}
                </button>
              )}
            </div>
          )}

          {/* Photos */}
          {post.images.length > 0 && (
            <div className="mt-3.5">
              <ImageCarousel
                images={post.images}
                onOpenLightbox={(idx) => {
                  setLightboxIndex(idx);
                  setLightboxOpen(true);
                }}
              />
            </div>
          )}

          {/* Action bar */}
          <PostActions
            liked={liked}
            likeCount={likeCount}
            commentCount={commentCount}
            commentsOpen={commentsOpen}
            saved={saved}
            onToggleLike={() => void handleToggleLike()}
            onToggleComments={() => {
              if (!showFullComments) {
                setCommentsOpen((prev) => !prev);
              }
            }}
            onShare={() => void handleShare()}
            onToggleSave={() => void handleToggleSave()}
          />

          {/* Inline or full comments */}
          {commentsOpen && (
            <CommentThread
              postId={post.id}
              mode={showFullComments ? "full" : "inline"}
              totalCount={commentCount}
              onCountChange={setCommentCount}
              onNotify={onNotify}
            />
          )}
        </div>
      </div>

      {/* Lightbox & dialogs */}
      <Lightbox
        images={post.images}
        currentIndex={lightboxIndex}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNavigate={setLightboxIndex}
      />

      <ReportDialog
        open={reportOpen}
        postId={post.id}
        targetLabel="this story"
        onClose={() => setReportOpen(false)}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete story?"
        description="This permanently removes your post and its comments from the community feed."
        confirmLabel="Delete post"
        destructive
        loading={deleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </article>
  );
}
