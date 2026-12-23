import { Check, HelpCircle, Share2 } from 'lucide-react';

export type AppTab = 'calculator' | 'monthly-log' | 'challenge';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenGuide: () => void;
  onShare: () => void;
  copied: boolean;
}

const NAV_TABS: { id: AppTab; label: string }[] = [
  { id: 'calculator', label: 'Calculator' },
  { id: 'monthly-log', label: '2027 Monthly Log' },
  { id: 'challenge', label: '30-Day Challenge' },
];

export function Header({
  activeTab,
  onSelectTab,
  onOpenGuide,
  onShare,
  copied,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-sm print:hidden">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 sm:gap-6 px-5 py-3 sm:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('calculator')}
          className="font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
        >
          Two Point Five
        </button>

        {/* Zone 2: Start Here + 3 top-level navigation tabs (desktop) */}
        <nav
          aria-label="Primary sections"
          className="hidden md:flex items-center gap-1 rounded-lg bg-surface-subtle p-1"
        >
          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold text-forest transition-colors hover:bg-surface whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Start here
          </button>
          <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-line" />
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[34px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                  isActive
                    ? 'bg-surface text-forest shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onShare}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-forest px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-forest-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest whitespace-nowrap shrink-0 cursor-pointer"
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

      {/* Compact mobile tab switcher */}
      <nav
        aria-label="Mobile sections"
        className="flex md:hidden items-center gap-1 border-t border-line bg-canvas/80 px-4 py-1.5 overflow-x-auto"
      >
        <button
          type="button"
          onClick={onOpenGuide}
          className="inline-flex min-h-[34px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold text-forest bg-forest-soft/70 border border-forest-border whitespace-nowrap shrink-0 cursor-pointer"
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Start here
        </button>
        {NAV_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[34px] flex-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-surface text-forest border border-forest-border'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
