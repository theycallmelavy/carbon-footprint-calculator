import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { SimulationSummary } from '../lib/carbonModel';

interface MethodologySectionProps {
  summary: SimulationSummary;
}

const CITATIONS = [
  {
    name: 'EPA eGRID & Power Profiler',
    scope: 'US subregional grid emission factors (WA/NWPP 0.27, US Avg 0.386, NY/NE 0.21, CA 0.22, ERCOT 0.37 kg/kWh). Updated annually.',
  },
  {
    name: 'IEA / Ember / CEA India',
    scope: 'Global annual averages incl. India/CEA (0.71), EU (0.23), France (0.055), Nordic (0.04), Germany (0.35), Australia/NEM (0.62), Canada (0.12), Japan (0.45), Singapore (0.41), South Africa (0.88).',
  },
  {
    name: 'EPA Emission Factors Hub',
    scope: 'Natural gas combustion (5.30 kg/therm) and passenger vehicle tailpipe intensity.',
  },
  {
    name: 'UK DESNZ (DEFRA)',
    scope: 'UK grid factor (0.207 kg/kWh), aviation round-trip factors incl. radiative forcing, and transit benchmarks.',
  },
  {
    name: 'Poore & Nemecek (2018)',
    scope: 'Lifecycle dietary emission tiers spanning vegan to high-meat consumption.',
  },
  {
    name: 'UNEP / Hot or Cool Institute',
    scope: '2030 Paris-aligned 1.5°C per-capita budget (2.5 t/yr, or 208.3 kg/month).',
  },
];

