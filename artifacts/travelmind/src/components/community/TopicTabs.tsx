import { COMMUNITY_TOPICS, type Topic } from "@/types/community";

export type FeedTabValue = "for-you" | Topic;

interface TopicTabsProps {
  selected: FeedTabValue;
  onSelect: (value: FeedTabValue) => void;
}

const TABS: Array<{ value: FeedTabValue; label: string }> = [
  { value: "for-you", label: "For you" },
  ...COMMUNITY_TOPICS.map((t) => ({ value: t.slug as FeedTabValue, label: t.label })),
];

export function TopicTabs({ selected, onSelect }: TopicTabsProps) {
  return (
    <div className="sticky top-[68px] sm:top-[76px] z-20 -mx-4 sm:mx-0 px-4 sm:px-0 bg-[#FFF8E0]/95 backdrop-blur-md border-b border-[#1F4F5B]/20">
      <div
        role="tablist"
        aria-label="Filter community feed by topic"
        className="flex items-center gap-2 overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {TABS.map((tab) => {
          const active = selected === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelect(tab.value)}
              className={`min-h-[38px] px-4 py-1.5 rounded-full text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0] ${
                active
                  ? "bg-[#1F4F5B] text-[#FFEBAF]"
                  : "bg-[#FFEBAF]/65 text-[#163E48] hover:bg-[#FFEBAF]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
