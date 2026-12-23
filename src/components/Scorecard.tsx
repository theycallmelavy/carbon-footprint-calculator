import {
  AlertTriangle,
  ArrowDownRight,
  CalendarClock,
  CheckCircle2,
  Flame,
  Info,
  Target,
  Wallet,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  ClimateStatus,
  CurrencyCode,
  formatMoney,
  SimulationSummary,
  TARGET_1_5C_TONS,
  TRANSITION_ZONE_MAX_TONS,
} from '../lib/carbonModel';

interface ScorecardProps {
  summary: SimulationSummary;
  currency: CurrencyCode;
}

const STATUS_STYLES: Record<
  ClimateStatus,
  { badge: string; dot: string; icon: typeof CheckCircle2; text: string; shortDesc: string }
> = {
  'on-track': {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
    icon: CheckCircle2,
    text: 'text-emerald-700',
    shortDesc: 'Within the 2030 Paris-aligned 1.5°C per-person budget.',
  },
  transition: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
    icon: AlertTriangle,
    text: 'text-amber-700',
    shortDesc:
      'Lower than a high-impact lifestyle (~50% below the 15 t US average), but still above the 2.5 t 1.5°C budget.',
  },
  'high-impact': {
    badge: 'bg-orange-50 text-orange-900 border-orange-200',
    dot: 'bg-orange-600',
    icon: Flame,
    text: 'text-orange-700',
    shortDesc:
      'More than 3× the 1.5°C lifestyle target — largest cuts come from clean power, mobility, flights, and diet.',
  },
};

const ZONE_GUIDE: {
  id: ClimateStatus;
  label: string;
  range: string;
  meaning: string;
}[] = [
  {
    id: 'on-track',
    label: 'On Track (1.5°C)',
    range: '≤ 2.5 t/yr',
    meaning: 'Meets the UNEP / Hot or Cool 2030 per-person lifestyle target.',
  },
  {
    id: 'transition',
    label: 'Transition Zone',
    range: '2.5 – 7.5 t/yr',
    meaning: 'Halfway down from the ~15 t US average; steady progress, more cuts needed.',
  },
  {
    id: 'high-impact',
    label: 'High Impact',
    range: '> 7.5 t/yr',
    meaning: 'More than 3× the 1.5°C budget; high leverage for fast reductions.',
  },
];

