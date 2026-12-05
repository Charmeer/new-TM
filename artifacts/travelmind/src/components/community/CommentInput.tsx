import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { useCurrentUser } from "@/hooks/useCurrentUser";

const MAX_COMMENT_LENGTH = 1000;

interface CommentInputProps {
  onSubmit: (body: string) => Promise<void>;
  returnTo?: string;
  placeholder?: string;
}

export function CommentInput({
  onSubmit,
  returnTo,
  placeholder = "Add a comment...",
}: CommentInputProps) {
  const { currentUser, requireAuth } = useCurrentUser();
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const trimmed = body.trim();
  const canSend = trimmed.length >= 1 && body.length <= MAX_COMMENT_LENGTH && !submitting;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!requireAuth(returnTo)) return;
    if (!canSend) return;

    const toSend = trimmed;
    setBody("");
    setSubmitting(true);
    try {
      await onSubmit(toSend);
    } catch {
      // Restore draft if submission fails
      setBody(toSend);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="pt-2">
      <div className="flex items-center gap-2.5">
        {currentUser?.avatarUrl ? (
          <img
            src={currentUser.avatarUrl}
            alt={`${currentUser.displayName} avatar`}
            className="w-7 h-7 rounded-full object-cover shrink-0"
          />
        ) : (
          <span
            aria-hidden="true"
            className="w-7 h-7 rounded-full bg-[#1F4F5B]/15 text-[#163E48] font-display text-xs flex items-center justify-center shrink-0"
          >
            TM
          </span>
        )}

        <div className="flex-1 min-w-0 flex items-center gap-2 border-b border-[#1F4F5B]/30 focus-within:border-[#1F4F5B] transition-colors pb-1">
          <input
            type="text"
            value={body}
            maxLength={MAX_COMMENT_LENGTH}
            onChange={(e) => setBody(e.target.value)}
            placeholder={
              currentUser ? placeholder : "Sign in to join the conversation..."
            }
            aria-label="Write a comment"
            className="w-full min-h-[36px] bg-transparent text-sm sm:text-base text-[#163E48] placeholder:text-[#2A5C69]/70 focus:outline-none"
          />

          {body.length > 0 && (
            <span className="text-[11px] font-bold tabular-nums text-[#2A5C69] shrink-0">
              {body.length}/{MAX_COMMENT_LENGTH}
            </span>
          )}

          <button
            type="submit"
            disabled={!canSend}
            aria-label="Send comment"
            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-full text-[#1F4F5B] hover:bg-[#FFEBAF] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </form>
  );
}
