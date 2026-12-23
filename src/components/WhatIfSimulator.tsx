import {
  Check,
  ChevronDown,
  LayoutGrid,
  ListOrdered,
  RotateCcw,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CurrencyCode,
  EffortLevel,
  formatMoney,
  LeverResult,
  SimulatorToggles,
  TARGET_1_5C_TONS,
  TargetLens,
} from '../lib/carbonModel';

interface WhatIfSimulatorProps {
  levers: LeverResult[];
  toggles: SimulatorToggles;
  currency: CurrencyCode;
  baselineTons: number;
  targetLens: TargetLens;
  pathFeedback: {
    lens: TargetLens;
    reachedTarget: boolean;
    achievedTons: number;
    targetTons: number;
    selectedCount: number;
  } | null;
  onToggle: (key: keyof SimulatorToggles) => void;
  onApplyPath: (lens: TargetLens) => void;
  onResetAll: () => void;
  onEnableAll: () => void;
}

const CATEGORIES: LeverResult['category'][] = [
  'Home Energy',
  'Mobility',
  'Diet',
  'Consumption',
];

type SimulatorViewMode = 'category' | 'ranked';

const EFFORT_WEIGHT: Record<EffortLevel, number> = {
  Low: 1,
  Medium: 1.8,
  High: 3,
};

const EFFORT_STYLES: Record<EffortLevel, string> = {
  Low: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  Medium: 'text-amber-800 bg-amber-50 border-amber-200',
  High: 'text-slate-700 bg-surface-subtle border-line',
};

const EFFORT_LABELS: Record<EffortLevel, string> = {
  Low: 'Low effort',
  Medium: 'Med effort',
  High: 'High effort',
};

