import { Link } from "wouter";
import { FlowButton } from "@/components/ui/flow-button";
import { ScrapbookSticker } from "@/components/ScrapbookStickers";
import { PageFloatingStickers } from "@/components/PageFloatingStickers";
import { RubberPostmark } from "@/components/ScrapbookElements";

export default function NotFound() {
  return (
    <div className="relative overflow-hidden min-h-screen paper-texture text-[#163E48] flex flex-col items-center justify-center p-6 text-center">
      <PageFloatingStickers variant="notfound" />
      <div className="paper-card relative z-10 max-w-md w-full rounded-3xl p-8 sm:p-10 flex flex-col items-center gap-5 -rotate-[0.75deg]">
        <span
          aria-hidden="true"
          className="scrapbook-tape scrapbook-tape--teal left-1/2 -translate-x-1/2 -top-2.5 rotate-2"
        />
        <RubberPostmark
          topText="RETURN TO SENDER • 404 •"
          bottomText="LOST POSTCARD • TRAVELMIND •"
          className="w-36 absolute -top-6 -right-6 rotate-12 opacity-60 hidden sm:block"
        />
        <div className="w-24 -rotate-6">
          <ScrapbookSticker variant="statue" />
        </div>
        <h1 className="font-display text-6xl font-extrabold text-[#163E48] leading-none">404</h1>
        <p className="scrapbook-ruled font-note text-base font-bold text-[#2A5C69] px-2">
          This postcard isn&apos;t pinned on our map yet.
        </p>
        <Link href="/">
          <FlowButton size="md" variant="primary" text="Go Home" />
        </Link>
      </div>
    </div>
  );
}
