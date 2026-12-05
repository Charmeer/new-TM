export function FeedPostSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading stories" className="divide-y divide-[#1F4F5B]/20">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="py-6 flex items-start gap-3.5 animate-pulse">
          <div className="w-11 h-11 rounded-full bg-[#1F4F5B]/15 shrink-0" />
          <div className="flex-1 space-y-3 min-w-0">
            <div className="flex items-center gap-2">
              <div className="h-4 w-28 rounded bg-[#1F4F5B]/18" />
              <div className="h-3.5 w-20 rounded bg-[#1F4F5B]/12" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-full rounded bg-[#1F4F5B]/12" />
              <div className="h-4 w-5/6 rounded bg-[#1F4F5B]/10" />
            </div>
            <div className="aspect-[16/10] w-full rounded-xl bg-[#4C9DB0]/20" />
            <div className="flex items-center gap-6 pt-1">
              <div className="h-4 w-12 rounded bg-[#1F4F5B]/12" />
              <div className="h-4 w-12 rounded bg-[#1F4F5B]/12" />
              <div className="h-4 w-8 rounded bg-[#1F4F5B]/12" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function LandingSectionSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading community stories"
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16 animate-pulse"
    >
      <div className="space-y-4">
        <div className="h-10 w-64 rounded bg-[#1F4F5B]/15" />
        <div className="flex gap-5 overflow-hidden">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="w-[290px] aspect-[3/4] shrink-0 rounded-xl bg-[#4C9DB0]/20"
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 aspect-[16/11] rounded-xl bg-[#4C9DB0]/20" />
        <div className="lg:col-span-5 space-y-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 rounded-lg bg-[#1F4F5B]/12" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function PostDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading story" className="max-w-[640px] mx-auto py-8 animate-pulse">
      <div className="h-5 w-32 rounded bg-[#1F4F5B]/15 mb-6" />
      <FeedPostSkeleton count={1} />
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div role="status" aria-label="Loading traveler profile" className="max-w-[640px] mx-auto py-8 space-y-8 animate-pulse">
      <div className="flex items-start gap-5 pb-6 border-b border-[#1F4F5B]/20">
        <div className="w-20 h-20 rounded-full bg-[#1F4F5B]/18 shrink-0" />
        <div className="flex-1 space-y-3">
          <div className="h-7 w-44 rounded bg-[#1F4F5B]/18" />
          <div className="h-4 w-28 rounded bg-[#1F4F5B]/12" />
          <div className="h-4 w-full max-w-md rounded bg-[#1F4F5B]/10" />
        </div>
      </div>
      <FeedPostSkeleton count={2} />
    </div>
  );
}