export function WhatIfSimulator({
  levers,
  toggles,
  currency,
  baselineTons,
  targetLens,
  pathFeedback,
  onToggle,
  onApplyPath,
  onResetAll,
  onEnableAll,
}: WhatIfSimulatorProps) {
  const [viewMode, setViewMode] = useState<SimulatorViewMode>('category');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const activeCount = Object.values(toggles).filter(Boolean).length;
  const halfTargetTons = baselineTons * 0.5;

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  const rankedData = useMemo(() => {
    const actionable = levers
      .filter((l) => l.applicable && l.savedKg > 0.5)
      .sort((a, b) => {
        const scoreA = a.savedKg / EFFORT_WEIGHT[a.effort];
        const scoreB = b.savedKg / EFFORT_WEIGHT[b.effort];
        if (Math.abs(scoreB - scoreA) > 1) return scoreB - scoreA;
        return b.savedKg - a.savedKg;
      });
    const inactive = levers.filter((l) => !l.applicable || l.savedKg <= 0.5);
    const maxSavedKg = actionable.reduce((m, l) => Math.max(m, l.savedKg), 1);

    const bucketTotals = (effort: EffortLevel) => {
      const items = actionable.filter((l) => l.effort === effort);
      return {
        count: items.length,
        totalKg: items.reduce((s, l) => s + l.savedKg, 0),
      };
    };

    return {
      actionable,
      inactive,
      maxSavedKg,
      low: bucketTotals('Low'),
      medium: bucketTotals('Medium'),
      high: bucketTotals('High'),
    };
  }, [levers]);

  function selectPath(lens: TargetLens) {
    setMenuOpen(false);
    onApplyPath(lens);
  }

  function renderLeverRow(
    lever: LeverResult,
    options?: { rank?: number; maxSavedKg?: number }
  ) {
    const isOn = toggles[lever.key];
    const barPct =
      options?.maxSavedKg && lever.savedKg > 0.5
        ? Math.max(6, Math.min(100, (lever.savedKg / options.maxSavedKg) * 100))
        : 0;

    return (
      <div
        key={lever.key}
        className={`py-3.5 px-2.5 -mx-2.5 rounded-lg transition-colors flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
          isOn ? 'bg-forest-soft/60' : 'hover:bg-canvas/80'
        }`}
      >
        <div className="min-w-0 flex-1 pr-2">
          <div className="flex items-start gap-3">
            {/* Accessible switch control */}
            <button
              type="button"
              role="switch"
              aria-checked={isOn}
              aria-label={lever.title}
              onClick={() => onToggle(lever.key)}
              className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                isOn ? 'bg-forest' : 'bg-line-strong'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ${
                  isOn ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {options?.rank !== undefined && (
                  <span className="font-mono text-[11px] font-bold text-forest tabular-nums">
                    #{options.rank}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onToggle(lever.key)}
                  className="text-left text-sm font-semibold text-ink cursor-pointer hover:text-forest transition-colors"
                >
                  {lever.title}
                </button>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
                <span
                  className={`inline-flex items-center rounded border px-1.5 py-0.5 font-semibold leading-none ${EFFORT_STYLES[lever.effort]}`}
                >
                  {EFFORT_LABELS[lever.effort]}
                </span>
                <span className="text-ink-muted">{lever.effortNote}</span>
                {options?.rank !== undefined && (
                  <>
                    <span aria-hidden="true" className="text-line-strong">
                      ·
                    </span>
                    <span className="text-ink-muted">{lever.category}</span>
                  </>
                )}
              </div>

              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                {lever.description}
              </p>

              {barPct > 0 && (
                <div className="mt-2 flex items-center gap-2 max-w-xs">
                  <div className="h-1.5 flex-1 rounded-full bg-line overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isOn ? 'bg-forest' : 'bg-emerald-600/70'
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              )}

              {lever.note && (
                <p className="mt-1 text-xs font-medium text-forest">{lever.note}</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 pl-14 sm:pl-0 sm:text-right shrink-0 font-mono tabular-nums">
          <div>
            <div
              className={`text-sm font-semibold ${
                lever.savedKg > 0.5
                  ? isOn
                    ? 'text-emerald-700'
                    : 'text-ink'
                  : 'text-ink-muted'
              }`}
            >
              {lever.savedKg > 0.5
                ? `-${Math.round(lever.savedKg).toLocaleString()} kg/yr`
                : '0 kg/yr'}
            </div>
            <div className="text-[11px] text-ink-muted">
              {lever.savedUsd > 0.5
                ? `~${formatMoney(lever.savedUsd, currency)}/yr saved`
                : `${formatMoney(0, currency)}/yr`}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section
      id="simulator"
      aria-labelledby="simulator-heading"
      className="scroll-mt-20 rounded-xl border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3">
        <div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-forest" aria-hidden="true" />
            <h2 id="simulator-heading" className="text-xl font-semibold tracking-tight text-ink">
              What-If Reduction Simulator
            </h2>
          </div>
          <p className="mt-1 text-sm text-ink-secondary">
            Toggle 10 realistic actions or pick a target path below. Already-adopted habits safely show 0 kg saved.
          </p>
        </div>

        {/* Controls row: Target Path dropdown + Enable All + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-forest px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-forest-hover cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                <Target className="h-3.5 w-3.5" aria-hidden="true" />
                {targetLens === 'target-1-5c'
                  ? 'Path: 1.5°C (2.5 t)'
                  : `Path: 50% by 2030 (${halfTargetTons.toFixed(1)} t)`}
                <ChevronDown className="h-3.5 w-3.5 opacity-85" aria-hidden="true" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Choose target reduction path"
                  className="absolute left-0 z-30 mt-2 w-[min(300px,calc(100vw-3rem))] rounded-xl border border-line bg-surface p-1.5 shadow-lg"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => selectPath('target-1-5c')}
                    className={`w-full rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      targetLens === 'target-1-5c'
                        ? 'bg-forest-soft text-ink'
                        : 'hover:bg-canvas text-ink'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">
                        1.5°C Path (≤ {TARGET_1_5C_TONS.toFixed(1)} t/yr)
                      </span>
                      {targetLens === 'target-1-5c' && (
                        <Check className="h-3.5 w-3.5 text-forest shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-ink-secondary">
                      Paris-aligned global per-person budget. Selects the fewest high-impact levers to reach 2.5 t/yr.
                    </p>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => selectPath('fifty-pct-2030')}
                    className={`mt-1 w-full rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      targetLens === 'fifty-pct-2030'
                        ? 'bg-forest-soft text-ink'
                        : 'hover:bg-canvas text-ink'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">
                        50% by 2030 Path (≤ {halfTargetTons.toFixed(2)} t/yr)
                      </span>
                      {targetLens === 'fifty-pct-2030' && (
                        <Check className="h-3.5 w-3.5 text-forest shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-ink-secondary">
                      Halves your personal baseline emissions without overwhelming you — shown alongside the 2.5 t line on the chart.
                    </p>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onEnableAll}
              className="inline-flex min-h-[38px] items-center rounded-lg border border-forest-border bg-forest-soft px-3 py-1.5 text-xs font-semibold text-forest transition-colors hover:bg-forest/15 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              Enable All
            </button>
            <button
              type="button"
              onClick={onResetAll}
              disabled={activeCount === 0}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:text-ink disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset ({activeCount})
            </button>
          </div>

          {/* View mode switch: By Category vs Effort vs Impact */}
          <div
            role="tablist"
            aria-label="Action display mode"
            className="inline-flex rounded-lg bg-surface-subtle p-1 gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'category'}
              onClick={() => setViewMode('category')}
              className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'category'
                  ? 'bg-surface text-forest shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              By Category
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'ranked'}
              onClick={() => setViewMode('ranked')}
              className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'ranked'
                  ? 'bg-surface text-forest shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
              Effort vs. Impact
            </button>
          </div>
        </div>

        {/* Inline honest feedback after applying a path */}
        {pathFeedback && (
          <div
            className={`rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed ${
              pathFeedback.reachedTarget
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                : 'border-amber-200 bg-amber-50/80 text-amber-900'
            }`}
          >
            {pathFeedback.selectedCount === 0 ? (
              <>
                Already within the{' '}
                <strong>
                  {pathFeedback.lens === 'target-1-5c'
                    ? '1.5°C (2.5 t/yr)'
                    : `50% by 2030 (${pathFeedback.targetTons.toFixed(2)} t/yr)`}
                </strong>{' '}
                target ({pathFeedback.achievedTons.toFixed(2)} t/yr baseline).
              </>
            ) : pathFeedback.reachedTarget ? (
              <>
                Applied{' '}
                <strong>
                  {pathFeedback.lens === 'target-1-5c' ? '1.5°C Path' : '50% by 2030 Path'}
                </strong>{' '}
                ({pathFeedback.selectedCount} lever{pathFeedback.selectedCount === 1 ? '' : 's'}{' '}
                selected): brings your footprint to{' '}
                <strong className="font-mono tabular-nums">
                  {pathFeedback.achievedTons.toFixed(2)} t/yr
                </strong>{' '}
                (target ≤ {pathFeedback.targetTons.toFixed(2)} t/yr).
              </>
            ) : (
              <>
                Closest possible with these 10 levers is{' '}
                <strong className="font-mono tabular-nums">
                  {pathFeedback.achievedTons.toFixed(2)} t/yr
                </strong>{' '}
                (still{' '}
                <strong className="font-mono tabular-nums">
                  +{(pathFeedback.achievedTons - pathFeedback.targetTons).toFixed(2)} t
                </strong>{' '}
                above the {pathFeedback.targetTons.toFixed(2)} t/yr target). Multiple flights or high household demand usually need deeper cuts over time.
              </>
            )}
          </div>
        )}
      </div>

      {viewMode === 'category' ? (
        <div className="mt-6 space-y-6">
          {CATEGORIES.map((category) => {
            const group = levers.filter((l) => l.category === category);
            return (
              <div key={category}>
                <h3 className="text-xs font-semibold tracking-wide text-ink-muted pb-2 border-b border-line">
                  {category}
                </h3>
                <div className="mt-2 divide-y divide-line/70">
                  {group.map((lever) => renderLeverRow(lever))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {/* Compact Effort vs Impact bucket summary */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3">
              <p className="text-[11px] font-semibold text-emerald-900">Quick Wins</p>
              <p className="mt-0.5 text-[11px] text-emerald-800/80">
                Low effort · {rankedData.low.count} {rankedData.low.count === 1 ? 'lever' : 'levers'}
              </p>
              <p className="mt-1 font-mono text-xs font-bold text-emerald-900 tabular-nums">
                -{Math.round(rankedData.low.totalKg).toLocaleString()} kg/yr
              </p>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3">
              <p className="text-[11px] font-semibold text-amber-900">Strategic Shifts</p>
              <p className="mt-0.5 text-[11px] text-amber-800/80">
                Med effort · {rankedData.medium.count}{' '}
                {rankedData.medium.count === 1 ? 'lever' : 'levers'}
              </p>
              <p className="mt-1 font-mono text-xs font-bold text-amber-900 tabular-nums">
                -{Math.round(rankedData.medium.totalKg).toLocaleString()} kg/yr
              </p>
            </div>
            <div className="rounded-lg border border-line bg-canvas p-3">
              <p className="text-[11px] font-semibold text-ink">Big Upgrades</p>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                High effort · {rankedData.high.count}{' '}
                {rankedData.high.count === 1 ? 'lever' : 'levers'}
              </p>
              <p className="mt-1 font-mono text-xs font-bold text-ink tabular-nums">
                -{Math.round(rankedData.high.totalKg).toLocaleString()} kg/yr
              </p>
            </div>
          </div>

          <p className="text-xs text-ink-secondary">
            Ranked by <strong>impact per unit of effort</strong> (highest carbon cut with the least cost or friction first).
          </p>

          {rankedData.actionable.length > 0 ? (
            <div className="divide-y divide-line/70 border-t border-line">
              {rankedData.actionable.map((lever, idx) =>
                renderLeverRow(lever, {
                  rank: idx + 1,
                  maxSavedKg: rankedData.maxSavedKg,
                })
              )}
            </div>
          ) : (
            <p className="rounded-lg border border-line bg-canvas p-4 text-xs text-ink-secondary">
              Every applicable action is already adopted for your current inputs.
            </p>
          )}

          {rankedData.inactive.length > 0 && (
            <div className="pt-2">
              <h3 className="text-xs font-semibold tracking-wide text-ink-muted pb-2 border-b border-line">
                Already Adopted / Not Applicable
              </h3>
              <div className="mt-1 divide-y divide-line/60 opacity-75">
                {rankedData.inactive.map((lever) => renderLeverRow(lever))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
