import { Car, Flame, ShoppingBag, Utensils } from 'lucide-react';
import { useState } from 'react';
import {
  CategoryBreakdownKg,
  DietTier,
  FoodWasteHabit,
  GRID_FACTORS,
  GridRegion,
  HeatingSource,
  LifestyleInputs,
  PlasticHabit,
  VehicleType,
} from '../lib/carbonModel';

type TabKey = 'home' | 'mobility' | 'diet' | 'consumption';

interface QuestionnaireProps {
  inputs: LifestyleInputs;
  onChange: <K extends keyof LifestyleInputs>(key: K, value: LifestyleInputs[K]) => void;
  baselineKg: CategoryBreakdownKg;
}

const TABS: {
  key: TabKey;
  label: string;
  shortLabel: string;
  icon: typeof Flame;
}[] = [
  { key: 'home', label: 'Home Energy', shortLabel: 'Home', icon: Flame },
  { key: 'mobility', label: 'Mobility & Travel', shortLabel: 'Mobility', icon: Car },
  { key: 'diet', label: 'Diet', shortLabel: 'Diet', icon: Utensils },
  { key: 'consumption', label: 'Consumption & Waste', shortLabel: 'Consumption', icon: ShoppingBag },
];

const GRID_REGIONS: GridRegion[] = ['WA / NWPP', 'US Average', 'Clean / Hydro', 'Coal-Heavy'];
const HEATING_SOURCES: HeatingSource[] = [
  'Natural Gas',
  'Electric Resistance',
  'Electric Heat Pump',
  'Oil/Propane',
];
const VEHICLE_TYPES: VehicleType[] = ['Gas Car', 'Hybrid', 'Plug-in Hybrid', 'EV', 'No Car'];
const DIET_TIERS: DietTier[] = [
  'Fully Vegan',
  'Mostly Vegan (occasional dairy)',
  'Vegetarian',
  'Pescatarian',
  'Low-Meat',
  'High-Meat',
];
const FOOD_WASTE_OPTIONS: FoodWasteHabit[] = ['Almost Zero', 'Moderate', 'High'];
const PLASTIC_OPTIONS: PlasticHabit[] = ['Minimal', 'Moderate', 'Frequent'];

const inputClass =
  'w-full min-h-[42px] rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink transition-colors hover:border-line-strong focus:border-forest focus:bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/20 tabular-nums';
const labelClass = 'block text-xs font-semibold text-ink-secondary mb-1.5';
const hintClass = 'mt-1 text-xs text-ink-muted';

function formatTons(kg: number): string {
  return `${(kg / 1000).toFixed(2)} t`;
}

