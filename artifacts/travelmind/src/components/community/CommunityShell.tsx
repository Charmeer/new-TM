import type { ReactNode } from "react";
import { useLocation } from "wouter";
import { PlaneTakeoff } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { SterlingGateKineticNavigation } from "@/components/ui/sterling-gate-kinetic-navigation";
import { useCurrentUser } from "@/hooks/useCurrentUser";

interface CommunityShellProps {
  children: ReactNode;
  /** Use "wide" on the editorial landing page and "feed" on the centered social feed */
  variant?: "wide" | "feed";
}

export function CommunityShell({ children, variant = "wide" }: CommunityShellProps) {
  const [location, setLocation] = useLocation();
  const { user: authUser, logout } = useAuth();
  const { currentUser } = useCurrentUser();

  const navigateTo = (href: string) => {
    setLocation(href);
    window.scrollTo({ top: 0 });
  };

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigateTo(href);
  };

  const isLanding = location === "/community";
  const isFeed = location.startsWith("/community/feed");

  const accountAction = currentUser ? (
    <a
      href={`/u/${currentUser.username}`}
      onClick={(e) => handleLinkClick(e, `/u/${currentUser.username}`)}
      className="inline-flex items-center gap-2 h-9 pl-1 pr-3 rounded-full border-[1.5px] border-[#1F4F5B] bg-[rgba(255,248,224,0.95)] backdrop-blur-[8px] shadow-[0_8px_22px_rgba(22,62,72,0.14)] text-[#163E48] hover:bg-[rgba(76,157,176,0.22)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#4C9DB0]"
    >
      {currentUser.avatarUrl ? (
        <img
          src={currentUser.avatarUrl}
          alt={`${currentUser.displayName} avatar`}
          className="w-6 h-6 rounded-full border border-[#1F4F5B] object-cover shrink-0"
        />
      ) : (
        <span className="w-6 h-6 rounded-full bg-[#1F4F5B] text-[#FFEBAF] font-display text-xs flex items-center justify-center shrink-0">
          {currentUser.displayName.slice(0, 2).toUpperCase()}
        </span>
      )}
      <span className="hidden sm:inline font-display text-sm font-bold uppercase tracking-[0.06em] leading-none max-w-[120px] truncate">
        @{currentUser.username}
      </span>
    </a>
  ) : (
    <a
      href="/auth"
      onClick={(e) => handleLinkClick(e, "/auth")}
      className="inline-flex items-center justify-center h-9 px-3.5 rounded-full border-[1.5px] border-[#1F4F5B] bg-[rgba(255,248,224,0.95)] backdrop-blur-[8px] shadow-[0_8px_22px_rgba(22,62,72,0.14)] text-[#163E48] hover:bg-[rgba(76,157,176,0.22)] font-display text-sm font-bold uppercase tracking-[0.06em] leading-none transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#4C9DB0]"
    >
      Log in
    </a>
  );

  return (
    <div className="community-page min-h-screen paper-texture text-[#163E48] overflow-x-clip flex flex-col">
      <SterlingGateKineticNavigation
        hasIntro={false}
        user={authUser}
        onLogout={() => void logout()}
        onNavigate={(href) => navigateTo(href)}
        leadingAction={accountAction}
      />

      <header className="sticky top-0 z-30 border-b border-[#1F4F5B]/20 bg-[#FFF8E0]/92 backdrop-blur-md">
        <div className="w-full h-[68px] sm:h-[76px] px-4 sm:px-6 flex items-center justify-between gap-4 pr-[168px] sm:pr-[248px]">
          <div className="flex items-center gap-6 sm:gap-8 min-w-0">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, "/")}
              className="inline-flex items-center gap-2.5 font-display text-xl sm:text-2xl tracking-wide text-[#163E48] whitespace-nowrap shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
            >
              <span className="w-8 h-8 rounded-full bg-[#4C9DB0] border-[1.5px] border-[#1F4F5B] flex items-center justify-center shrink-0">
                <PlaneTakeoff className="w-4 h-4 text-[#163E48]" aria-hidden="true" />
              </span>
              <span>TRAVELMIND</span>
            </a>

            <nav aria-label="Community navigation" className="hidden sm:flex items-center gap-6">
              <a
                href="/community"
                onClick={(e) => handleLinkClick(e, "/community")}
                aria-current={isLanding ? "page" : undefined}
                className={`font-note text-base font-bold whitespace-nowrap shrink-0 rounded transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0] ${
                  isLanding
                    ? "text-[#163E48] underline decoration-[#4C9DB0] decoration-2 underline-offset-4"
                    : "text-[#2A5C69] hover:text-[#163E48] hover:underline decoration-[#4C9DB0] decoration-2 underline-offset-4"
                }`}
              >
                Community
              </a>
              <a
                href="/community/feed"
                onClick={(e) => handleLinkClick(e, "/community/feed")}
                aria-current={isFeed ? "page" : undefined}
                className={`font-note text-base font-bold whitespace-nowrap shrink-0 rounded transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0] ${
                  isFeed
                    ? "text-[#163E48] underline decoration-[#4C9DB0] decoration-2 underline-offset-4"
                    : "text-[#2A5C69] hover:text-[#163E48] hover:underline decoration-[#4C9DB0] decoration-2 underline-offset-4"
                }`}
              >
                Feed
              </a>
              <a
                href="/plan"
                onClick={(e) => handleLinkClick(e, "/plan")}
                className="font-note text-base font-bold text-[#2A5C69] hover:text-[#163E48] hover:underline decoration-[#4C9DB0] decoration-2 underline-offset-4 whitespace-nowrap shrink-0 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9DB0]"
              >
                Plan a trip
              </a>
            </nav>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className={
          variant === "wide"
            ? "flex-1 w-full"
            : "flex-1 w-full max-w-[1140px] mx-auto px-4 sm:px-6"
        }
      >
        {children}
      </main>
    </div>
  );
}
