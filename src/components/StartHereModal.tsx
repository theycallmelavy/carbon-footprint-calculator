import { BookOpen, Globe, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { useEffect } from 'react';

interface StartHereModalProps {
  open: boolean;
  onClose: () => void;
  onGoToCalculator: () => void;
}

const STEPS = [
  {
    num: '1',
    title: 'Pick your city or a sample persona',
    detail:
      'Choose from 120+ global cities (or WA, Ohio, and Navi Mumbai personas) to auto-fill your regional electricity grid, units (mi/km), and currency.',
  },
  {
    num: '2',
    title: 'Enter rough household habits',
    detail:
      'Fill in 4 short tabs — Home Energy, Mobility, Diet, and Consumption. Estimates work great; you can refine anytime as bills arrive.',
  },
  {
    num: '3',
    title: 'Measure against 1.5°C, not peer averages',
    detail:
      'Your scorecard compares your annual CO2e against the 2.5 t/yr Paris 2030 budget and calculates your exact 2027 personal overshoot date.',
  },
  {
    num: '4',
    title: 'Simulate, log, and sprint',
    detail:
      'Toggle the 10 What-If levers to preview carbon cuts and cost savings, track real months in 2027 Monthly Log, or run a 30-Day Challenge.',
  },
];

export function StartHereModal({ open, onClose, onGoToCalculator }: StartHereModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="start-here-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-surface p-6 sm:p-7 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Start Here guide"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="pr-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Quick Guide
          </div>
          <h2
            id="start-here-title"
            className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink"
          >
            How Two Point Five Works
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
            This calculator turns your everyday energy, travel, food, and shopping choices into an annual metric-ton CO2e budget — then helps you close the gap toward 1.5°C.
          </p>
        </div>

        {/* 4 numbered steps */}
        <ol className="mt-6 grid gap-3 sm:grid-cols-2">
          {STEPS.map((step) => (
            <li key={step.num} className="rounded-xl bg-canvas p-4 border border-line/70">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-forest text-xs font-bold text-white shrink-0">
                  {step.num}
                </span>
                <p className="text-sm font-semibold text-ink">{step.title}</p>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{step.detail}</p>
            </li>
          ))}
        </ol>

        {/* Grid factors note */}
        <div className="mt-5 rounded-xl border border-line bg-canvas p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink">
            <Globe className="h-4 w-4 text-forest shrink-0" aria-hidden="true" />
            About Annual Grid Averages vs. Your Actual Utility Value
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
            Regional grid factors (in <span className="font-mono">kg CO2e/kWh</span>) are published once a year and usually lag 1–2 years behind real time as grids add solar, wind, or retire coal. For your exact number, check your utility&apos;s annual <strong>Fuel Mix / Power Content Label</strong>, <strong>EPA Power Profiler</strong> (US), <strong>Carbon Intensity API</strong> (UK), <strong>Electricity Maps</strong>, or <strong>CEA India CO₂ Baseline</strong> — then paste it into the <strong>Custom Grid Factor</strong> box in Home Energy.
          </p>
        </div>

        {/* Privacy note */}
        <div className="mt-3 flex items-start gap-2.5 px-1 text-xs text-ink-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 text-forest shrink-0" aria-hidden="true" />
          <p>
            Zero accounts, zero tracking. Sharing encodes your inputs in the URL query string, and your 2027 Monthly Log and 30-Day Challenge stay strictly in your browser&apos;s local storage.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-line pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center rounded-lg border border-line bg-canvas px-4 py-2 text-xs font-semibold text-ink-secondary hover:text-ink cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onGoToCalculator();
              onClose();
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-forest-hover cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Start Calculating
          </button>
        </div>
      </div>
    </div>
  );
}
