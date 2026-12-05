import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { ImagePlus, Loader2, MapPin, X } from "lucide-react";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_POST_IMAGES,
  blobToDataUrl,
  processImageToWebp,
  validateImageFile,
} from "@/lib/imageProcessor";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { COMMUNITY_TOPICS, type CreatePostInput, type Topic } from "@/types/community";

const MAX_TEXT_LENGTH = 2000;

interface DraftPhoto {
  id: string;
  previewUrl: string;
  blob: Blob;
  altText: string;
  originalName: string;
}

export interface ComposerHandle {
  focusComposer: () => void;
}

interface ComposerProps {
  defaultTopic?: Topic;
  autoFocus?: boolean;
  onCreatePost: (input: CreatePostInput) => Promise<void>;
  onNotify?: (text: string, tone?: "default" | "error") => void;
}

export const Composer = forwardRef<ComposerHandle, ComposerProps>(function Composer(
  { defaultTopic = "hidden-places", autoFocus = false, onCreatePost, onNotify },
  ref,
) {
  const { currentUser, requireAuth } = useCurrentUser();
  const [expanded, setExpanded] = useState(autoFocus);
  const [text, setText] = useState("");
  const [topic, setTopic] = useState<Topic>(defaultTopic);
  const [placeName, setPlaceName] = useState("");
  const [country, setCountry] = useState("");
  const [photos, setPhotos] = useState<DraftPhoto[]>([]);
  const [processingPhotos, setProcessingPhotos] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);
  const photosRef = useRef<DraftPhoto[]>([]);
  photosRef.current = photos;

  useEffect(() => {
    setTopic(defaultTopic);
  }, [defaultTopic]);

  useEffect(() => {
    if (!autoFocus) return;
    setExpanded(true);
    const raf = window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [autoFocus]);

  useEffect(() => {
    return () => {
      for (const p of photosRef.current) {
        URL.revokeObjectURL(p.previewUrl);
      }
    };
  }, []);

  useImperativeHandle(ref, () => ({
    focusComposer() {
      setExpanded(true);
      containerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => {
        textareaRef.current?.focus();
      }, 180);
    },
  }));

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (selected.length === 0) return;

    setPhotoError(null);
    const remaining = MAX_POST_IMAGES - photos.length;
    if (remaining <= 0) {
      setPhotoError(`You can attach up to ${MAX_POST_IMAGES} photos per post.`);
      return;
    }

    const toProcess = selected.slice(0, remaining);
    if (selected.length > remaining) {
      setPhotoError(`Only the first ${remaining} photo(s) were added (max ${MAX_POST_IMAGES}).`);
    }

    setProcessingPhotos(true);
    const added: DraftPhoto[] = [];
    const errors: string[] = [];

    for (const file of toProcess) {
      const validationError = validateImageFile(file);
      if (validationError) {
        errors.push(validationError);
        continue;
      }
      try {
        const processed = await processImageToWebp(file);
        added.push({
          id: `draft-img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          previewUrl: processed.previewUrl,
          blob: processed.blob,
          altText: "",
          originalName: processed.originalName,
        });
      } catch (err) {
        errors.push(
          err instanceof Error ? err.message : `Could not process "${file.name}".`,
        );
      }
    }

    if (added.length > 0) {
      setPhotos((prev) => [...prev, ...added]);
    }
    if (errors.length > 0) {
      setPhotoError(errors[0]);
    }
    setProcessingPhotos(false);
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => {
      const found = prev.find((p) => p.id === id);
      if (found) URL.revokeObjectURL(found.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleAltChange = (id: string, value: string) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, altText: value } : p)),
    );
  };

  const trimmed = text.trim();
  const canPost =
    trimmed.length >= 1 &&
    text.length <= MAX_TEXT_LENGTH &&
    !processingPhotos &&
    !submitting;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!requireAuth("/community/feed?compose=1")) return;
    if (!canPost) return;

    setSubmitting(true);
    setPhotoError(null);

    try {
      const preparedImages = await Promise.all(
        photos.map(async (photo, idx) => ({
          url: await blobToDataUrl(photo.blob),
          altText: photo.altText.trim() || undefined,
          position: idx,
        })),
      );

      const payload: CreatePostInput = {
        text: trimmed,
        topic,
        placeName: placeName.trim() || undefined,
        country: country.trim() || undefined,
        images: preparedImages,
      };

      // Clear immediately for instant Twitter-like feel
      const oldPhotos = [...photos];
      setText("");
      setPlaceName("");
      setCountry("");
      setPhotos([]);
      setExpanded(false);

      try {
        await onCreatePost(payload);
        for (const p of oldPhotos) URL.revokeObjectURL(p.previewUrl);
      } catch {
        // Restore draft on failure
        setText(payload.text);
        setPlaceName(payload.placeName ?? "");
        setCountry(payload.country ?? "");
        setPhotos(oldPhotos);
        setExpanded(true);
      }
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : "Could not prepare your photos.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      ref={containerRef}
      aria-label="Share a travel story"
      className="py-5 border-b border-[#1F4F5B]/20"
    >
      <form onSubmit={handleSubmit} className="flex items-start gap-3 sm:gap-4">
        {currentUser?.avatarUrl ? (
          <img
            src={currentUser.avatarUrl}
            alt={`${currentUser.displayName} avatar`}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover shrink-0 mt-0.5"
          />
        ) : (
          <span
            aria-hidden="true"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#1F4F5B]/15 text-[#163E48] font-display text-sm flex items-center justify-center shrink-0 mt-0.5"
          >
            TM
          </span>
        )}

        <div className="flex-1 min-w-0 space-y-3">
          <textarea
            ref={textareaRef}
            rows={expanded ? 4 : 2}
            maxLength={MAX_TEXT_LENGTH}
            value={text}
            onFocus={() => setExpanded(true)}
            onChange={(e) => {
              setText(e.target.value);
              if (!expanded) setExpanded(true);
            }}
            placeholder="Want to say something? Share a place you went to..."
            aria-label="Write your travel story"
            className="w-full bg-transparent text-base sm:text-lg text-[#163E48] placeholder:text-[#2A5C69]/75 resize-none focus:outline-none leading-relaxed"
          />

          {expanded && (
            <div className="space-y-3.5 pt-2 border-t border-[#1F4F5B]/15">
              {/* Topic selector + Place & Country */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label
                    htmlFor="composer-topic"
                    className="block text-xs font-bold uppercase tracking-wider text-[#2A5C69] mb-1"
                  >
                    Topic
                  </label>
                  <select
                    id="composer-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value as Topic)}
                    className="w-full min-h-[40px] rounded-lg bg-[#FFEBAF]/50 border border-[#1F4F5B]/25 px-3 text-sm font-bold text-[#163E48] focus:outline-none focus:border-[#1F4F5B] focus:ring-2 focus:ring-[#4C9DB0]/40"
                  >
                    {COMMUNITY_TOPICS.map((item) => (
                      <option key={item.slug} value={item.slug}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="composer-place"
                    className="block text-xs font-bold uppercase tracking-wider text-[#2A5C69] mb-1"
                  >
                    Place
                  </label>
                  <div className="relative">
                    <MapPin
                      aria-hidden="true"
                      className="w-3.5 h-3.5 text-[#4C9DB0] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    />
                    <input
                      id="composer-place"
                      type="text"
                      maxLength={80}
                      value={placeName}
                      onChange={(e) => setPlaceName(e.target.value)}
                      placeholder="e.g. Ine Funaya"
                      className="w-full min-h-[40px] rounded-lg bg-[#FFEBAF]/35 border border-[#1F4F5B]/25 pl-8 pr-3 text-sm text-[#163E48] placeholder:text-[#2A5C69]/65 focus:outline-none focus:border-[#1F4F5B] focus:ring-2 focus:ring-[#4C9DB0]/40"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="composer-country"
                    className="block text-xs font-bold uppercase tracking-wider text-[#2A5C69] mb-1"
                  >
                    Country
                  </label>
                  <input
                    id="composer-country"
                    type="text"
                    maxLength={60}
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g. Japan"
                    className="w-full min-h-[40px] rounded-lg bg-[#FFEBAF]/35 border border-[#1F4F5B]/25 px-3 text-sm text-[#163E48] placeholder:text-[#2A5C69]/65 focus:outline-none focus:border-[#1F4F5B] focus:ring-2 focus:ring-[#4C9DB0]/40"
                  />
                </div>
              </div>

              {/* Photo previews + alt-text inputs */}
              {photos.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {photos.map((photo, idx) => (
                    <div
                      key={photo.id}
                      className="flex items-start gap-2.5 py-2 border-b border-[#1F4F5B]/15"
                    >
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-[#1F4F5B] shrink-0">
                        <img
                          src={photo.previewUrl}
                          alt={photo.altText || `Selected photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(photo.id)}
                          aria-label={`Remove photo ${idx + 1}`}
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-[#163E48]/85 text-[#FFEBAF] flex items-center justify-center cursor-pointer hover:bg-[#163E48] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#FFEBAF]"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <label
                          htmlFor={`photo-alt-${photo.id}`}
                          className="block text-xs font-bold text-[#2A5C69]"
                        >
                          Alt text (optional)
                        </label>
                        <input
                          id={`photo-alt-${photo.id}`}
                          type="text"
                          maxLength={180}
                          value={photo.altText}
                          onChange={(e) => handleAltChange(photo.id, e.target.value)}
                          placeholder="Describe this photo..."
                          className="w-full min-h-[36px] rounded-md bg-transparent border-b border-[#1F4F5B]/30 px-1 text-sm text-[#163E48] placeholder:text-[#2A5C69]/60 focus:outline-none focus:border-[#1F4F5B]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {photoError && (
                <p role="alert" className="text-xs font-bold text-[#163E48] bg-[#FFEBAF] px-3 py-1.5 rounded-lg">
                  {photoError}
                </p>
              )}

              {/* Bottom toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ACCEPTED_IMAGE_TYPES.join(",")}
                    multiple
                    onChange={(e) => void handleFileChange(e)}
                    className="sr-only"
                    aria-label="Add photos to post"
                  />
                  <button
                    type="button"
                    disabled={processingPhotos || photos.length >= MAX_POST_IMAGES}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full text-sm font-bold text-[#1F4F5B] hover:bg-[#FFEBAF] transition-colors cursor-pointer disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                  >
                    {processingPhotos ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <ImagePlus className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>
                      {processingPhotos
                        ? "Optimizing..."
                        : `Add photos (${photos.length}/${MAX_POST_IMAGES})`}
                    </span>
                  </button>
                </div>

                <div className="flex items-center gap-3 ml-auto">
                  <span
                    className={`text-xs font-bold tabular-nums ${
                      text.length > MAX_TEXT_LENGTH - 120
                        ? "text-[#163E48]"
                        : "text-[#2A5C69]"
                    }`}
                  >
                    {text.length} / {MAX_TEXT_LENGTH}
                  </span>

                  <button
                    type="submit"
                    disabled={!canPost}
                    className="min-h-[40px] px-5 py-2 rounded-full bg-[#1F4F5B] text-[#FFEBAF] font-display uppercase tracking-wider text-sm font-bold hover:bg-[#163E48] transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
                  >
                    {submitting ? "Posting..." : currentUser ? "Post" : "Sign in to post"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </form>
    </section>
  );
});
