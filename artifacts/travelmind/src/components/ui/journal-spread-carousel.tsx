import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

/** A photo or cutout sticker pinned to a spread. x / y / w are percentages of the whole spread. */
export type JournalPrint = {
  src?: string
  /** Optional React node rendered in place of an img (e.g. a ScrapbookSticker component). */
  node?: React.ReactNode
  alt?: string
  x: number
  y: number
  w: number
  rotate?: number
  caption?: string
  /** A strip of washi tape across the top instead of a polaroid border. */
  tape?: boolean
  /** Cutout sticker mode: no polaroid frame, object-fit contain, natural aspect ratio, soft drop-shadow. */
  cutout?: boolean
}

/** A handwritten note on a spread. x / y / w are percentages of the whole spread. */
export type JournalNote = {
  x: number
  y: number
  w: number
  title?: string
  body?: string
  rotate?: number
  /** "card" sits on a torn paper slip; "ink" writes straight onto the page. */
  style?: "card" | "ink"
}

/** One open double page. The image runs across both pages and folds at the spine. */
export type JournalSpread = {
  id?: string
  label?: string
  image?: string
  alt?: string
  imagePosition?: string
  /** Paper colour when there is no image, or under it while it loads. */
  paper?: string
  prints?: JournalPrint[]
  notes?: JournalNote[]
}

export type JournalAction = "more" | "share" | "delete" | "add"

export interface JournalSpreadCarouselProps {
  spreads: JournalSpread[]
  title?: string
  /** The line under the title. Defaults to the page count. */
  meta?: string
  height?: string
  initialIndex?: number
  /** Milliseconds between automatic page turns; false turns it off. Stops on the first touch. */
  autoPlay?: number | false
  /** Hide the top header chrome (view toggles, title, lock meta, search, menu chips). */
  hideChrome?: boolean
  onIndexChange?: (index: number) => void
  onAction?: (action: JournalAction, index: number) => void
  className?: string
}

// #region pose
const OPEN = 5 // the centre spread's slight V at the spine, degrees
const SIDE = 80 // how far a stacked page turns towards the middle
const FOLD = 174 // a page folding shut over its partner

export function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

/** Spread shape for a stage: 5:4 on wide stages, taller pages on a portrait phone. */
export function spreadAspect(stageW: number, stageH: number): number {
  return stageW < 640 && stageH > stageW ? 0.86 : 1.25
}

/** Spread width for a stage, keeping room for the side stacks. */
export function spreadWidth(stageW: number, stageH: number): number {
  if (stageW <= 0 || stageH <= 0) return 0
  const narrow = stageW < 640
  return Math.round(Math.min(stageW * (narrow ? 0.84 : 0.54), stageH * 0.9 * spreadAspect(stageW, stageH), 980))
}

/**
 * Where spread `p` steps from the centre sits. 0 is open in the middle; ±1 is the first
 * page of each stack, and further ones step outwards and back.
 */
export function poseFor(p: number, w: number) {
  const d = Math.abs(p)
  const a = d < 1 ? d : 1
  const s = p < 0 ? -1 : 1
  const out = d > 1 ? d - 1 : 0
  const x = s * (a * (w * 0.5 + w * 0.03) + out * w * 0.055)
  const z = -(a * w * 0.42 + out * w * 0.06)
  // Pages on the side they stack to turn edge-on; the other page folds shut over them.
  // The fold eases in (a * a) so the leaving and arriving spreads overlap mid-turn.
  const fold = a * a
  const left = p > 0 ? OPEN + (FOLD - OPEN) * fold : OPEN + (SIDE - OPEN) * a
  const right = p < 0 ? -(OPEN + (FOLD - OPEN) * fold) : -(OPEN + (SIDE - OPEN) * a)
  const shade = (deg: number) => clamp((Math.abs(deg) - OPEN) / 95, 0, 0.62)
  return {
    x,
    z,
    left,
    right,
    shadeLeft: shade(left),
    shadeRight: shade(right),
    opacity: clamp(7.2 - d, 0, 1),
    hidden: d > 7.2,
  }
}

