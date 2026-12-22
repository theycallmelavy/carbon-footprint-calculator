import { Check, Share2 } from 'lucide-react';

interface HeaderProps {
  onShare: () => void;
  copied: boolean;
}

export function Header({ onShare, copied }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-5 py-3.5 sm:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
        >
          Footprint 1.5
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-secondary"
        >
          <a
            href="#calculator"
            className="transition-colors hover:text-ink hover:underline underline-offset-4 decoration-forest/50 whitespace-nowrap shrink-0"
          >
            Calculator
          </a>
          <a
            href="#chart"
            className="transition-colors hover:text-ink hover:underline underline-offset-4 decoration-forest/50 whitespace-nowrap shrink-0"
          >
            Chart
          </a>
          <a
            href="#simulator"
            className="transition-colors hover:text-ink hover:underline underline-offset-4 decoration-forest/50 whitespace-nowrap shrink-0"
          >
            Simulator
          </a>
          <a
            href="#methodology"
            className="transition-colors hover:text-ink hover:underline underline-offset-4 decoration-forest/50 whitespace-nowrap shrink-0"
          >
            Methodology
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onShare}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-forest px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-forest-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Link Copied
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                Share Scenario
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
