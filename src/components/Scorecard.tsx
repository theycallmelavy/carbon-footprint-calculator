import {
  AlertTriangle,
  ArrowDownRight,
  CalendarClock,
  CheckCircle2,
  Flame,
  Target,
  Wallet,
} from 'lucide-react';
import { ClimateStatus, SimulationSummary, TARGET_1_5C_TONS } from '../lib/carbonModel';

interface ScorecardProps {
  summary: SimulationSummary;
}

const STATUS_STYLES: Record<
  ClimateStatus,
  { badge: string; icon: typeof CheckCircle2; text: string }
> = {
  'on-track': {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: CheckCircle2,
    text: 'text-emerald-700',
  },
  transition: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: AlertTriangle,
    text: 'text-amber-700',
  },
  'high-impact': {
    badge: 'bg-orange-50 text-orange-900 border-orange-200',
    icon: Flame,
    text: 'text-orange-700',
  },
};

export function Scorecard({ summary }: ScorecardProps) {
  const statusStyle = STATUS_STYLES[summary.status];
  const StatusIcon = statusStyle.icon;

  const isBelowTarget = summary.gapToTargetTons <= 0;
  const gapAbs = Math.abs(summary.gapToTargetTons).toFixed(2);
  const progressRatio = Math.min(
    100,
    Math.max(4, (summary.simulatedTons / Math.max(summary.baselineTons, 15)) * 100)
  );
  const targetMarkerPct = Math.min(
    95,
    Math.max(5, (TARGET_1_5C_TONS / Math.max(summary.baselineTons, 15)) * 100)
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
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${statusStyle.badge}`}
            >
              <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {summary.statusLabel}
            </span>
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
        </div>

        {/* Visual benchmark rail */}
        <div className="mt-6 pt-4 border-t border-line">
          <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted mb-2 tabular-nums">
            <span>0 t</span>
            <span>1.5°C target: 2.5 t</span>
            <span>Scale: {Math.max(summary.baselineTons, 15).toFixed(0)} t</span>
          </div>
          <div className="relative h-3 w-full rounded-full bg-surface-subtle overflow-visible">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                summary.status === 'on-track'
                  ? 'bg-emerald-600'
                  : summary.status === 'transition'
                  ? 'bg-amber-500'
                  : 'bg-orange-600'
              }`}
              style={{ width: `${progressRatio}%` }}
            />
            <div
              className="absolute -top-1 h-5 w-0.5 bg-forest"
              style={{ left: `${targetMarkerPct}%` }}
              title="2.5 t CO2e/yr (1.5°C lifestyle target)"
            />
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
              ${Math.round(summary.totalSavingsUsd).toLocaleString()}/yr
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
