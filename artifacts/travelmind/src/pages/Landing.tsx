import { useRef } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { FlowButton } from "@/components/ui/flow-button";
import { useScrapbookMotion } from "@/components/ScrapbookStickers";
import { PageFloatingStickers } from "@/components/PageFloatingStickers";
import { EditorialTravelSections } from "@/components/editorial/EditorialTravelSections";
import PushpinTearFooter from "@/components/ui/pushpin-tear-footer";
import { SterlingGateKineticNavigation } from "@/components/ui/sterling-gate-kinetic-navigation";
import { FlappingButterfly } from "@/components/butterfly/FlappingButterfly";
import { Plane } from "lucide-react";

// TODO: Replace with real TravelMind contact email
const CONTACT_EMAIL = "hello@example.com";

import { ScrapbookHeroTransition } from "@/components/ScrapbookHeroTransition";
import { ScrollIntroFlythrough } from "@/components/ScrollIntroFlythrough";
import { HandDrawnUnderline, RubberPostmark } from "@/components/ScrapbookElements";

export default function Landing() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const pageRef = useRef<HTMLDivElement | null>(null);
  const homeRevealRef = useRef<HTMLDivElement | null>(null);
  useScrapbookMotion(pageRef);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div ref={pageRef} className="min-h-screen paper-texture text-[#163E48] overflow-x-clip">
      {/* Floating Cream Pill Navbar + Kinetic Right-Hand Sidebar (hidden during Scene 0 intro) */}
      <SterlingGateKineticNavigation
        hasIntro={true}
        user={user}
        onLogout={() => void logout()}
        onNavigate={(href) => {
          setLocation(href);
          window.scrollTo({ top: 0 });
        }}
      />

      {/* ADDITIVE: SCROLL-DRIVEN 3D INTRO ANIMATION (ACTS 1–6) */}
      <ScrollIntroFlythrough
        revealTargetRef={homeRevealRef}
        quote={
          <div className="max-w-2xl mx-auto px-6 text-center">
            <blockquote className="font-display uppercase text-[clamp(2.5rem,6.5vw,5.25rem)] leading-[0.95] tracking-wide text-[#163E48] text-balance">
              Every journey starts in the{" "}
              <span className="text-[#4C9DB0]">mind.</span>
            </blockquote>
            <p className="mt-4 font-note text-sm sm:text-base font-bold text-[#2A5C69] tracking-widest">
              - TravelMind
            </p>
          </div>
        }
      />

      <div ref={homeRevealRef} className="intro-home-reveal">
      {/* SCROLL-SCRUBBED SCRAPBOOK HERO */}
      <ScrapbookHeroTransition id="home">
        {/* Center Hero Copy */}
        <div className="relative max-w-3xl mx-auto text-center flex flex-col items-center">
          <RubberPostmark
            topText="TRAVELMIND • EDITION 01 •"
            bottomText="WORLDWIDE • FIELD NOTES •"
            className="hidden md:block absolute -top-10 -right-12 w-44 opacity-35 rotate-[11deg]"
          />

          <div className="kinetic-badge relative inline-flex items-center mb-7 -rotate-1 bg-[#FFF8E0] border-[1.5px] border-[#1F4F5B] shadow-[3px_3px_0_#4C9DB0] px-4 py-1.5 rounded-sm">
            <span
              aria-hidden="true"
              className="scrapbook-tape scrapbook-tape--amber -top-2.5 left-1/2 -translate-x-1/2 w-14 h-3.5 rotate-2"
            />
            <span className="font-note text-sm sm:text-base font-bold tracking-wide text-[#1F4F5B]">
              Field Journal · Your AI travel mind is here
            </span>
          </div>

          <h1 className="font-display uppercase text-[clamp(3rem,7vw,5.75rem)] leading-[0.94] tracking-wide text-[#163E48] text-balance max-w-3xl">
            <span className="kinetic-line-1">TRAVEL WITH A</span>{" "}
            <span className="kinetic-cutout-mind font-display relative inline-block text-[#4C9DB0]">
              MIND
              <FlappingButterfly />
            </span>{" "}
            <span className="kinetic-word-1">OF</span>{" "}
            <span className="kinetic-word-2">ITS</span>{" "}
            <span className="kinetic-word-3">OWN.</span>
          </h1>

          <p className="kinetic-subtitle mt-6 text-base sm:text-xl text-[#2A5C69] max-w-xl leading-relaxed">
            Tell TravelMind where your head is at. It turns scattered ideas into a trip that fits you.
          </p>

          <div className="kinetic-tagline mt-3 flex flex-col items-center">
            <p className="font-note text-xs sm:text-sm text-[#1F4F5B] font-bold">
              &ldquo;Your trip, thought through.&rdquo;
            </p>
            <HandDrawnUnderline className="w-40 h-3 mt-0.5 opacity-80" />
          </div>

          <div className="kinetic-ctas mt-9 flex flex-wrap items-center justify-center gap-4">
            <FlowButton
              size="lg"
              variant="primary"
              text="Make the trip"
              onClick={() => setLocation("/plan")}
            />

            <FlowButton
              size="lg"
              variant="secondary"
              text="See how it works"
              onClick={() => scrollToSection("how-it-works")}
              className="font-semibold"
            />
          </div>
        </div>
      </ScrapbookHeroTransition>

      <div className="relative">
        <PageFloatingStickers variant="landing" />

        <div id="how-it-works" aria-hidden="true" className="h-0 scroll-mt-24" />

        {/* Merged editorial travel sections */}
        <div className="relative z-[2]">
          <EditorialTravelSections />
        </div>
      </div>

      {/* PUSHPIN TEAR FOOTER */}
      <PushpinTearFooter
        id="contact"
        className="w-full relative z-20"
        height="min(100svh, 860px)"
        sheet="#276F86"
        sheetInk="#FFF8E0"
        paper="#FFEBAF"
        paperInk="#163E48"
        fontSans="'Shadows Into Light', cursive, sans-serif"
        brand="travelmind"
        name="TravelMind"
        tagline="your trip, thought through"
        logo={
          <span className="w-10 h-10 rounded-full border-[1.5px] border-[#FFF8E0] flex items-center justify-center text-[#FFF8E0]">
            <Plane className="w-4 h-4" />
          </span>
        }
        logoHref="/"
        email={CONTACT_EMAIL}
        // TODO: Replace these placeholder URLs with real GitHub and LinkedIn profile links
        socials={[
          { icon: "github", label: "GitHub", href: "https://github.com/YOUR_GITHUB_USERNAME" },
          { icon: "linkedin", label: "LinkedIn", href: "https://linkedin.com/in/YOUR_LINKEDIN_USERNAME" },
        ]}
        newsletter={null}
        cta={{ label: "Make the trip", hint: "ready when your ideas are", href: "/plan" }}
        status={{ label: "seven AI agents, one trip", href: "/plan" }}
        mark="est. 2026"
        timeZone="Asia/Kolkata"
        timeLabel="IST"
        columns={[
          {
            title: "explore",
            links: [
              { label: "Home", href: "/" },
              { label: "How it works", href: "#how-it-works" },
              { label: "Contact", href: "#contact" },
            ],
            cta: { label: "trip", href: "/plan" },
          },
          {
            title: "account",
            links: [
              { label: "Log in", href: "/auth" },
              { label: "Sign up", href: "/auth" },
              { label: "Make the trip", href: "/plan" },
            ],
            cta: { label: "hello", href: `mailto:${CONTACT_EMAIL}` },
          },
        ]}
        chat={{ label: "say hi" }}
        sideLinks={[
          { icon: "globe", label: "how it works", href: "#how-it-works" },
          { icon: "mail", label: "contact", href: `mailto:${CONTACT_EMAIL}` },
        ]}
        copyright="© 2026 TravelMind"
        credit="made for wanderers"
        // TODO: Replace with real handle and profile link
        handle={{ label: "@your_handle", href: "https://github.com/YOUR_GITHUB_USERNAME" }}
        seed={7}
        onNavigate={(href) => {
          if (href === "/") {
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else {
            setLocation(href);
            window.scrollTo({ top: 0 });
          }
        }}
      />
      </div>
    </div>
  );
}
