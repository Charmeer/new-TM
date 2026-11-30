import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { STICKERS, type StickerConfig } from "./stickerConfig";

if (typeof window !== "undefined") {
  try {
    gsap.registerPlugin(CustomEase);
    if (!gsap.parseEase("stickerOvershoot")) {
      CustomEase.create("stickerOvershoot", "0.34, 1.56, 0.64, 1");
    }
  } catch {
    // Fallback handled below via back.out
  }
}

type Props = {
  id?: string;
  /** Opening headline shown before cross-fading to the hero. */
  intro?: ReactNode;
  /** Main hero copy + CTAs (fades in after stickers land) */
  children: ReactNode;
};

const byId = Object.fromEntries(STICKERS.map((s) => [s.id, s])) as Record<string, StickerConfig>;

const MAX_SCROLL_OFFSET_PX = 22;
const INITIAL_BEAT_SEC = 0.3;
const MAX_STAGGER_SEC = 1.0;
const MIN_FLIGHT_SEC = 1.0;
const MAX_FLIGHT_SEC = 1.4;
const POST_LAND_SETTLE_SEC = 0.35;
const QUOTE_FADEOUT_SEC = 0.55;
const HERO_FADEIN_SEC = 0.6;

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function setIntroState(done: boolean) {
  if (typeof window === "undefined") return;
  const next = done ? "done" : "playing";
  if (document.documentElement.dataset.intro !== next) {
    document.documentElement.dataset.intro = next;
    window.dispatchEvent(
      new CustomEvent("travelmind:intro-change", { detail: { done } }),
    );
  }
}

