import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { SimulationSummary } from '../lib/carbonModel';

interface MethodologySectionProps {
  summary: SimulationSummary;
}

const CITATIONS = [
  {
    name: 'EPA eGRID',
    scope: 'US regional electricity grid emission intensities (kg CO2e/kWh).',
  },
  {
    name: 'EPA Emission Factors Hub',
    scope: 'Natural gas combustion (5.30 kg/therm) and passenger vehicle tailpipe intensity.',
  },
  {
    name: 'UK DESNZ (DEFRA)',
    scope: 'Aviation round-trip factors including radiative forcing uplift and transit benchmarks.',
  },
  {
    name: 'Poore & Nemecek (2018)',
    scope: 'Lifecycle dietary emission tiers spanning vegan to high-meat consumption.',
  },
  {
    name: 'UNEP / Hot or Cool Institute',
    scope: '2030 Paris-aligned 1.5°C per-capita lifestyle carbon budget (2.5 t CO2e/yr).',
  },
];

export function MethodologySection({ summary }: MethodologySectionProps) {
  const [open, setOpen] = useState(false);

  return (
    <section
      id="methodology"
      aria-labelledby="methodology-heading"
      className="scroll-mt-20 rounded-xl border border-line bg-surface p-5 sm:p-6"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest rounded-lg"
      >
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-forest" aria-hidden="true" />
            <h2 id="methodology-heading" className="text-xl font-semibold tracking-tight text-ink">
              How This Is Calculated
            </h2>
          </div>
          <p className="mt-1 text-sm text-ink-secondary">
            Plain-English annual formulas, emission factors (kg CO2e), and peer-reviewed sources.
          </p>
        </div>
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-subtle text-ink-secondary">
          {open ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {open && (
        <div className="mt-6 space-y-6 border-t border-line pt-6">
          {/* Core category formulas */}
          <div>
            <h3 className="text-sm font-semibold text-ink">Annual Category Formulas (kg CO2e/yr)</h3>
            <div className="mt-3 grid gap-3 lg:grid-cols-2 font-mono text-xs">
              <div className="rounded-lg bg-canvas p-3.5 text-ink-secondary">
                <p className="font-sans font-semibold text-ink mb-1">Home Energy</p>
                <p className="leading-relaxed">
                  ((Monthly_kWh × 12 × Grid_Factor × (1 - Renewable_Pct)) + (Monthly_Gas_Therms × 12 × 5.30)) / Household_Size
                </p>
              </div>
              <div className="rounded-lg bg-canvas p-3.5 text-ink-secondary">
                <p className="font-sans font-semibold text-ink mb-1">Mobility &amp; Travel</p>
                <p className="leading-relaxed">
                  (Weekly_Drive_Miles × 52 × Vehicle_Factor) + (Weekly_Transit_Miles × 52 × 0.09) + (Short_Flights × 350) + (Long_Flights × 1,600)
                </p>
              </div>
              <div className="rounded-lg bg-canvas p-3.5 text-ink-secondary">
                <p className="font-sans font-semibold text-ink mb-1">Diet</p>
                <p className="leading-relaxed">
                  Diet_Base × Food_Waste_Multiplier
                </p>
              </div>
              <div className="rounded-lg bg-canvas p-3.5 text-ink-secondary">
                <p className="font-sans font-semibold text-ink mb-1">Consumption &amp; Total</p>
                <p className="leading-relaxed">
                  (Clothing_Items_Qtr × 4 × 25) + Plastic_kg · Total (t) = sum / 1,000
                </p>
              </div>
            </div>
          </div>

          {/* Active simulation constants */}
          <div>
            <h3 className="text-sm font-semibold text-ink">Reference Emission Factors (v1.0)</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-ink-muted">
                    <th className="py-2 pr-4 font-semibold">Category</th>
                    <th className="py-2 px-4 font-semibold">Factor</th>
                    <th className="py-2 pl-4 font-semibold">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60 text-ink-secondary">
                  <tr>
                    <td className="py-2 pr-4 font-medium text-ink">Electricity Grids</td>
                    <td className="py-2 px-4 font-mono tabular-nums">
                      0.10 – 0.65 kg/kWh
                    </td>
                    <td className="py-2 pl-4">
                      Clean/Hydro 0.10 · WA/NWPP 0.27 · US Avg 0.386 · Coal-Heavy 0.65
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-ink">Natural Gas &amp; Heat Pump</td>
                    <td className="py-2 px-4 font-mono tabular-nums">
                      5.30 kg/therm · 9.8 kWh/therm
                    </td>
                    <td className="py-2 pl-4">
                      Heat pump assumes COP ~3.0; active grid factor is currently{' '}
                      <span className="font-mono font-semibold text-ink">
                        {summary.effectiveGridFactor.toFixed(3)} kg/kWh
                      </span>
                      .
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-ink">Vehicles &amp; Transit</td>
                    <td className="py-2 px-4 font-mono tabular-nums">
                      0.00 – 0.404 kg/mi
                    </td>
                    <td className="py-2 pl-4">
                      Gas 0.404 · Hybrid 0.200 · PHEV 0.140 · EV 0.30 × Grid_Factor · Transit 0.09 · Blended shift 0.045
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-ink">Flights (round-trip)</td>
                    <td className="py-2 px-4 font-mono tabular-nums">
                      350 kg / 1,600 kg
                    </td>
                    <td className="py-2 pl-4">
                      Short-haul (&lt;3 hrs) and long-haul (3+ hrs), including radiative forcing.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-ink">Diet &amp; Food Waste</td>
                    <td className="py-2 px-4 font-mono tabular-nums">
                      1,050 – 2,600 kg/yr
                    </td>
                    <td className="py-2 pl-4">
                      Fully Vegan 1,050 · Mostly Vegan 1,250 · Vegetarian 1,500 · Pescatarian 1,700 · Low-Meat 2,000 · High-Meat 2,600. Waste: 0.95x / 1.00x / 1.15x.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-ink">Clothing &amp; Plastics</td>
                    <td className="py-2 px-4 font-mono tabular-nums">
                      25 kg/item · 50–300 kg/yr
                    </td>
                    <td className="py-2 pl-4">
                      Plastics: Minimal 50 kg · Moderate 150 kg · Frequent 300 kg.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-ink">2027 Overshoot Date</td>
                    <td className="py-2 px-4 font-mono tabular-nums">
                      Jan 1 + round(365 × 2.5 / t)
                    </td>
                    <td className="py-2 pl-4">
                      Date when annual consumption exhausts a 2.5 t CO2e per-person 1.5°C budget.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Citations */}
          <div>
            <h3 className="text-sm font-semibold text-ink">Data Sources &amp; Literature</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CITATIONS.map((cite) => (
                <div key={cite.name} className="rounded-lg border border-line bg-canvas p-3">
                  <p className="text-xs font-semibold text-ink">{cite.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{cite.scope}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
