import { useState } from "react";
import { Bookmark, Heart, MessageCircle, Share2 } from "lucide-react";

interface PostActionsProps {
  liked: boolean;
  likeCount: number;
  commentCount: number;
  commentsOpen: boolean;
  saved: boolean;
  onToggleLike: () => void;
  onToggleComments: () => void;
  onShare: () => void;
  onToggleSave: () => void;
}

export function PostActions({
  liked,
  likeCount,
  commentCount,
  commentsOpen,
  saved,
  onToggleLike,
  onToggleComments,
  onShare,
  onToggleSave,
}: PostActionsProps) {
  const [bumping, setBumping] = useState(false);

  const handleLikeClick = () => {
    if (!liked) {
      setBumping(true);
      window.setTimeout(() => setBumping(false), 240);
    }
    onToggleLike();
  };

  return (
    <div className="flex items-center justify-between gap-2 pt-2">
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Like */}
        <button
          type="button"
          onClick={handleLikeClick}
          aria-pressed={liked}
          aria-label={liked ? `Unlike post (${likeCount} likes)` : `Like post (${likeCount} likes)`}
          className={`inline-flex items-center gap-1.5 min-h-[40px] px-2.5 rounded-full text-sm font-bold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0] ${
            liked
              ? "text-[#163E48]"
              : "text-[#2A5C69] hover:text-[#163E48] hover:bg-[#FFEBAF]/60"
          }`}
        >
          <Heart
            aria-hidden="true"
            className={`w-[19px] h-[19px] transition-transform duration-200 motion-reduce:transition-none ${
              bumping ? "scale-125" : "scale-100"
            } ${liked ? "fill-[#4C9DB0] text-[#163E48]" : "fill-transparent"}`}
          />
          <span className="tabular-nums">{likeCount}</span>
        </button>

        {/* Comment */}
        <button
          type="button"
          onClick={onToggleComments}
          aria-expanded={commentsOpen}
          aria-label={`Comments (${commentCount})`}
          className={`inline-flex items-center gap-1.5 min-h-[40px] px-2.5 rounded-full text-sm font-bold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0] ${
            commentsOpen
              ? "text-[#163E48] bg-[#FFEBAF]/70"
              : "text-[#2A5C69] hover:text-[#163E48] hover:bg-[#FFEBAF]/60"
          }`}
        >
          <MessageCircle className="w-[19px] h-[19px]" aria-hidden="true" />
          <span className="tabular-nums">{commentCount}</span>
        </button>

        {/* Share */}
        <button
          type="button"
          onClick={onShare}
          aria-label="Share post"
          className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] px-2.5 rounded-full text-sm font-bold text-[#2A5C69] hover:text-[#163E48] hover:bg-[#FFEBAF]/60 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
        >
          <Share2 className="w-[18px] h-[18px]" aria-hidden="true" />
        </button>
      </div>

      {/* Save / Bookmark */}
      <button
        type="button"
        onClick={onToggleSave}
        aria-pressed={saved}
        aria-label={saved ? "Remove from saved" : "Save post"}
        className={`inline-flex items-center justify-center min-w-[40px] min-h-[40px] px-2.5 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0] ${
          saved
            ? "text-[#163E48]"
            : "text-[#2A5C69] hover:text-[#163E48] hover:bg-[#FFEBAF]/60"
        }`}
      >
        <Bookmark
          aria-hidden="true"
          className={`w-[19px] h-[19px] ${
            saved ? "fill-[#1F4F5B] text-[#163E48]" : "fill-transparent"
          }`}
        />
      </button>
    </div>
  );
}