function isReducedMotionSet(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function shuffledStratifiedDelays(count: number, maxDelaySec: number): number[] {
  if (count <= 0) return [];
  const delays = Array.from({ length: count }, (_, i) => {
    const bucketStart = i / count;
    const bucketSpan = 1 / count;
    return (bucketStart + Math.random() * bucketSpan) * maxDelaySec;
  });
  for (let i = delays.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = delays[i];
    delays[i] = delays[j];
    delays[j] = tmp;
  }
  return delays;
}

function computeOffscreenStart(
  el: HTMLElement,
  c: StickerConfig,
  stageWidth: number,
  stageHeight: number,
): { startX: number; startY: number; primaryAxis: "x" | "y" } {
  const sw = el.offsetWidth || (c.w / 100) * stageWidth;
  const sh = el.offsetHeight || sw;
  const cx = el.offsetLeft + sw / 2;
  const cy = el.offsetTop + sh / 2;

  const normLeft = cx / stageWidth;
  const normRight = (stageWidth - cx) / stageWidth;
  const normTop = cy / stageHeight;
  const normBottom = (stageHeight - cy) / stageHeight;
  const minNorm = Math.min(normLeft, normRight, normTop, normBottom);

  // Start outside nearest viewport edge + random 10–30% viewport offset
  const marginFactor = 0.1 + Math.random() * 0.2;
  const rotPad = Math.hypot(sw, sh) * 0.6;
  const crossRatio = 0.08 + Math.random() * 0.14;

  // Keep lateral/vertical entry on the sticker's own side so nothing crosses center
  const sideX = clamp((cx - stageWidth / 2) / (stageWidth / 2), -1, 1);
  const sideY = clamp((cy - stageHeight / 2) / (stageHeight / 2), -1, 1);

  if (minNorm === normLeft) {
    return {
      startX: -(el.offsetLeft + sw + rotPad + marginFactor * stageWidth),
      startY: sideY * crossRatio * stageHeight,
      primaryAxis: "x",
    };
  }
  if (minNorm === normRight) {
    return {
      startX: stageWidth - el.offsetLeft + rotPad + marginFactor * stageWidth,
      startY: sideY * crossRatio * stageHeight,
      primaryAxis: "x",
    };
  }
  if (minNorm === normTop) {
    return {
      startX: sideX * crossRatio * stageWidth,
      startY: -(el.offsetTop + sh + rotPad + marginFactor * stageHeight),
      primaryAxis: "y",
    };
  }
  return {
    startX: sideX * crossRatio * stageWidth,
    startY:
      stageHeight -
      el.offsetTop +
      (el.offsetHeight === 0 ? sw : 0) +
      rotPad +
      marginFactor * stageHeight,
    primaryAxis: "y",
  };
}

export function ScrapbookHeroTransition({ id = "home", intro, children }: Props) {
  const trackRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const introRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const initialHasIntroRef = useRef<boolean>(Boolean(intro));

  // Run once on mount with [] so parent re-renders (e.g. AuthContext resolving) never interrupt the intro.
  useLayoutEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const introEl = introRef.current;
    const content = contentRef.current;
    if (!track || !stage || !content) return;

    const els = gsap.utils.toArray<HTMLElement>(stage.querySelectorAll("[data-sticker]"));

    const setFinalRestingState = () => {
      track.removeAttribute("data-intro-pending");
      if (introEl) {
        gsap.set(introEl, { autoAlpha: 0, y: 0 });
      }
      gsap.set(content, { autoAlpha: 1, y: 0 });
      els.forEach((el) => {
        const stickerId = el.dataset.sticker!;
        const c = byId[stickerId];
        const yEl = el.querySelector<HTMLElement>(`[data-sticker-y="${stickerId}"]`);
        const rotEl = el.querySelector<HTMLElement>(`[data-sticker-rot="${stickerId}"]`);
        const popEl = el.querySelector<HTMLElement>(`[data-sticker-pop="${stickerId}"]`);

        gsap.set(el, { x: 0, opacity: 1 });
        if (yEl) gsap.set(yEl, { y: 0 });
        if (rotEl) gsap.set(rotEl, { rotation: c.rotate });
        if (popEl) gsap.set(popEl, { scale: c.scale ?? 1 });
      });
      setIntroState(true);
    };

    if (!initialHasIntroRef.current || !introEl || isReducedMotionSet()) {
      setFinalRestingState();
      return;
    }

    setIntroState(false);

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    let scrollLocked = true;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const unlockScroll = () => {
      if (!scrollLocked) return;
      scrollLocked = false;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };

    const stageWidth = stage.clientWidth || window.innerWidth || 1280;
    const stageHeight = stage.clientHeight || window.innerHeight || 800;

    // Only stagger stickers visible at the active responsive breakpoint
    const visibleEls = els.filter((el) => window.getComputedStyle(el).display !== "none");
    const delays = shuffledStratifiedDelays(visibleEls.length, MAX_STAGGER_SEC);
    const scaleEase = gsap.parseEase("stickerOvershoot") ? "stickerOvershoot" : "back.out(1.7)";

    // Initial Frame 0 state: headline visible, hero hidden, all stickers off-screen at opacity 0
    gsap.set(introEl, { autoAlpha: 1, y: 0 });
    gsap.set(content, { autoAlpha: 0, y: 18 });

    const tl = gsap.timeline({
      onComplete: () => {
        unlockScroll();
        setIntroState(true);
      },
    });

    let maxLandedTime = INITIAL_BEAT_SEC;

    visibleEls.forEach((el, idx) => {
      const stickerId = el.dataset.sticker!;
      const c = byId[stickerId];
      const yEl = el.querySelector<HTMLElement>(`[data-sticker-y="${stickerId}"]`);
      const rotEl = el.querySelector<HTMLElement>(`[data-sticker-rot="${stickerId}"]`);
      const popEl = el.querySelector<HTMLElement>(`[data-sticker-pop="${stickerId}"]`);

      const { startX, startY, primaryAxis } = computeOffscreenStart(
        el,
        c,
        stageWidth,
        stageHeight,
      );

      const rotSign = Math.random() < 0.5 ? -1 : 1;
      const rotDelta = rotSign * (40 + Math.random() * 140);
      const startRotation = c.rotate + rotDelta;
      const targetScale = c.scale ?? 1;

      const startAt = INITIAL_BEAT_SEC + delays[idx];
      const flightDur = MIN_FLIGHT_SEC + Math.random() * (MAX_FLIGHT_SEC - MIN_FLIGHT_SEC);
      const fadeDur = flightDur * 0.18;

      if (startAt + flightDur > maxLandedTime) {
        maxLandedTime = startAt + flightDur;
      }

      // Set exact off-screen starting state synchronously in JS before first paint
      gsap.set(el, { x: startX, opacity: 0 });
      if (yEl) gsap.set(yEl, { y: startY });
      if (rotEl) gsap.set(rotEl, { rotation: startRotation });
      if (popEl) gsap.set(popEl, { scale: 0.6 });

      // Separate wrappers give curved trajectory (power3 vs power2), smooth fade-in, rotation settle, and overshoot bounce with zero tween conflicts
      tl.fromTo(
        el,
        { x: startX },
        {
          x: 0,
          duration: flightDur,
          ease: primaryAxis === "x" ? "power3.out" : "power2.out",
          immediateRender: false,
        },
        startAt,
      );
      tl.fromTo(
        el,
        { opacity: 0 },
        {
          opacity: 1,
          duration: fadeDur,
          ease: "power1.out",
          immediateRender: false,
        },
        startAt,
      );
      if (yEl) {
        tl.fromTo(
          yEl,
          { y: startY },
          {
            y: 0,
            duration: flightDur,
            ease: primaryAxis === "y" ? "power3.out" : "power2.out",
            immediateRender: false,
          },
          startAt,
        );
      }
      if (rotEl) {
        tl.fromTo(
          rotEl,
          { rotation: startRotation },
          {
            rotation: c.rotate,
            duration: flightDur,
            ease: "power3.out",
            immediateRender: false,
          },
          startAt,
        );
      }
      if (popEl) {
        tl.fromTo(
          popEl,
          { scale: 0.6 },
          {
            scale: targetScale,
            duration: flightDur,
            ease: scaleEase,
            immediateRender: false,
          },
          startAt,
        );
      }
    });

    // Hidden-breakpoint stickers stay parked cleanly in resting coordinates
    els.forEach((el) => {
      if (!visibleEls.includes(el)) {
        const stickerId = el.dataset.sticker!;
        const c = byId[stickerId];
        const yEl = el.querySelector<HTMLElement>(`[data-sticker-y="${stickerId}"]`);
        const rotEl = el.querySelector<HTMLElement>(`[data-sticker-rot="${stickerId}"]`);
        const popEl = el.querySelector<HTMLElement>(`[data-sticker-pop="${stickerId}"]`);

        gsap.set(el, { x: 0, opacity: 1 });
        if (yEl) gsap.set(yEl, { y: 0 });
        if (rotEl) gsap.set(rotEl, { rotation: c.rotate });
        if (popEl) gsap.set(popEl, { scale: c.scale ?? 1 });
      }
    });

    // GSAP now owns every sticker's opacity: 0 and offscreen transform, so lift the pre-paint guard
    track.removeAttribute("data-intro-pending");

    // Wait until every sticker has landed, then cross-fade headline to the hero (~3.2s -> ~4.05-4.3s total)
    const crossFadeAt = Math.max(3.2, maxLandedTime + POST_LAND_SETTLE_SEC);
    const heroEnterAt = crossFadeAt + 0.25;

    tl.to(
      introEl,
      {
        autoAlpha: 0,
        y: -14,
        duration: QUOTE_FADEOUT_SEC,
        ease: "power2.inOut",
      },
      crossFadeAt,
    );

    tl.call(
      () => {
        unlockScroll();
        setIntroState(true);
      },
      undefined,
      heroEnterAt,
    );

    tl.to(
      content,
      {
        autoAlpha: 1,
        y: 0,
        duration: HERO_FADEIN_SEC,
        ease: "power2.out",
      },
      heroEnterAt,
    );

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        tl.kill();
        unlockScroll();
        setFinalRestingState();
      }
    };

    if (typeof reducedMotionQuery.addEventListener === "function") {
      reducedMotionQuery.addEventListener("change", handleMotionChange);
    }

    return () => {
      if (typeof reducedMotionQuery.removeEventListener === "function") {
        reducedMotionQuery.removeEventListener("change", handleMotionChange);
      }
      tl.kill();
      unlockScroll();
      setIntroState(true);
    };
  }, []);

  // Single passive scroll listener + single rAF lerp loop + IntersectionObserver pause
  // Drives ONLY `--sh-scroll-offset` on the `.sh-sticker-scroll` wrappers.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    stage.style.setProperty("--sh-scroll-offset", "0px");

    let isReduced = reducedMotionQuery.matches;
    let isInView = true;
    let rafId = 0;
    let lastScrollY = window.scrollY;
    let lastFrameTime = 0;
    let targetOffset = 0;
    let currentOffset = 0;

    const resetToRest = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      targetOffset = 0;
      currentOffset = 0;
      lastFrameTime = 0;
      stage.style.setProperty("--sh-scroll-offset", "0px");
    };

    const tick = (now: number) => {
      rafId = 0;
      if (isReduced || !isInView) {
        resetToRest();
        return;
      }

      const dt = lastFrameTime ? Math.min(48, now - lastFrameTime) : 16.667;
      lastFrameTime = now;
      const frameScale = dt / 16.667;

      targetOffset *= Math.pow(0.84, frameScale);

      const alpha = 1 - Math.pow(1 - 0.1, frameScale);
      currentOffset += (targetOffset - currentOffset) * alpha;

      if (Math.abs(currentOffset) < 0.03 && Math.abs(targetOffset) < 0.03) {
        resetToRest();
        return;
      }

      stage.style.setProperty("--sh-scroll-offset", `${currentOffset.toFixed(2)}px`);
      rafId = window.requestAnimationFrame(tick);
    };

    const handleScroll = () => {
      const nextY = window.scrollY;
      const dy = nextY - lastScrollY;
      lastScrollY = nextY;

      if (isReduced || !isInView || dy === 0) return;

      targetOffset = clamp(targetOffset - dy * 0.34, -MAX_SCROLL_OFFSET_PX, MAX_SCROLL_OFFSET_PX);

      if (!rafId) {
        lastFrameTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((entry) => entry.isIntersecting);
          isInView = visible;
          track.dataset.inview = visible ? "true" : "false";
          if (!visible) {
            resetToRest();
          } else {
            lastScrollY = window.scrollY;
          }
        },
        { rootMargin: "120px 0px" },
      );
      observer.observe(track);
    } else {
      track.dataset.inview = "true";
    }

    const handleMotionChange = (e: MediaQueryListEvent) => {
      isReduced = e.matches;
      if (isReduced) {
        resetToRest();
      } else {
        lastScrollY = window.scrollY;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    if (typeof reducedMotionQuery.addEventListener === "function") {
      reducedMotionQuery.addEventListener("change", handleMotionChange);
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (typeof reducedMotionQuery.removeEventListener === "function") {
        reducedMotionQuery.removeEventListener("change", handleMotionChange);
      }
      if (observer) {
        observer.disconnect();
      }
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <section
      ref={trackRef}
      id={id}
      data-inview="true"
      data-has-intro={initialHasIntroRef.current ? "true" : "false"}
      data-intro-pending={initialHasIntroRef.current ? "true" : undefined}
      className="sh-track"
      style={{ height: "auto" }}
    >
      <div ref={stageRef} className="sh-stage">
        {STICKERS.map((s) => (
          <div
            key={s.id}
            data-sticker={s.id}
            data-hide={s.hide}
            aria-hidden="true"
            className="sh-sticker"
            style={{ ...s.pos, "--w": s.w, zIndex: s.z } as CSSProperties}
          >
            <div className="sh-sticker-y" data-sticker-y={s.id}>
              <div className="sh-sticker-rot" data-sticker-rot={s.id}>
                <div className="sh-sticker-pop" data-sticker-pop={s.id}>
                  <div
                    className="sh-sticker-scroll"
                    style={{ "--depth": s.depth } as CSSProperties}
                  >
                    <img
                      src={s.src}
                      alt=""
                      loading="eager"
                      draggable={false}
                      decoding="async"
                      className="sh-sticker-img"
                      style={
                        {
                          "--float-y": `${s.floatY}px`,
                          "--float-rot": `${s.floatRot}deg`,
                          "--float-dur": `${s.floatDur}s`,
                          "--float-delay": `${s.floatDelay}s`,
                        } as CSSProperties
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Intro headline */}
        {intro && (
          <div ref={introRef} className="sh-layer sh-intro">
            {intro}
          </div>
        )}

        {/* Main hero copy */}
        <div
          ref={contentRef}
          className="sh-layer sh-content"
          style={initialHasIntroRef.current ? { opacity: 0, visibility: "hidden" } : undefined}
        >
          {children}
        </div>
      </div>
    </section>
  );
}