/** Where a drag lets go: the nearest spread, nudged by the flick. */
export function settle(pos: number, velocity: number, n: number): number {
  return clamp(Math.round(pos + clamp(velocity * 0.18, -1.5, 1.5)), 0, Math.max(0, n - 1))
}

/** Tween length for a jump of `steps` spreads; longer jumps riffle faster per page. */
export function durationFor(steps: number): number {
  return steps <= 0 ? 0 : Math.round(560 * Math.sqrt(Math.min(steps, 12)))
}

export function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}
// #endregion

const FONT_DISPLAY = "var(--app-font-display, 'Balboa', 'Oswald', 'Bebas Neue', sans-serif)"
const FONT_NOTE = "var(--app-font-sans, 'Shadows Into Light', cursive, sans-serif)"

const CSS =
  `.jsc-root{position:relative;width:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden;` +
  `background:transparent;color:#163E48;font-family:${FONT_NOTE};outline:none;user-select:none;-webkit-user-select:none;container-type:inline-size;overflow-anchor:none}` +
  `.jsc-root[data-hide-chrome]{grid-template-rows:minmax(0,1fr) auto}` +
  `.jsc-root:focus-visible{box-shadow:inset 0 0 0 2px #4C9DB0;border-radius:1.5rem}` +
  `.jsc-top{position:relative;padding:max(14px,1.6cqi) max(14px,1.8cqi) 0;display:flex;justify-content:space-between;align-items:flex-start}` +
  `.jsc-group{display:flex;gap:max(8px,.8cqi)}` +
  `.jsc-chip{display:grid;place-items:center;width:clamp(34px,3.4cqi,46px);height:clamp(34px,3.4cqi,46px);border-radius:50%;border:1.5px solid #1F4F5B;padding:0;cursor:pointer;` +
  `color:#163E48;background:#FFF8E0;box-shadow:2px 2px 0 #4C9DB0;transition:background .2s}` +
  `.jsc-chip:hover{background:#FFEBAF}` +
  `.jsc-chip[aria-pressed=true]{background:#4C9DB0;color:#FFF8E0}` +
  `.jsc-chip svg{width:46%;height:46%}` +
  `.jsc-head{position:absolute;left:50%;top:max(40px,4.4cqi);transform:translateX(-50%);text-align:center;white-space:nowrap;pointer-events:none}` +
  `.jsc-title{margin:0;font-family:${FONT_DISPLAY};font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:#163E48;font-size:clamp(22px,2.7cqi,40px);line-height:1.1}` +
  `.jsc-meta{display:inline-flex;align-items:center;gap:.45em;margin-top:.4em;font-family:${FONT_NOTE};font-size:clamp(12px,1.1cqi,15px);font-weight:700;color:#2A5C69}` +
  `.jsc-meta svg{width:1.15em;height:1.15em}` +
  `.jsc-stage{position:relative;margin-top:clamp(64px,7cqi,104px);touch-action:pan-y;cursor:grab}` +
  `.jsc-root[data-hide-chrome] .jsc-stage{margin-top:0}` +
  `.jsc-stage[data-drag]{cursor:grabbing}` +
  `.jsc-floor{position:absolute;left:50%;top:50%;width:calc(var(--jsc-w) * 1.44);height:calc(var(--jsc-h) * .58);transform:translate(-50%,calc(var(--jsc-h) * .2));` +
  `background:rgba(22,62,72,.18);box-shadow:5px 5px 0 rgba(76,157,176,.55);filter:blur(calc(var(--jsc-w) * .028));border-radius:calc(var(--jsc-w) * .04);pointer-events:none}` +
  `.jsc-view{position:absolute;inset:0;perspective:calc(var(--jsc-w) * 2.3);perspective-origin:50% 46%}` +
  `.jsc-scene{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}` +
  `.jsc-item{position:absolute;left:0;top:0;transform-style:preserve-3d;visibility:hidden}` +
  `.jsc-page{position:absolute;top:calc(var(--jsc-h) * -.5);width:calc(var(--jsc-w) * .5);height:var(--jsc-h);overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;` +
  `background:#FFF8E0;box-shadow:0 1px 0 rgba(255,255,255,.5) inset}` +
  `.jsc-page[data-side=l]{left:calc(var(--jsc-w) * -.5);transform-origin:100% 50%;border-radius:calc(var(--jsc-w) * .034) 0 0 calc(var(--jsc-w) * .034)}` +
  `.jsc-page[data-side=r]{left:0;transform-origin:0 50%;border-radius:0 calc(var(--jsc-w) * .034) calc(var(--jsc-w) * .034) 0}` +
  `.jsc-sheet{position:absolute;top:0;width:var(--jsc-w);height:var(--jsc-h);pointer-events:none}` +
  `.jsc-page[data-side=l]>.jsc-sheet{left:0}` +
  `.jsc-page[data-side=r]>.jsc-sheet{left:calc(var(--jsc-w) * -.5)}` +
  `.jsc-bg{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;display:block}` +
  `.jsc-gutter{position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1.5px #1F4F5B;pointer-events:none}` +
  `.jsc-page[data-side=l] .jsc-gutter{background:linear-gradient(90deg,rgba(22,62,72,0) 82%,rgba(22,62,72,.08) 93%,rgba(22,62,72,.24))}` +
  `.jsc-page[data-side=r] .jsc-gutter{background:linear-gradient(270deg,rgba(22,62,72,0) 82%,rgba(22,62,72,.08) 93%,rgba(22,62,72,.24))}` +
  `.jsc-shade{position:absolute;inset:0;border-radius:inherit;background:#163E48;opacity:var(--jsc-s,0);pointer-events:none}` +
  `.jsc-print{position:absolute;margin:0;background:#FFFDF3;padding:3.5% 3.5% 0;box-shadow:0 .4em 1em rgba(22,62,72,.2),0 .1em .2em rgba(22,62,72,.14);font-size:calc(var(--jsc-w) * .01)}` +
  `.jsc-print img{display:block;width:100%;height:auto;max-width:none;aspect-ratio:4/5;object-fit:cover}` +
  `.jsc-print figcaption{font-family:${FONT_NOTE};font-weight:700;color:#163E48;text-align:center;font-size:calc(var(--jsc-w) * .026);line-height:1.1;padding:.35em 0 .45em}` +
  `.jsc-print[data-tape]{padding:0;background:none}` +
  `.jsc-print[data-tape]::before{content:'';position:absolute;left:50%;top:-8%;width:50%;height:16%;min-height:16px;max-height:28px;transform:translateX(-50%) rotate(-3deg);background:url('/assets/aistudio/Torn_Blue_Starry_Washi_Tape-1_3857b42a.png') center/contain no-repeat;filter:drop-shadow(0 1px 2px rgba(22,62,72,.2));z-index:2;pointer-events:none}` +
  `.jsc-print[data-tape]:nth-of-type(2n)::before{background-image:url('/assets/aistudio/washi_green_leaves_3x_7453ba02.png');transform:translateX(-50%) rotate(2deg)}` +
  `.jsc-print[data-tape]:nth-of-type(3n)::before{background-image:url('/assets/aistudio/washi_floral_rosehip_3x_6f022dfb.png');transform:translateX(-50%) rotate(-2deg)}` +
  `.jsc-print[data-tape] figcaption{position:absolute;left:0;right:0;bottom:-1.25em;color:#163E48}` +
  `.jsc-print[data-cutout]{padding:0;background:none;box-shadow:none;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 .3em .65em rgba(22,62,72,.18))}` +
  `.jsc-print[data-cutout] img{aspect-ratio:auto;object-fit:contain;width:100%;height:auto}` +
  `.jsc-print-node{width:100%;display:flex;align-items:center;justify-content:center}` +
  `.jsc-print[data-cutout] .jsc-print-node>div{width:100%;aspect-ratio:1/1;padding:12%;gap:calc(var(--jsc-w) * .014)}` +
  `.jsc-print[data-cutout] .jsc-print-node>div svg{width:38%;height:38%}` +
  `.jsc-print[data-cutout] .jsc-print-node>div span{font-size:clamp(10px,calc(var(--jsc-w) * .026),16px)}` +
  `.jsc-note{position:absolute;line-height:1.15;color:#163E48}` +
  `.jsc-note[data-style=card]{filter:drop-shadow(2px 3px 0 rgba(76,157,176,.48)) drop-shadow(0 .22em .6em rgba(22,62,72,.14))}` +
  `.jsc-note-inner{display:block;width:100%}` +
  `.jsc-note[data-style=card] .jsc-note-inner{background:#FFF8E0;padding:calc(var(--jsc-w) * .024) calc(var(--jsc-w) * .028) calc(var(--jsc-w) * .028);clip-path:polygon(0 3%,7% 0,18% 2%,31% 0,46% 2%,60% 0,74% 2%,88% 0,100% 2%,99% 100%,84% 98%,69% 100%,52% 98%,37% 100%,21% 98%,6% 100%,1% 97%)}` +
  `.jsc-note[data-style=ink]{color:#163E48}` +
  `.jsc-note b{display:block;font-family:${FONT_DISPLAY};font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#163E48;font-size:clamp(13px,calc(var(--jsc-w) * .048),30px);line-height:1.05;margin-bottom:.25em}` +
  `.jsc-note span{display:block;font-family:${FONT_NOTE};font-weight:700;color:#2A5C69;font-size:clamp(11px,calc(var(--jsc-w) * .031),19px);line-height:1.3}` +
  `.jsc-bar{display:flex;justify-content:center;align-items:center;gap:1rem;padding:clamp(8px,1.2cqi,16px) 12px clamp(14px,2cqi,24px);position:relative;z-index:2}` +
  `.jsc-chip:focus-visible{outline:2px solid #4C9DB0;outline-offset:3px}` +
  `.jsc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}` +
  `@media (prefers-reduced-motion:reduce){.jsc-chip{transition:none}}`