export function Scorecard({ summary, currency }: ScorecardProps) {
  const [zoneOpen, setZoneOpen] = useState(false);
  const [confidenceOpen, setConfidenceOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const confidenceRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!zoneOpen && !confidenceOpen) return;
    function onOutside(e: MouseEvent) {
      if (zoneOpen && popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setZoneOpen(false);
      }
      if (
        confidenceOpen &&
        confidenceRef.current &&
        !confidenceRef.current.contains(e.target as Node)
      ) {
        setConfidenceOpen(false);
      }
    }
    function onEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setZoneOpen(false);
        setConfidenceOpen(false);
      }
    }
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [zoneOpen, confidenceOpen]);

  const statusStyle = STATUS_STYLES[summary.status];
  const StatusIcon = statusStyle.icon;

  const isBelowTarget = summary.gapToTargetTons <= 0;
  const gapAbs = Math.abs(summary.gapToTargetTons).toFixed(2);
  const scaleMax = Math.max(summary.baselineTons, 15);
  const progressRatio = Math.min(100, Math.max(4, (summary.simulatedTons / scaleMax) * 100));
  const targetMarkerPct = Math.min(95, Math.max(5, (TARGET_1_5C_TONS / scaleMax) * 100));
  const transitionMarkerPct = Math.min(
    95,
    Math.max(10, (TRANSITION_ZONE_MAX_TONS / scaleMax) * 100)
  );
  const isAtPersonalHalf = summary.simulatedTons <= summary.personalHalfMilestoneTons + 0.005;

  return (
    <section aria-label="North-star climate scorecard" className="grid gap-4 lg:grid-cols-12">
      {/* Primary focal metric card: Baseline vs Simulated */}
      <div className="lg:col-span-5 rounded-xl border border-line bg-surface p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-ink-secondary">
              Simulated Annual Footprint
            </span>

            {/* Interactive status badge with zone explanation popover */}
            <div ref={popoverRef} className="relative">
              <button
                type="button"
                onClick={() => setZoneOpen((prev) => !prev)}
                aria-expanded={zoneOpen}
                aria-haspopup="dialog"
                title="Click to see what On Track, Transition Zone, and High Impact mean"
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${statusStyle.badge}`}
              >
                <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                {summary.statusLabel}
                <Info className="h-3 w-3 opacity-70" aria-hidden="true" />
              </button>

              {zoneOpen && (
                <div
                  role="dialog"
                  aria-label="Climate zone definitions"
                  className="absolute right-0 z-30 mt-2 w-[min(320px,calc(100vw-3rem))] rounded-xl border border-line bg-surface p-3.5 shadow-lg"
                >
                  <p className="text-xs font-semibold text-ink mb-2">
                    What each status zone means
                  </p>
                  <div className="space-y-2">
                    {ZONE_GUIDE.map((zone) => {
                      const zStyle = STATUS_STYLES[zone.id];
                      const ZIcon = zStyle.icon;
                      const isCurrent = summary.status === zone.id;
                      return (
                        <div
                          key={zone.id}
                          className={`rounded-lg border p-2.5 text-xs ${
                            isCurrent
                              ? zStyle.badge
                              : 'border-line/70 bg-canvas text-ink-secondary'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 font-semibold">
                            <span className="inline-flex items-center gap-1.5">
                              <ZIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              {zone.label}
                            </span>
                            <span className="font-mono text-[11px] tabular-nums">
                              {zone.range}
                            </span>
                          </div>
                          <p
                            className={`mt-1 text-[11px] leading-relaxed ${
                              isCurrent ? 'opacity-90' : 'text-ink-muted'
                            }`}
                          >
                            {zone.meaning}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink tabular-nums">
              {summary.simulatedTons.toFixed(2)}
            </span>
            <span className="text-sm font-medium text-ink-secondary">t CO2e/yr</span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary font-mono tabular-nums">
            <span>Baseline: {summary.baselineTons.toFixed(2)} t</span>
            <span aria-hidden="true" className="text-line-strong">
              ·
            </span>
            {summary.reductionKg > 0.5 ? (
              <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-700">
                <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                {summary.reductionPct.toFixed(1)}% cut (-{summary.reductionTons.toFixed(2)} t)
              </span>
            ) : (
              <span className="text-ink-muted">No levers active yet</span>
            )}
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-ink-secondary">
            {statusStyle.shortDesc}
          </p>

          {/* Transparent uncertainty range & data confidence */}
          <div ref={confidenceRef} className="relative mt-3 inline-block">
            <button
              type="button"
              onClick={() => setConfidenceOpen((prev) => !prev)}
              aria-expanded={confidenceOpen}
              aria-haspopup="dialog"
              className="inline-flex flex-wrap items-center gap-1.5 rounded-md border border-line bg-canvas px-2.5 py-1 text-[11px] font-mono text-ink-secondary transition-colors hover:border-line-strong hover:text-ink cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <span className="font-sans font-semibold text-ink">
                Range:
              </span>
              <span>
                {summary.confidence.lowTons.toFixed(2)}–{summary.confidence.highTons.toFixed(2)} t (±{summary.confidence.uncertaintyPct}%)
              </span>
              <span aria-hidden="true" className="text-line-strong">
                ·
              </span>
              <span className="font-sans font-medium text-forest">
                {summary.confidence.level} ({summary.confidence.scorePct}%)
              </span>
              <Info className="h-3 w-3 opacity-70 print:hidden" aria-hidden="true" />
            </button>

            {confidenceOpen && (
              <div
                role="dialog"
                aria-label="Estimate precision breakdown"
                className="absolute left-0 z-30 mt-2 w-[min(320px,calc(100vw-3rem))] rounded-xl border border-line bg-surface p-3.5 shadow-lg print:hidden"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-ink">
                    Estimate Precision ({summary.confidence.scorePct}/100)
                  </p>
                  <span className="font-mono text-[11px] font-semibold text-forest tabular-nums">
                    ±{summary.confidence.uncertaintyPct}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-line overflow-hidden">
                  <div
                    className="h-full rounded-full bg-forest transition-all duration-300"
                    style={{ width: `${summary.confidence.scorePct}%` }}
                  />
                </div>
                <p className="mt-2.5 text-[11px] font-semibold text-ink-secondary">
                  Inputs refining this estimate:
                </p>
                <ul className="mt-1 space-y-1 text-[11px] text-ink-secondary list-disc pl-4">
                  {summary.confidence.verifiedItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                {summary.confidence.tips.length > 0 && (
                  <>
                    <p className="mt-2.5 text-[11px] font-semibold text-ink-secondary">
                      To narrow the range further:
                    </p>
                    <ul className="mt-1 space-y-1 text-[11px] text-forest list-disc pl-4">
                      {summary.confidence.tips.map((tip) => (
                        <li key={tip}>{tip}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Visual benchmark rail with all 3 zones clearly marked */}
        <div className="mt-5 pt-4 border-t border-line">
          <div className="relative h-3 w-full rounded-full bg-surface-subtle overflow-visible">
            <div
              className={`h-full rounded-full transition-all duration-300 ${statusStyle.dot}`}
              style={{ width: `${progressRatio}%` }}
            />
            <div
              className="absolute -top-1 h-5 w-0.5 bg-emerald-700"
              style={{ left: `${targetMarkerPct}%` }}
              title="2.5 t CO2e/yr — On Track (1.5°C target)"
            />
            <div
              className="absolute -top-1 h-5 w-0.5 bg-amber-600/80"
              style={{ left: `${transitionMarkerPct}%` }}
              title="7.5 t CO2e/yr — Transition Zone ceiling (~50% below US avg)"
            />
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
              On Track ≤ 2.5 t
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
              Transition 2.5–7.5 t
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <span className="h-2 w-2 rounded-full bg-orange-600" aria-hidden="true" />
              High Impact &gt; 7.5 t
            </span>
          </div>
        </div>
      </div>

      {/* 4 secondary science-based target metrics */}
      <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
        {/* Gap to 1.5°C */}
        <div className="rounded-xl border border-line bg-surface p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              Gap to 1.5°C Target (2.5 t/yr)
            </span>
            <Target className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          </div>
          <div className="mt-3">
            <p className="font-display text-2xl font-bold text-ink tabular-nums">
              {isBelowTarget ? `-${gapAbs} t` : `+${gapAbs} t`}
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              {isBelowTarget
                ? 'Below the 2030 Paris 1.5°C lifestyle budget.'
                : 'Above the 2.5 t/yr budget · Transition zone ends at 7.5 t.'}
            </p>
          </div>
        </div>

        {/* Personal 50% Cut Milestone */}
        <div className="rounded-xl border border-line bg-surface p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              Personal 50% Cut Milestone
            </span>
            <ArrowDownRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          </div>
          <div className="mt-3">
            <p className="font-display text-2xl font-bold text-ink tabular-nums">
              {summary.personalHalfMilestoneTons.toFixed(2)} t/yr
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              {isAtPersonalHalf
                ? 'Milestone reached in this simulation.'
                : `${(summary.simulatedTons - summary.personalHalfMilestoneTons).toFixed(2)} t left to halve your baseline.`}
            </p>
          </div>
        </div>

        {/* 2027 Personal Carbon Overshoot Date */}
        <div className="rounded-xl border border-line bg-surface p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              2027 Carbon Overshoot Date
            </span>
            <CalendarClock className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          </div>
          <div className="mt-3">
            <p
              className={`font-display text-xl sm:text-2xl font-bold tracking-tight ${
                summary.overshootDays === null ? 'text-emerald-700' : 'text-ink'
              }`}
            >
              {summary.overshootDays === null
                ? 'No Overshoot'
                : summary.overshootDateLabel}
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              {summary.overshootDays === null
                ? 'Within 1.5°C Budget for the full year.'
                : `2.5 t annual budget exhausted on day ${summary.overshootDays} of 2027.`}
            </p>
          </div>
        </div>

        {/* Estimated Annual Cost Savings */}
        <div className="rounded-xl border border-line bg-surface p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              Est. Annual Cost Savings
            </span>
            <Wallet className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          </div>
          <div className="mt-3">
            <p className="font-display text-2xl font-bold text-forest tabular-nums">
              {formatMoney(summary.totalSavingsUsd, currency)}/yr
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              Combined fuel, utility, flight, food, and retail co-benefits.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