export function MethodologySection({ summary }: MethodologySectionProps) {
  const [open, setOpen] = useState(false);

  return (
    <section
      id="methodology"
      aria-labelledby="methodology-heading"
      className="scroll-mt-24 rounded-xl border border-line bg-surface p-5 sm:p-6"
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
            Plain-English formulas, global electricity grids, how to find your exact utility factor, and citations.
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
                  (Weekly_Drive_Miles × 52 × Vehicle_Factor) + (Weekly_Transit_Miles × 52 × 0.09) + ((Short_Flights × 350) + (Long_Flights × 1,600)) × Cabin_Multiplier × (RF_On ? 1 : 1/1.9)
                </p>
              </div>
              <div className="rounded-lg bg-canvas p-3.5 text-ink-secondary">
                <p className="font-sans font-semibold text-ink mb-1">Diet</p>
                <p className="leading-relaxed">
                  (Granular_On ? 850 + Σ(Servings_wk × 52 × Factor) : Diet_Tier_Base) × Food_Waste_Multiplier
                </p>
              </div>
              <div className="rounded-lg bg-canvas p-3.5 text-ink-secondary">
                <p className="font-sans font-semibold text-ink mb-1">Consumption &amp; Monthly Budget</p>
                <p className="leading-relaxed">
                  (Clothing_Items_Qtr × 4 × 25 × Sourcing_Mult × Lifespan_Mult) + Plastic_kg + Amortized_Electronics_kg · 2027 Budget = 208.3 kg/mo
                </p>
              </div>
            </div>
          </div>

          {/* How grid averages update & getting exact values */}
          <div className="rounded-xl border border-line bg-canvas p-4">
            <h3 className="text-sm font-semibold text-ink">
              How Annual Grid Averages Change &amp; Getting Your Actual Utility Value
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              Government grid emission factors are recalculated <strong>once a year</strong> and typically trail real time by <strong>1–2 years</strong> as utilities verify generation data. As solar, wind, hydro, or nuclear replace coal and gas, factors gradually decline each year (usually 2–8%/yr in transitioning grids).
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              To use your <strong>exact utility value</strong> instead of a regional average, check your utility&apos;s annual <strong>Fuel Mix / Power Content Label</strong> (often linked on your bill or website), <strong>EPA Power Profiler</strong> (US), <strong>UK Carbon Intensity API</strong> (GB), <strong>Electricity Maps</strong> (hourly global data), or <strong>CEA India CO₂ Baseline</strong> — then enter that number in <strong>Custom Grid Factor (optional)</strong> under Home Energy.
            </p>
          </div>

          {/* Active simulation constants */}
          <div>
            <h3 className="text-sm font-semibold text-ink">Global Reference Emission Factors (v1.3)</h3>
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
                    <td className="py-2 pr-4 font-medium text-ink">Global Electricity Grids</td>
                    <td className="py-2 px-4 font-mono tabular-nums">
                      0.04 – 0.88 kg/kWh
                    </td>
                    <td className="py-2 pl-4">
                      25 regional/national averages from Nordic/Hydro (0.04) and France (0.055) to India/CEA (0.71) and South Africa (0.88). Active base factor:{' '}
                      <span className="font-mono font-semibold text-ink">
                        {summary.baseGridFactor.toFixed(3)} kg/kWh
                      </span>
                      .
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-ink">Natural Gas / LPG &amp; Heat Pump</td>
                    <td className="py-2 px-4 font-mono tabular-nums">
                      5.30 kg/therm · 9.8 kWh/therm
                    </td>
                    <td className="py-2 pl-4">
                      For LPG cooking cylinders, ~16 therms ≈ one 14.2 kg cylinder. Effective grid factor (after Renewable % / Solar):{' '}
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
                      Gas 0.404 · Hybrid 0.200 · PHEV 0.140 · Scooter/Two-Wheeler 0.065 · EV 0.30 × Grid_Factor · Transit 0.09 · Blended shift 0.045. Display km uses 1 mi = 1.60934 km.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-ink">Flights (round-trip)</td>
                    <td className="py-2 px-4 font-mono tabular-nums">
                      350 kg / 1,600 kg
                    </td>
                    <td className="py-2 pl-4">
                      Base short-haul (&lt;3 hrs) and long-haul (3+ hrs) economy round-trips including radiative forcing (1.9×). Cabin class multipliers: Economy 1.0× · Premium Economy 1.5× · Business 2.6× · First 4.0×. Toggle RF off to compare CO₂-only values.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-ink">Diet &amp; Food Waste</td>
                    <td className="py-2 px-4 font-mono tabular-nums">
                      1,050 – 2,600 kg/yr
                    </td>
                    <td className="py-2 pl-4">
                      Simple tiers: Fully Vegan 1,050 · Mostly Vegan 1,250 · Vegetarian 1,500 · Pescatarian 1,700 · Low-Meat 2,000 · High-Meat 2,600. Optional granular servings: 850 kg/yr plant staples + Beef/Lamb 6.8 · Pork/Poultry 1.6 · Fish 1.2 · Dairy/Cheese 1.1 · Plant protein 0.4 kg/serving. Waste: 0.95× / 1.00× / 1.15×.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-ink">Clothing, Electronics &amp; Plastics</td>
                    <td className="py-2 px-4 font-mono tabular-nums">
                      25 kg/item base · 50–300 kg/yr
                    </td>
                    <td className="py-2 pl-4">
                      Durability &amp; sourcing model avoids spend-based inflation: Sourcing (Fast Fashion 1.15× · Standard 1.0× · Secondhand 0.2×) × Lifespan (1 yr 1.5× · 3 yrs 1.0× · 5 yrs 0.65× · 8+ yrs 0.45×). Optional amortized electronics: Phone 70 kg · Laptop 250 kg · TV 400 kg ÷ years kept. Plastics: Minimal 50 · Moderate 150 · Frequent 300 kg/yr.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-medium text-ink">Currency Conversion</td>
                    <td className="py-2 px-4 font-mono tabular-nums">
                      Approximate FX
                    </td>
                    <td className="py-2 pl-4">
                      Savings are modeled in USD then displayed using approximate reference rates (₹84, €0.92, £0.79, C$1.38, A$1.54, ¥154, S$1.35 per $1) strictly for readability.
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