const ICON = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  viewBox: "0 0 24 24",
  "aria-hidden": true,
} as const

function Icon({ name }: { name: string }) {
  switch (name) {
    case "book":
      return (
        <svg {...ICON}>
          <path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
        </svg>
      )
    case "grid":
      return (
        <svg {...ICON}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      )
    case "search":
      return (
        <svg {...ICON}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.6-3.6" />
        </svg>
      )
    case "menu":
      return (
        <svg {...ICON}>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      )
    default:
      return (
        <svg {...ICON}>
          <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
          <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
        </svg>
      )
  }
}

function Sheet({ spread }: { spread: JournalSpread }) {
  return (
    <div className="jsc-sheet" style={{ background: spread.paper ?? "#FFF8E0" }}>
      {spread.image ? (
        <img
          className="jsc-bg"
          src={spread.image}
          alt=""
          draggable={false}
          decoding="async"
          style={{ maxWidth: "none", objectPosition: spread.imagePosition }}
        />
      ) : null}
      {spread.prints?.map((p, k) => (
        <figure
          key={k}
          className="jsc-print"
          data-tape={p.tape ? "" : undefined}
          data-cutout={p.cutout ? "" : undefined}
          style={{
            left: p.x + "%",
            top: p.y + "%",
            width: p.w + "%",
            transform: "rotate(" + (p.rotate ?? 0) + "deg)",
          }}
        >
          {p.node ? (
            <div className="jsc-print-node">{p.node}</div>
          ) : p.src ? (
            <img src={p.src} alt={p.alt ?? ""} draggable={false} decoding="async" style={{ maxWidth: "none" }} />
          ) : null}
          {p.caption ? <figcaption>{p.caption}</figcaption> : null}
        </figure>
      ))}
      {spread.notes?.map((t, k) => (
        <div
          key={k}
          className="jsc-note"
          data-style={t.style ?? "card"}
          style={{
            left: t.x + "%",
            top: t.y + "%",
            width: t.w + "%",
            transform: "rotate(" + (t.rotate ?? 0) + "deg)",
          }}
        >
          <div className="jsc-note-inner">
            {t.title ? <b>{t.title}</b> : null}
            {t.body ? <span>{t.body}</span> : null}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function JournalSpreadCarousel({
  spreads,
  title = "Journal",
  meta,
  height = "100svh",
  initialIndex = 0,
  autoPlay = 5000,
  hideChrome = false,
  onIndexChange,
  className,
}: JournalSpreadCarouselProps) {
  const n = spreads.length
  const start = clamp(Math.round(initialIndex), 0, Math.max(0, n - 1))
  const [index, setIndex] = React.useState(start)
  const [reduced, setReduced] = React.useState(false)
  const [dragging, setDragging] = React.useState(false)
  const rootRef = React.useRef(null as HTMLDivElement | null)
  const stageRef = React.useRef(null as HTMLDivElement | null)
  const items = React.useRef([] as (HTMLDivElement | null)[])
  const pages = React.useRef([] as (HTMLDivElement | null)[])
  const width = React.useRef(0) // cached on resize; the frame loop never measures
  const pos = React.useRef(start)
  const target = React.useRef(start)
  const tween = React.useRef(
    null as null | { from: number; to: number; t0: number; dur: number; ease: (t: number) => number },
  )
  const raf = React.useRef(0)
  const drag = React.useRef(
    null as null | { id: number; x: number; from: number; lastX: number; lastT: number; v: number; moved: boolean },
  )
  const touched = React.useRef(false)
  const reducedRef = React.useRef(false)
  const onIndexRef = React.useRef(onIndexChange)
  onIndexRef.current = onIndexChange

  const paint = React.useCallback(() => {
    const w = width.current
    if (!w) return
    for (let i = 0; i < items.current.length; i++) {
      const el = items.current[i]
      if (!el) continue
      const q = poseFor(i - pos.current, w)
      if (q.hidden) {
        el.style.visibility = "hidden"
        continue
      }
      el.style.visibility = "visible"
      el.style.opacity = String(q.opacity)
      el.style.transform = "translate3d(" + q.x.toFixed(2) + "px,0," + q.z.toFixed(2) + "px)"
      const l = pages.current[i * 2]
      const r = pages.current[i * 2 + 1]
      if (l) {
        l.style.transform = "rotateY(" + q.left.toFixed(2) + "deg)"
        l.style.setProperty("--jsc-s", q.shadeLeft.toFixed(3))
      }
      if (r) {
        r.style.transform = "rotateY(" + q.right.toFixed(2) + "deg)"
        r.style.setProperty("--jsc-s", q.shadeRight.toFixed(3))
      }
    }
  }, [])

  const frame = React.useCallback(
    (t: number) => {
      raf.current = 0
      const tw = tween.current
      if (tw) {
        const k = tw.dur > 0 ? clamp((t - tw.t0) / tw.dur, 0, 1) : 1
        pos.current = tw.from + (tw.to - tw.from) * tw.ease(k)
        if (k >= 1) tween.current = null
      }
      paint()
      if (tween.current) raf.current = requestAnimationFrame(frame)
    },
    [paint],
  )

  const kick = React.useCallback(() => {
    if (!raf.current) raf.current = requestAnimationFrame(frame)
  }, [frame])

  const go = React.useCallback(
    (to: number, ease = easeInOut) => {
      const next = clamp(to, 0, Math.max(0, n - 1))
      if (next !== target.current) {
        target.current = next
        setIndex(next)
        onIndexRef.current?.(next)
      }
      const dur = reducedRef.current ? 0 : durationFor(Math.abs(next - pos.current))
      tween.current = { from: pos.current, to: next, t0: performance.now(), dur, ease }
      kick()
    },
    [n, kick],
  )

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const on = () => {
      reducedRef.current = mq.matches
      setReduced(mq.matches)
    }
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])

  // Measure once per resize and cache it; the per-frame paint reads only the cache.
  React.useEffect(() => {
    const stage = stageRef.current
    const root = rootRef.current
    if (!stage || !root) return undefined
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const { width: sw, height: sh } = entry.contentRect
      const w = spreadWidth(sw, sh)
      width.current = w
      root.style.setProperty("--jsc-w", w + "px")
      root.style.setProperty("--jsc-h", Math.round(w / spreadAspect(sw, sh)) + "px")
      paint()
    })
    ro.observe(stage)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(raf.current)
      raf.current = 0
    }
  }, [paint])

  React.useEffect(() => {
    if (pos.current > n - 1) go(n - 1)
    else paint()
  }, [n, go, paint])

  // Turns pages on its own until someone touches it; pauses off-screen and in a hidden tab.
  React.useEffect(() => {
    const root = rootRef.current
    if (!autoPlay || reduced || n < 2 || !root) return undefined
    let visible = true
    const io = new IntersectionObserver((entries) => {
      const entry = entries[0]
      if (entry) visible = entry.isIntersecting
    })
    io.observe(root)
    const id = window.setInterval(() => {
      if (touched.current || !visible || document.hidden || drag.current) return
      go(target.current >= n - 1 ? 0 : target.current + 1)
    }, autoPlay)
    return () => {
      window.clearInterval(id)
      io.disconnect()
    }
  }, [autoPlay, reduced, n, go])

  const stop = () => {
    touched.current = true
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || n < 1) return
    stop()
    tween.current = null
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      from: pos.current,
      lastX: e.clientX,
      lastT: e.timeStamp,
      v: 0,
      moved: false,
    }
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    const w = width.current
    if (!d || d.id !== e.pointerId || !w) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true
      setDragging(true)
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    }
    if (!d.moved) return
    const dt = Math.max(1, e.timeStamp - d.lastT)
    d.v = d.v * 0.6 + (-(e.clientX - d.lastX) / (w * 0.42) / (dt / 1000)) * 0.4
    d.lastX = e.clientX
    d.lastT = e.timeStamp
    pos.current = clamp(d.from - dx / (w * 0.42), -0.3, n - 0.7)
    kick()
  }

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    setDragging(false)
    if (d.moved) {
      go(settle(pos.current, d.v, n), easeOut)
      return
    }
    const hit = (e.target as HTMLElement).closest("[data-i]")
    const i = hit ? Number(hit.getAttribute("data-i")) : target.current
    go(i)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      PageDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
      PageUp: -1,
    }
    if (e.target !== e.currentTarget) return
    if (e.key in map) go(target.current + map[e.key])
    else if (e.key === "Home") go(0)
    else if (e.key === "End") go(n - 1)
    else return
    e.preventDefault()
    stop()
  }

  // Trackpads swipe sideways; a vertical wheel is left to scroll the page.
  const wheel = React.useRef({ acc: 0, at: 0 })
  React.useEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      const w = wheel.current
      w.acc += e.deltaX
      if (Math.abs(w.acc) < 40 || e.timeStamp - w.at < 320) return
      touched.current = true
      w.at = e.timeStamp
      go(target.current + (w.acc > 0 ? 1 : -1))
      w.acc = 0
    }
    stage.addEventListener("wheel", onWheel, { passive: true })
    return () => stage.removeEventListener("wheel", onWheel)
  }, [go])

  const current = spreads[index]
  const pagesLabel = meta ?? n * 2 + " Pages"
  const isSingle = n <= 1

  const handlePrev = () => {
    if (isSingle) return
    stop()
    go(target.current <= 0 ? n - 1 : target.current - 1)
  }

  const handleNext = () => {
    if (isSingle) return
    stop()
    go(target.current >= n - 1 ? 0 : target.current + 1)
  }

  return (
    <div
      ref={rootRef}
      className={"jsc-root" + (className ? " " + className : "")}
      data-hide-chrome={hideChrome ? "" : undefined}
      style={{ height }}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={title}
      onKeyDown={onKeyDown}
    >
      <style>{CSS}</style>

      {!hideChrome ? (
        <div className="jsc-top">
          <div className="jsc-group">
            <button type="button" className="jsc-chip" aria-pressed="true" aria-label="Spread view">
              <Icon name="book" />
            </button>
            <button type="button" className="jsc-chip" aria-pressed="false" aria-label="Grid view">
              <Icon name="grid" />
            </button>
          </div>
          <div className="jsc-head">
            <h2 className="jsc-title">{title}</h2>
            <div className="jsc-meta">
              <Icon name="lock" />
              {pagesLabel}
            </div>
          </div>
          <div className="jsc-group">
            <button type="button" className="jsc-chip" aria-label="Search">
              <Icon name="search" />
            </button>
            <button type="button" className="jsc-chip" aria-label="Menu">
              <Icon name="menu" />
            </button>
          </div>
        </div>
      ) : null}

      <div
        ref={stageRef}
        className="jsc-stage"
        data-drag={dragging ? "" : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="jsc-floor" aria-hidden="true" />
        <div className="jsc-view">
          <div className="jsc-scene">
            {spreads.map((s, i) => (
              <div
                key={s.id ?? i}
                ref={(el) => {
                  items.current[i] = el
                }}
                className="jsc-item"
                data-i={i}
                role="group"
                aria-roledescription="spread"
                aria-label={(s.label ?? "Spread " + (i + 1)) + ", " + (i + 1) + " of " + n}
                aria-hidden={i !== index}
              >
                {s.alt ? <span className="jsc-sr">{s.alt}</span> : null}
                {(["l", "r"] as const).map((side, k) => (
                  <div
                    key={side}
                    ref={(el) => {
                      pages.current[i * 2 + k] = el
                    }}
                    className="jsc-page"
                    data-side={side}
                  >
                    <Sheet spread={s} />
                    <div className="jsc-gutter" />
                    <div className="jsc-shade" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* TravelMind controls pill + handwritten counter */}
      <div className="jsc-bar">
        <div className="inline-flex items-center gap-2 px-2 py-1.5 rounded-full bg-[#FFF8E0] border-2 border-[#1F4F5B] shadow-[3px_3px_0_#4C9DB0]">
          <button
            type="button"
            onClick={handlePrev}
            disabled={isSingle}
            aria-label="Previous spread"
            aria-disabled={isSingle}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[#163E48] transition-colors cursor-pointer hover:bg-[#FFEBAF] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#4C9DB0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8E0] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center justify-center gap-1.5 px-1">
            {spreads.map((s, i) => {
              const isCurrent = index === i
              return (
                <button
                  key={s.id ?? i}
                  type="button"
                  onClick={() => {
                    stop()
                    go(i)
                  }}
                  aria-label={`Go to ${s.label ?? `spread ${i + 1}`} (${i + 1} of ${n})`}
                  aria-current={isCurrent ? "true" : undefined}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#4C9DB0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8E0] ${
                    isCurrent ? "w-6 bg-[#163E48]" : "w-2 bg-[#163E48]/30 hover:bg-[#163E48]/55"
                  }`}
                />
              )
            })}
          </div>

          <button
            type="button"
            onClick={handleNext}
            disabled={isSingle}
            aria-label="Next spread"
            aria-disabled={isSingle}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[#163E48] transition-colors cursor-pointer hover:bg-[#FFEBAF] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#4C9DB0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8E0] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <span
          className="font-note text-sm sm:text-base font-bold text-[#1F4F5B] tabular-nums select-none min-w-[3.25rem] text-center"
          aria-live="polite"
        >
          {index + 1} / {n}
        </span>
      </div>

      <p className="jsc-sr" aria-live="polite">
        {current ? (current.label ?? "Spread " + (index + 1)) + ", " + (index + 1) + " of " + n : ""}
      </p>
    </div>
  )
}
