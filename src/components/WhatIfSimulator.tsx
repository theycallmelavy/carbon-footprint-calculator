import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { LeverResult, SimulatorToggles } from '../lib/carbonModel';

interface WhatIfSimulatorProps {
  levers: LeverResult[];
  toggles: SimulatorToggles;
  onToggle: (key: keyof SimulatorToggles) => void;
  onResetAll: () => void;
  onEnableAll: () => void;
}

const CATEGORIES: LeverResult['category'][] = [
  'Home Energy',
  'Mobility',
  'Diet',
  'Consumption',
];

export function WhatIfSimulator({
  levers,
  toggles,
  onToggle,
  onResetAll,
  onEnableAll,
}: WhatIfSimulatorProps) {
  const activeCount = Object.values(toggles).filter(Boolean).length;

  return (
    <section
      id="simulator"
      aria-labelledby="simulator-heading"
      className="scroll-mt-20 rounded-xl border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-forest" aria-hidden="true" />
            <h2 id="simulator-heading" className="text-xl font-semibold tracking-tight text-ink">
              What-If Reduction Simulator
            </h2>
          </div>
          <p className="mt-1 text-sm text-ink-secondary">
            Toggle 10 realistic actions to test cross-lever climate impacts. Already-adopted habits safely show 0 kg saved.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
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
      </div>

      <div className="mt-6 space-y-6">
        {CATEGORIES.map((category) => {
          const group = levers.filter((l) => l.category === category);
          return (
            <div key={category}>
              <h3 className="text-xs font-semibold tracking-wide text-ink-muted pb-2 border-b border-line">
                {category}
              </h3>
              <div className="mt-2 divide-y divide-line/70">
                {group.map((lever) => {
                  const isOn = toggles[lever.key];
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
                            <button
                              type="button"
                              onClick={() => onToggle(lever.key)}
                              className="text-left text-sm font-semibold text-ink cursor-pointer hover:text-forest transition-colors"
                            >
                              {lever.title}
                            </button>
                            <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                              {lever.description}
                            </p>
                            {lever.note && (
                              <p className="mt-1 text-xs font-medium text-forest">
                                {lever.note}
                              </p>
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
                              ? `~$${Math.round(lever.savedUsd).toLocaleString()}/yr saved`
                              : '$0/yr'}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
