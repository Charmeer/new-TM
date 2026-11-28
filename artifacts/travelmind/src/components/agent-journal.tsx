import * as React from "react"
import { ScrapbookSticker, type StickerVariant } from "@/components/ScrapbookStickers"
import JournalSpreadCarousel, { type JournalSpread } from "@/components/ui/journal-spread-carousel"

export interface AgentJournalItem {
  name: string
  role: string
  desc: string
  sticker: StickerVariant
  tag: string
}

// Everything is sized from the spread width (--jsc-w) so text scales with the book.
const size = (min: number, k: number) => `max(${min}px, calc(var(--jsc-w) * ${k}))`

function AgentSpread({ agent }: { agent: AgentJournalItem }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", height: "100%" }}>
      {/* left page: who it is */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.6em", padding: "10% 12% 10% 10%" }}>
        <span
          className="font-display uppercase tracking-widest text-[#4C9DB0]"
          style={{ fontSize: size(10, 0.02) }}
        >
          {agent.tag}
        </span>
        <h3
          className="font-display uppercase tracking-wide text-[#163E48] leading-[0.98]"
          style={{ fontSize: size(18, 0.054), margin: 0 }}
        >
          {agent.name}
        </h3>
        <p className="font-note font-bold text-[#2A5C69]" style={{ fontSize: size(11, 0.024), margin: 0 }}>
          {agent.role}
        </p>
      </div>

      {/* right page: what it does */}
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "1em", padding: "10% 10% 10% 12%" }}>
        <div
          className="bg-[#FFF8E0] rounded-xl border border-[#1F4F5B]/40 shadow-[2px_2px_0_#4C9DB0] p-1 flex items-center justify-center"
          style={{ width: size(52, 0.13), aspectRatio: "1 / 1" }}
        >
          <ScrapbookSticker variant={agent.sticker} interactive={false} className="w-full h-full object-contain" />
        </div>
        <p
          className="text-[#2A5C69] leading-relaxed border-t border-[#4C9DB0]/35 pt-2"
          style={{ fontSize: size(11, 0.026), margin: 0 }}
        >
          {agent.desc}
        </p>
      </div>
    </div>
  )
}

export function AgentJournal({
  items,
  ariaLabel = "TravelMind agents",
  className,
}: {
  items: AgentJournalItem[]
  ariaLabel?: string
  className?: string
}) {
  const spreads = React.useMemo<JournalSpread[]>(
    () =>
      items.map((agent) => ({
        id: agent.name,
        label: agent.name,
        content: <AgentSpread agent={agent} />,
      })),
    [items],
  )

  return <JournalSpreadCarousel spreads={spreads} title={ariaLabel} autoPlay={4200} className={className} />
}

export default AgentJournal