export function Questionnaire({ inputs, onChange, baselineKg }: QuestionnaireProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('home');

  const tabKg: Record<TabKey, number> = {
    home: baselineKg.homeEnergy,
    mobility: baselineKg.mobility,
    diet: baselineKg.diet,
    consumption: baselineKg.consumption,
  };

  return (
    <section
      id="calculator"
      aria-labelledby="calculator-heading"
      className="scroll-mt-20 rounded-xl border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="calculator-heading" className="text-xl font-semibold tracking-tight text-ink">
            Lifestyle Questionnaire
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Four buckets covering your annual baseline footprint. Updates live as you type.
          </p>
        </div>
        <div className="text-xs text-ink-muted font-mono tabular-nums">
          Baseline total: <span className="font-semibold text-ink">{(baselineKg.total / 1000).toFixed(2)} t CO2e/yr</span>
        </div>
      </div>

      {/* Segmented bucket tabs */}
      <div
        role="tablist"
        aria-label="Lifestyle categories"
        className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl bg-surface-subtle p-1.5 sm:grid-cols-4"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${tab.key}`}
              id={`tab-${tab.key}`}
              onClick={() => setActiveTab(tab.key)}
              className={`flex min-h-[44px] flex-col items-start justify-center rounded-lg px-3 py-2 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-forest ${
                isActive
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink hover:bg-surface/60'
              }`}
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0">
                  <Icon
                    className={`h-3.5 w-3.5 ${isActive ? 'text-forest' : 'text-ink-muted'}`}
                    aria-hidden="true"
                  />
                  <span className="hidden lg:inline">{tab.label}</span>
                  <span className="lg:hidden">{tab.shortLabel}</span>
                </span>
                <span className="font-mono text-[11px] font-medium text-ink-muted tabular-nums whitespace-nowrap shrink-0">
                  {formatTons(tabKg[tab.key])}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Home Energy */}
      {activeTab === 'home' && (
        <div
          id="panel-home"
          role="tabpanel"
          aria-labelledby="tab-home"
          className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div>
            <label htmlFor="zipCode" className={labelClass}>
              Zip Code
            </label>
            <input
              id="zipCode"
              type="text"
              inputMode="numeric"
              maxLength={10}
              value={inputs.zipCode}
              onChange={(e) => onChange('zipCode', e.target.value)}
              placeholder="e.g. 98006"
              className={inputClass}
            />
            <p className={hintClass}>Used as a reference label in your shared link.</p>
          </div>

          <div>
            <label htmlFor="gridRegion" className={labelClass}>
              Grid Region
            </label>
            <select
              id="gridRegion"
              value={inputs.gridRegion}
              onChange={(e) => onChange('gridRegion', e.target.value as GridRegion)}
              className={inputClass}
            >
              {GRID_REGIONS.map((region) => (
                <option key={region} value={region}>
                  {region} ({GRID_FACTORS[region]} kg/kWh)
                </option>
              ))}
            </select>
            <p className={hintClass}>
              Active factor: <span className="font-mono">{GRID_FACTORS[inputs.gridRegion]} kg CO2e/kWh</span>
            </p>
          </div>

          <div>
            <label htmlFor="householdSize" className={labelClass}>
              Household Size
            </label>
            <input
              id="householdSize"
              type="number"
              min={1}
              max={20}
              step={1}
              value={inputs.householdSize}
              onChange={(e) =>
                onChange('householdSize', Math.max(1, Math.floor(Number(e.target.value) || 1)))
              }
              className={inputClass}
            />
            <p className={hintClass}>Splits home electricity and gas per person.</p>
          </div>

          <div>
            <label htmlFor="heatingSource" className={labelClass}>
              Primary Heating Source
            </label>
            <select
              id="heatingSource"
              value={inputs.heatingSource}
              onChange={(e) => onChange('heatingSource', e.target.value as HeatingSource)}
              className={inputClass}
            >
              {HEATING_SOURCES.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
            <p className={hintClass}>Tracks heating type alongside gas therms below.</p>
          </div>

          <div>
            <label htmlFor="monthlyKwh" className={labelClass}>
              Monthly Electricity Usage (kWh)
            </label>
            <input
              id="monthlyKwh"
              type="number"
              min={0}
              step={10}
              value={inputs.monthlyKwh}
              onChange={(e) => onChange('monthlyKwh', Math.max(0, Number(e.target.value) || 0))}
              className={inputClass}
            />
            <p className={hintClass}>US average is ~880 kWh/month.</p>
          </div>

          <div>
            <label htmlFor="monthlyGasTherms" className={labelClass}>
              Monthly Natural Gas (therms)
            </label>
            <input
              id="monthlyGasTherms"
              type="number"
              min={0}
              step={1}
              value={inputs.monthlyGasTherms}
              onChange={(e) =>
                onChange('monthlyGasTherms', Math.max(0, Number(e.target.value) || 0))
              }
              className={inputClass}
            />
            <p className={hintClass}>Enter 0 if your home is all-electric (5.30 kg/therm).</p>
          </div>

          <div className="sm:col-span-2 lg:col-span-3 pt-1">
            <div className="flex items-center justify-between gap-4 mb-2">
              <label htmlFor="renewablePct" className="text-xs font-semibold text-ink-secondary">
                Renewable Electricity (Utility Green Power or Rooftop Solar)
              </label>
              <span className="font-mono text-sm font-semibold text-forest tabular-nums">
                {inputs.renewablePct}%
              </span>
            </div>
            <input
              id="renewablePct"
              type="range"
              min={0}
              max={100}
              step={5}
              value={inputs.renewablePct}
              onChange={(e) => onChange('renewablePct', Number(e.target.value))}
              className="climate-slider w-full"
            />
            <div className="mt-1.5 flex justify-between font-mono text-[11px] text-ink-muted tabular-nums">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
          </div>
        </div>
      )}

      {/* Mobility & Travel */}
      {activeTab === 'mobility' && (
        <div
          id="panel-mobility"
          role="tabpanel"
          aria-labelledby="tab-mobility"
          className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div>
            <label htmlFor="vehicleType" className={labelClass}>
              Primary Vehicle Type
            </label>
            <select
              id="vehicleType"
              value={inputs.vehicleType}
              onChange={(e) => onChange('vehicleType', e.target.value as VehicleType)}
              className={inputClass}
            >
              {VEHICLE_TYPES.map((vt) => (
                <option key={vt} value={vt}>
                  {vt}
                </option>
              ))}
            </select>
            <p className={hintClass}>
              {inputs.vehicleType === 'EV'
                ? 'EV factor scales with your grid mix & renewable %.'
                : inputs.vehicleType === 'No Car'
                ? 'Zero personal vehicle tailpipe emissions.'
                : 'Gas 0.404 · Hybrid 0.200 · PHEV 0.140 kg/mi'}
            </p>
          </div>

          <div>
            <label htmlFor="weeklyDriveMiles" className={labelClass}>
              Weekly Personal Driving Miles
            </label>
            <input
              id="weeklyDriveMiles"
              type="number"
              min={0}
              step={5}
              value={inputs.weeklyDriveMiles}
              onChange={(e) =>
                onChange('weeklyDriveMiles', Math.max(0, Number(e.target.value) || 0))
              }
              className={inputClass}
            />
            <p className={hintClass}>
              Annualized: {(inputs.weeklyDriveMiles * 52).toLocaleString()} mi/yr
            </p>
          </div>

          <div>
            <label htmlFor="weeklyTransitMiles" className={labelClass}>
              Weekly Public Transit Miles
            </label>
            <input
              id="weeklyTransitMiles"
              type="number"
              min={0}
              step={1}
              value={inputs.weeklyTransitMiles}
              onChange={(e) =>
                onChange('weeklyTransitMiles', Math.max(0, Number(e.target.value) || 0))
              }
              className={inputClass}
            />
            <p className={hintClass}>Bus, rail, or subway at 0.09 kg CO2e/mi.</p>
          </div>

          <div>
            <label htmlFor="shortFlights" className={labelClass}>
              Short-Haul Flights (&lt;3 hrs, round-trips/yr)
            </label>
            <input
              id="shortFlights"
              type="number"
              min={0}
              step={1}
              value={inputs.shortFlights}
              onChange={(e) =>
                onChange('shortFlights', Math.max(0, Math.floor(Number(e.target.value) || 0)))
              }
              className={inputClass}
            />
            <p className={hintClass}>350 kg CO2e per round-trip (incl. radiative forcing).</p>
          </div>

          <div>
            <label htmlFor="longFlights" className={labelClass}>
              Medium/Long-Haul Flights (3+ hrs, round-trips/yr)
            </label>
            <input
              id="longFlights"
              type="number"
              min={0}
              step={1}
              value={inputs.longFlights}
              onChange={(e) =>
                onChange('longFlights', Math.max(0, Math.floor(Number(e.target.value) || 0)))
              }
              className={inputClass}
            />
            <p className={hintClass}>1,600 kg CO2e per round-trip (incl. radiative forcing).</p>
          </div>
        </div>
      )}

      {/* Diet */}
      {activeTab === 'diet' && (
        <div
          id="panel-diet"
          role="tabpanel"
          aria-labelledby="tab-diet"
          className="mt-6 grid gap-5 sm:grid-cols-2"
        >
          <div>
            <label htmlFor="dietTier" className={labelClass}>
              Primary Diet Tier
            </label>
            <select
              id="dietTier"
              value={inputs.dietTier}
              onChange={(e) => onChange('dietTier', e.target.value as DietTier)}
              className={inputClass}
            >
              {DIET_TIERS.map((tier) => (
                <option key={tier} value={tier}>
                  {tier}
                </option>
              ))}
            </select>
            <p className={hintClass}>
              Ranges from 1,050 kg/yr (Fully Vegan) to 2,600 kg/yr (High-Meat).
            </p>
          </div>

          <div>
            <label htmlFor="foodWaste" className={labelClass}>
              Food Waste Habit
            </label>
            <select
              id="foodWaste"
              value={inputs.foodWaste}
              onChange={(e) => onChange('foodWaste', e.target.value as FoodWasteHabit)}
              className={inputClass}
            >
              {FOOD_WASTE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <p className={hintClass}>Multiplier: Almost Zero (0.95x) · Moderate (1.00x) · High (1.15x).</p>
          </div>
        </div>
      )}

      {/* Consumption & Waste */}
      {activeTab === 'consumption' && (
        <div
          id="panel-consumption"
          role="tabpanel"
          aria-labelledby="tab-consumption"
          className="mt-6 grid gap-5 sm:grid-cols-2"
        >
          <div>
            <label htmlFor="clothingItemsQtr" className={labelClass}>
              New Clothing &amp; Footwear Items per Quarter
            </label>
            <input
              id="clothingItemsQtr"
              type="number"
              min={0}
              step={1}
              value={inputs.clothingItemsQtr}
              onChange={(e) =>
                onChange('clothingItemsQtr', Math.max(0, Number(e.target.value) || 0))
              }
              className={inputClass}
            />
            <p className={hintClass}>
              {inputs.clothingItemsQtr * 4} items/yr × 25 kg = {(inputs.clothingItemsQtr * 4 * 25).toLocaleString()} kg CO2e/yr.
            </p>
          </div>

          <div>
            <label htmlFor="plasticHabit" className={labelClass}>
              Single-Use Plastic &amp; Packaging Habit
            </label>
            <select
              id="plasticHabit"
              value={inputs.plasticHabit}
              onChange={(e) => onChange('plasticHabit', e.target.value as PlasticHabit)}
              className={inputClass}
            >
              {PLASTIC_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <p className={hintClass}>Minimal (50 kg/yr) · Moderate (150 kg/yr) · Frequent (300 kg/yr).</p>
          </div>
        </div>
      )}
    </section>
  );
}
