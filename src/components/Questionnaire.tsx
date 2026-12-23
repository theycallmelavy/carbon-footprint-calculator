import { Calculator, Car, ChevronDown, ChevronUp, Flame, ShoppingBag, Utensils } from 'lucide-react';
import { useState } from 'react';
import {
  calculateGranularDietKg,
  CategoryBreakdownKg,
  CLOTHING_LIFESPAN_MULTIPLIER,
  CLOTHING_SOURCE_MULTIPLIER,
  ClothingLifespan,
  ClothingSourcing,
  DEFAULT_DIET_SERVINGS_BY_TIER,
  DIET_BASE_KG,
  DIET_SERVING_FACTORS_KG,
  DietTier,
  ELECTRONICS_EMBODIED_KG,
  FLIGHT_CLASS_MULTIPLIER,
  FlightClass,
  FOOD_WASTE_MULTIPLIER,
  FoodWasteHabit,
  fromDisplayDistance,
  getAnnualElectronicsKg,
  getEffectiveClothingKgPerItem,
  getFlightEmissionFactors,
  getVehicleFactor,
  GranularDietServings,
  GRID_FACTORS,
  GRID_OPTIONS,
  GRID_SOURCE_LABEL,
  GridRegion,
  HeatingSource,
  LifestyleInputs,
  NATURAL_GAS_KG_PER_THERM,
  PLASTIC_KG,
  PlasticHabit,
  PUBLIC_TRANSIT_KG_PER_MI,
  resolveGridFactor,
  toDisplayDistance,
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

const HEATING_SOURCES: HeatingSource[] = [
  'Natural Gas',
  'Electric Resistance',
  'Electric Heat Pump',
  'Oil/Propane',
  'No Heating / AC Only',
];
const VEHICLE_TYPES: VehicleType[] = [
  'Gas Car',
  'Hybrid',
  'Plug-in Hybrid',
  'EV',
  'Two-Wheeler / Scooter',
  'No Car',
];
const FLIGHT_CLASSES: FlightClass[] = ['Economy', 'Premium Economy', 'Business', 'First'];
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
const CLOTHING_SOURCES: ClothingSourcing[] = [
  'New Fast Fashion',
  'New Standard',
  'Secondhand / Thrifted',
];
const LIFESPAN_OPTIONS: { value: ClothingLifespan; label: string }[] = [
  { value: 1, label: '1 yr (short-lived / fast turnover)' },
  { value: 3, label: '3 yrs (standard baseline)' },
  { value: 5, label: '5 yrs (durable / cared for)' },
  { value: 8, label: '8+ yrs (buy-it-for-life / repaired)' },
];

const inputClass =
  'w-full min-h-[42px] rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink transition-colors hover:border-line-strong focus:border-forest focus:bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/20 tabular-nums';
const labelClass = 'block text-xs font-semibold text-ink-secondary mb-1.5';
const hintClass = 'mt-1 text-xs text-ink-muted';

function formatTons(kg: number): string {
  return `${(kg / 1000).toFixed(2)} t`;
}

function ShowMathPanel({
  title,
  lines,
  totalKg,
  sourceNote,
}: {
  title: string;
  lines: string[];
  totalKg: number;
  sourceNote: string;
}) {
  return (
    <div className="mt-5 rounded-xl border border-forest-border bg-forest-soft/50 p-4 font-mono text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-forest-border/70">
        <span className="font-sans font-semibold text-forest">{title}</span>
        <span className="font-semibold text-ink tabular-nums">
          = {Math.round(totalKg).toLocaleString()} kg CO2e/yr ({(totalKg / 1000).toFixed(2)} t)
        </span>
      </div>
      <div className="mt-2.5 space-y-1 text-ink-secondary">
        {lines.map((line, i) => (
          <p key={i} className="leading-relaxed break-words tabular-nums">
            {line}
          </p>
        ))}
      </div>
      <p className="mt-2.5 font-sans text-[11px] text-ink-muted">{sourceNote}</p>
    </div>
  );
}

export function Questionnaire({ inputs, onChange, baselineKg }: QuestionnaireProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [showMath, setShowMath] = useState(false);
  const unitLabel = inputs.unitSystem === 'km' ? 'km' : 'mi';

  const tabKg: Record<TabKey, number> = {
    home: baselineKg.homeEnergy,
    mobility: baselineKg.mobility,
    diet: baselineKg.diet,
    consumption: baselineKg.consumption,
  };

  // Live equation terms
  const hh = Math.max(1, Math.floor(inputs.householdSize || 1));
  const activeGridFactor = resolveGridFactor(inputs.gridRegion, inputs.customGridFactor);
  const renFrac = Math.min(1, Math.max(0, inputs.renewablePct / 100));
  const elecAnnualKg = inputs.monthlyKwh * 12 * activeGridFactor * (1 - renFrac);
  const gasAnnualKg = inputs.monthlyGasTherms * 12 * NATURAL_GAS_KG_PER_THERM;

  const vehFactor = getVehicleFactor(
    inputs.vehicleType,
    inputs.gridRegion,
    inputs.renewablePct,
    inputs.customGridFactor
  );
  const driveAnnualKg = inputs.weeklyDriveMiles * 52 * vehFactor;
  const transitAnnualKg = inputs.weeklyTransitMiles * 52 * PUBLIC_TRANSIT_KG_PER_MI;
  const { shortKg: fShortKg, longKg: fLongKg } = getFlightEmissionFactors(
    inputs.flightClass,
    inputs.includeRadiativeForcing
  );
  const flightsAnnualKg = inputs.shortFlights * fShortKg + inputs.longFlights * fLongKg;

  const baseDietKg = inputs.useGranularDiet
    ? calculateGranularDietKg(inputs.dietServings)
    : DIET_BASE_KG[inputs.dietTier];
  const wasteMult = FOOD_WASTE_MULTIPLIER[inputs.foodWaste];

  const clothingKgPerItem = getEffectiveClothingKgPerItem(
    inputs.clothingSourcing,
    inputs.clothingLifespan
  );
  const clothingAnnualKg = inputs.clothingItemsQtr * 4 * clothingKgPerItem;
  const electronicsAnnualKg = getAnnualElectronicsKg(inputs);
  const plasticAnnualKg = PLASTIC_KG[inputs.plasticHabit];

  function updateServing<K extends keyof GranularDietServings>(key: K, val: number) {
    onChange('dietServings', {
      ...inputs.dietServings,
      [key]: Math.max(0, val),
    });
  }

  return (
    <section
      id="calculator"
      aria-labelledby="calculator-heading"
      className="scroll-mt-24 rounded-xl border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="calculator-heading" className="text-xl font-semibold tracking-tight text-ink">
            Lifestyle Questionnaire
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Four global buckets covering your annual baseline footprint. Updates live as you type.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowMath((prev) => !prev)}
            aria-expanded={showMath}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showMath
                ? 'border-forest bg-forest-soft text-forest'
                : 'border-line bg-canvas text-ink-secondary hover:text-ink'
            }`}
          >
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
            {showMath ? 'Hide live math' : 'Show my math'}
          </button>
          <div className="text-xs text-ink-muted font-mono tabular-nums whitespace-nowrap shrink-0">
            Baseline:{' '}
            <span className="font-semibold text-ink">
              {(baselineKg.total / 1000).toFixed(2)} t CO2e/yr
            </span>
          </div>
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
        <div id="panel-home" role="tabpanel" aria-labelledby="tab-home">
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="country" className={labelClass}>
                Country / City Label
              </label>
              <input
                id="country"
                type="text"
                maxLength={50}
                value={inputs.country}
                onChange={(e) => onChange('country', e.target.value)}
                placeholder="e.g. United States or India"
                className={inputClass}
              />
              <p className={hintClass}>Saved in your shareable scenario URL.</p>
            </div>

            <div>
              <label htmlFor="zipCode" className={labelClass}>
                Postal / Zip / PIN Code
              </label>
              <input
                id="zipCode"
                type="text"
                maxLength={14}
                value={inputs.zipCode}
                onChange={(e) => onChange('zipCode', e.target.value)}
                placeholder="e.g. 98006 or 400703"
                className={inputClass}
              />
              <p className={hintClass}>Works with US ZIP, India PIN, or global postal codes.</p>
            </div>

            <div>
              <label htmlFor="gridRegion" className={labelClass}>
                Grid Region
              </label>
              <select
                id="gridRegion"
                value={inputs.gridRegion}
                onChange={(e) => {
                  onChange('gridRegion', e.target.value as GridRegion);
                  onChange('customGridFactor', null);
                }}
                className={inputClass}
              >
                {GRID_OPTIONS.map((region) => (
                  <option key={region} value={region}>
                    {region} ({GRID_FACTORS[region]} kg/kWh)
                  </option>
                ))}
              </select>
              <p className={hintClass}>Source: {GRID_SOURCE_LABEL[inputs.gridRegion]}</p>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label htmlFor="customGridFactor" className="text-xs font-semibold text-ink-secondary">
                  Custom Grid Factor (optional)
                </label>
                {inputs.customGridFactor !== null && (
                  <button
                    type="button"
                    onClick={() => onChange('customGridFactor', null)}
                    className="text-[11px] font-semibold text-forest hover:underline cursor-pointer"
                  >
                    Use region avg
                  </button>
                )}
              </div>
              <input
                id="customGridFactor"
                type="number"
                min={0}
                max={2}
                step={0.01}
                value={inputs.customGridFactor ?? ''}
                placeholder={String(GRID_FACTORS[inputs.gridRegion])}
                onChange={(e) => {
                  const raw = e.target.value.trim();
                  if (raw === '') {
                    onChange('customGridFactor', null);
                    return;
                  }
                  const parsed = Number(raw);
                  if (Number.isFinite(parsed)) {
                    onChange('customGridFactor', Math.min(2, Math.max(0, parsed)));
                  }
                }}
                className={inputClass}
              />
              <p className={hintClass}>
                Active:{' '}
                <span className="font-mono font-semibold text-ink">
                  {activeGridFactor} kg CO2e/kWh
                </span>{' '}
                (from utility Fuel Mix label).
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
                Primary Heating / Climate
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
              <p className={hintClass}>Pick No Heating / AC Only for tropical/mild climates.</p>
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
              <p className={hintClass}>US avg ~880 · India urban apt ~250–400 kWh/mo.</p>
            </div>

            <div>
              <label htmlFor="monthlyGasTherms" className={labelClass}>
                Monthly Natural Gas / LPG (therms)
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
              <p className={hintClass}>
                5.30 kg/therm · ~8 therms ≈ half a 14.2 kg LPG cylinder/mo.
              </p>
            </div>

            <div className="sm:col-span-2 lg:col-span-4 pt-1">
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

          {showMath && (
            <ShowMathPanel
              title="Live Home Energy Equation"
              lines={[
                `Electricity: ${inputs.monthlyKwh} kWh × 12 × ${activeGridFactor} kg/kWh × (1 - ${renFrac.toFixed(2)}) = ${Math.round(elecAnnualKg).toLocaleString()} kg`,
                `Natural gas / LPG: ${inputs.monthlyGasTherms} therms × 12 × ${NATURAL_GAS_KG_PER_THERM} kg/therm = ${Math.round(gasAnnualKg).toLocaleString()} kg`,
                `Per person: (${Math.round(elecAnnualKg).toLocaleString()} + ${Math.round(gasAnnualKg).toLocaleString()}) / ${hh} household member${hh === 1 ? '' : 's'}`,
              ]}
              totalKg={baselineKg.homeEnergy}
              sourceNote={`Grid source: ${
                inputs.customGridFactor !== null
                  ? 'Custom utility override entered by you'
                  : GRID_SOURCE_LABEL[inputs.gridRegion]
              } · Gas: EPA Emission Factors Hub (5.30 kg/therm).`}
            />
          )}
        </div>
      )}

      {/* Mobility & Travel */}
      {activeTab === 'mobility' && (
        <div id="panel-mobility" role="tabpanel" aria-labelledby="tab-mobility">
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
                  ? `EV factor: ${vehFactor.toFixed(3)} kg/mi (scales with grid & renewable %).`
                  : inputs.vehicleType === 'No Car'
                  ? 'Zero personal vehicle tailpipe emissions.'
                  : inputs.vehicleType === 'Two-Wheeler / Scooter'
                  ? 'Two-wheeler / scooter: 0.065 kg CO2e/mi (~0.040 kg/km).'
                  : 'Gas 0.404 · Hybrid 0.200 · PHEV 0.140 kg/mi'}
              </p>
            </div>

            <div>
              <label htmlFor="weeklyDriveMiles" className={labelClass}>
                Weekly Personal Driving ({unitLabel}/wk)
              </label>
              <input
                id="weeklyDriveMiles"
                type="number"
                min={0}
                step={5}
                value={toDisplayDistance(inputs.weeklyDriveMiles, inputs.unitSystem)}
                onChange={(e) =>
                  onChange(
                    'weeklyDriveMiles',
                    Math.max(0, fromDisplayDistance(Number(e.target.value) || 0, inputs.unitSystem))
                  )
                }
                className={inputClass}
              />
              <p className={hintClass}>
                Annualized:{' '}
                {Math.round(toDisplayDistance(inputs.weeklyDriveMiles * 52, inputs.unitSystem)).toLocaleString()}{' '}
                {unitLabel}/yr
              </p>
            </div>

            <div>
              <label htmlFor="weeklyTransitMiles" className={labelClass}>
                Weekly Public Transit ({unitLabel}/wk)
              </label>
              <input
                id="weeklyTransitMiles"
                type="number"
                min={0}
                step={1}
                value={toDisplayDistance(inputs.weeklyTransitMiles, inputs.unitSystem)}
                onChange={(e) =>
                  onChange(
                    'weeklyTransitMiles',
                    Math.max(0, fromDisplayDistance(Number(e.target.value) || 0, inputs.unitSystem))
                  )
                }
                className={inputClass}
              />
              <p className={hintClass}>Local train, metro, bus, or rail (0.09 kg CO2e/mi).</p>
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
              <p className={hintClass}>
                Active factor: <span className="font-mono">{fShortKg.toLocaleString()} kg</span>/round-trip.
              </p>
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
              <p className={hintClass}>
                Active factor: <span className="font-mono">{fLongKg.toLocaleString()} kg</span>/round-trip.
              </p>
            </div>

            <div>
              <label htmlFor="flightClass" className={labelClass}>
                Typical Flight Cabin Class
              </label>
              <select
                id="flightClass"
                value={inputs.flightClass}
                onChange={(e) => onChange('flightClass', e.target.value as FlightClass)}
                className={inputClass}
              >
                {FLIGHT_CLASSES.map((fc) => (
                  <option key={fc} value={fc}>
                    {fc} ({FLIGHT_CLASS_MULTIPLIER[fc]}× seat space)
                  </option>
                ))}
              </select>
              <label className="mt-2 inline-flex items-center gap-2 text-xs text-ink-secondary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={inputs.includeRadiativeForcing}
                  onChange={(e) => onChange('includeRadiativeForcing', e.target.checked)}
                  className="h-4 w-4 rounded border-line accent-forest cursor-pointer"
                />
                Include radiative forcing (1.9× contrail uplift)
              </label>
            </div>
          </div>

          {showMath && (
            <ShowMathPanel
              title="Live Mobility & Travel Equation"
              lines={[
                `Driving: ${Math.round(inputs.weeklyDriveMiles)} mi/wk × 52 × ${vehFactor.toFixed(3)} kg/mi = ${Math.round(driveAnnualKg).toLocaleString()} kg`,
                `Transit: ${Math.round(inputs.weeklyTransitMiles)} mi/wk × 52 × ${PUBLIC_TRANSIT_KG_PER_MI} kg/mi = ${Math.round(transitAnnualKg).toLocaleString()} kg`,
                `Flights (${inputs.flightClass}${inputs.includeRadiativeForcing ? ', incl. RF' : ', CO₂ only'}): (${inputs.shortFlights} × ${fShortKg}) + (${inputs.longFlights} × ${fLongKg}) = ${Math.round(flightsAnnualKg).toLocaleString()} kg`,
              ]}
              totalKg={baselineKg.mobility}
              sourceNote="Sources: EPA Emission Factors Hub (vehicles) · UK DESNZ / DEFRA (cabin class seat-space multipliers & radiative forcing uplift)."
            />
          )}
        </div>
      )}

      {/* Diet */}
      {activeTab === 'diet' && (
        <div id="panel-diet" role="tabpanel" aria-labelledby="tab-diet">
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="dietTier" className={labelClass}>
                Primary Diet Tier {inputs.useGranularDiet && <span className="font-normal text-forest">(overridden by weekly servings)</span>}
              </label>
              <select
                id="dietTier"
                value={inputs.dietTier}
                disabled={inputs.useGranularDiet}
                onChange={(e) => {
                  const tier = e.target.value as DietTier;
                  onChange('dietTier', tier);
                  onChange('dietServings', { ...DEFAULT_DIET_SERVINGS_BY_TIER[tier] });
                }}
                className={`${inputClass} ${inputs.useGranularDiet ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                {DIET_TIERS.map((tier) => (
                  <option key={tier} value={tier}>
                    {tier} ({DIET_BASE_KG[tier].toLocaleString()} kg/yr)
                  </option>
                ))}
              </select>
              <p className={hintClass}>
                Simple tier works well — or fine-tune weekly servings below (beef vs. chicken matters a lot!).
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
              <p className={hintClass}>
                Multiplier: Almost Zero (0.95x) · Moderate (1.00x) · High (1.15x).
              </p>
            </div>
          </div>

          {/* Granular Diet Fine-Tuning Drawer */}
          <div className="mt-5 rounded-xl border border-line bg-canvas p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  const next = !inputs.useGranularDiet;
                  onChange('useGranularDiet', next);
                  if (next && !inputs.dietServings) {
                    onChange('dietServings', { ...DEFAULT_DIET_SERVINGS_BY_TIER[inputs.dietTier] });
                  }
                }}
                className="inline-flex items-center gap-2 text-xs font-semibold text-ink hover:text-forest cursor-pointer"
              >
                <span>Fine-tune diet by weekly servings (beef vs. poultry vs. dairy)</span>
                {inputs.useGranularDiet ? (
                  <ChevronUp className="h-4 w-4 text-forest" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                )}
              </button>
              {inputs.useGranularDiet && (
                <button
                  type="button"
                  onClick={() => onChange('useGranularDiet', false)}
                  className="text-xs font-semibold text-forest hover:underline cursor-pointer"
                >
                  Use simple tier
                </button>
              )}
            </div>

            {inputs.useGranularDiet && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5 border-t border-line pt-4">
                <div>
                  <label htmlFor="s-beef" className={labelClass}>
                    Beef / Lamb (servings/wk)
                  </label>
                  <input
                    id="s-beef"
                    type="number"
                    min={0}
                    max={30}
                    value={inputs.dietServings.beefLambPerWk}
                    onChange={(e) => updateServing('beefLambPerWk', Number(e.target.value) || 0)}
                    className={inputClass}
                  />
                  <p className={hintClass}>6.8 kg CO2e / serving</p>
                </div>
                <div>
                  <label htmlFor="s-poultry" className={labelClass}>
                    Pork / Poultry (servings/wk)
                  </label>
                  <input
                    id="s-poultry"
                    type="number"
                    min={0}
                    max={30}
                    value={inputs.dietServings.porkPoultryPerWk}
                    onChange={(e) => updateServing('porkPoultryPerWk', Number(e.target.value) || 0)}
                    className={inputClass}
                  />
                  <p className={hintClass}>1.6 kg CO2e / serving</p>
                </div>
                <div>
                  <label htmlFor="s-fish" className={labelClass}>
                    Fish / Seafood (servings/wk)
                  </label>
                  <input
                    id="s-fish"
                    type="number"
                    min={0}
                    max={30}
                    value={inputs.dietServings.fishPerWk}
                    onChange={(e) => updateServing('fishPerWk', Number(e.target.value) || 0)}
                    className={inputClass}
                  />
                  <p className={hintClass}>1.2 kg CO2e / serving</p>
                </div>
                <div>
                  <label htmlFor="s-dairy" className={labelClass}>
                    Dairy / Cheese (servings/wk)
                  </label>
                  <input
                    id="s-dairy"
                    type="number"
                    min={0}
                    max={40}
                    value={inputs.dietServings.dairyCheesePerWk}
                    onChange={(e) => updateServing('dairyCheesePerWk', Number(e.target.value) || 0)}
                    className={inputClass}
                  />
                  <p className={hintClass}>1.1 kg CO2e / serving</p>
                </div>
                <div>
                  <label htmlFor="s-plant" className={labelClass}>
                    Beans / Tofu / Nuts (/wk)
                  </label>
                  <input
                    id="s-plant"
                    type="number"
                    min={0}
                    max={40}
                    value={inputs.dietServings.plantProteinsPerWk}
                    onChange={(e) => updateServing('plantProteinsPerWk', Number(e.target.value) || 0)}
                    className={inputClass}
                  />
                  <p className={hintClass}>0.4 kg CO2e / serving</p>
                </div>
              </div>
            )}
          </div>

          {showMath && (
            <ShowMathPanel
              title="Live Diet Equation"
              lines={
                inputs.useGranularDiet
                  ? [
                      `Core plant staples: ${DIET_SERVING_FACTORS_KG.staplesPerYr} kg/yr`,
                      `Animal & protein servings/yr: 52 × (${inputs.dietServings.beefLambPerWk}×6.8 + ${inputs.dietServings.porkPoultryPerWk}×1.6 + ${inputs.dietServings.fishPerWk}×1.2 + ${inputs.dietServings.dairyCheesePerWk}×1.1 + ${inputs.dietServings.plantProteinsPerWk}×0.4)`,
                      `Base diet ${Math.round(baseDietKg).toLocaleString()} kg × ${wasteMult.toFixed(2)} (${inputs.foodWaste} waste)`,
                    ]
                  : [
                      `Diet base (${inputs.dietTier}): ${Math.round(baseDietKg).toLocaleString()} kg/yr`,
                      `Food waste multiplier (${inputs.foodWaste}): × ${wasteMult.toFixed(2)}`,
                    ]
              }
              totalKg={baselineKg.diet}
              sourceNote="Source: Poore & Nemecek (2018), Science — lifecycle greenhouse gas intensities per food group."
            />
          )}
        </div>
      )}

      {/* Consumption & Waste */}
      {activeTab === 'consumption' && (
        <div id="panel-consumption" role="tabpanel" aria-labelledby="tab-consumption">
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="clothingItemsQtr" className={labelClass}>
                Clothing &amp; Footwear Items / Quarter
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
                Physical items (not price spent) — rewards buying fewer, durable items.
              </p>
            </div>

            <div>
              <label htmlFor="clothingSourcing" className={labelClass}>
                Typical Sourcing
              </label>
              <select
                id="clothingSourcing"
                value={inputs.clothingSourcing}
                onChange={(e) => onChange('clothingSourcing', e.target.value as ClothingSourcing)}
                className={inputClass}
              >
                {CLOTHING_SOURCES.map((src) => (
                  <option key={src} value={src}>
                    {src} ({CLOTHING_SOURCE_MULTIPLIER[src]}×)
                  </option>
                ))}
              </select>
              <p className={hintClass}>
                Secondhand/thrifted cuts embodied CO2e by ~80% vs. new.
              </p>
            </div>

            <div>
              <label htmlFor="clothingLifespan" className={labelClass}>
                How Long Items Are Kept
              </label>
              <select
                id="clothingLifespan"
                value={inputs.clothingLifespan}
                onChange={(e) =>
                  onChange('clothingLifespan', Number(e.target.value) as ClothingLifespan)
                }
                className={inputClass}
              >
                {LIFESPAN_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <p className={hintClass}>
                Active factor:{' '}
                <span className="font-mono font-semibold text-ink">
                  {clothingKgPerItem.toFixed(1)} kg/item
                </span>{' '}
                (vs. 25 kg standard new).
              </p>
            </div>

            <div>
              <label htmlFor="plasticHabit" className={labelClass}>
                Single-Use Plastic &amp; Packaging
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
              <p className={hintClass}>Minimal (50) · Moderate (150) · Frequent (300 kg/yr).</p>
            </div>
          </div>

          {/* Optional Electronics Lifespan Amortization */}
          <div className="mt-5 rounded-xl border border-line bg-canvas p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-ink cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={inputs.electronicsEnabled}
                  onChange={(e) => onChange('electronicsEnabled', e.target.checked)}
                  className="h-4 w-4 rounded border-line accent-forest cursor-pointer"
                />
                Include amortized electronics (phone, laptop &amp; TV lifespan)
              </label>
              {inputs.electronicsEnabled && (
                <span className="font-mono text-xs font-semibold text-forest tabular-nums">
                  +{Math.round(electronicsAnnualKg)} kg CO2e/yr
                </span>
              )}
            </div>

            {inputs.electronicsEnabled && (
              <div className="mt-4 grid gap-4 sm:grid-cols-3 border-t border-line pt-4">
                <div>
                  <label htmlFor="phoneYears" className={labelClass}>
                    Smartphone Kept (years)
                  </label>
                  <input
                    id="phoneYears"
                    type="number"
                    min={1}
                    max={12}
                    step={1}
                    value={inputs.phoneYears}
                    onChange={(e) =>
                      onChange('phoneYears', Math.max(1, Number(e.target.value) || 3))
                    }
                    className={inputClass}
                  />
                  <p className={hintClass}>
                    {ELECTRONICS_EMBODIED_KG.phone} kg / {Math.max(1, inputs.phoneYears)} yrs ={' '}
                    {Math.round(ELECTRONICS_EMBODIED_KG.phone / Math.max(1, inputs.phoneYears))} kg/yr
                  </p>
                </div>
                <div>
                  <label htmlFor="laptopYears" className={labelClass}>
                    Laptop Kept (years)
                  </label>
                  <input
                    id="laptopYears"
                    type="number"
                    min={1}
                    max={15}
                    step={1}
                    value={inputs.laptopYears}
                    onChange={(e) =>
                      onChange('laptopYears', Math.max(1, Number(e.target.value) || 4))
                    }
                    className={inputClass}
                  />
                  <p className={hintClass}>
                    {ELECTRONICS_EMBODIED_KG.laptop} kg / {Math.max(1, inputs.laptopYears)} yrs ={' '}
                    {Math.round(ELECTRONICS_EMBODIED_KG.laptop / Math.max(1, inputs.laptopYears))} kg/yr
                  </p>
                </div>
                <div>
                  <label htmlFor="tvYears" className={labelClass}>
                    TV / Monitor Kept (years)
                  </label>
                  <input
                    id="tvYears"
                    type="number"
                    min={1}
                    max={20}
                    step={1}
                    value={inputs.tvYears}
                    onChange={(e) =>
                      onChange('tvYears', Math.max(1, Number(e.target.value) || 7))
                    }
                    className={inputClass}
                  />
                  <p className={hintClass}>
                    {ELECTRONICS_EMBODIED_KG.tv} kg / {Math.max(1, inputs.tvYears)} yrs ={' '}
                    {Math.round(ELECTRONICS_EMBODIED_KG.tv / Math.max(1, inputs.tvYears))} kg/yr
                  </p>
                </div>
              </div>
            )}
          </div>

          {showMath && (
            <ShowMathPanel
              title="Live Consumption & Durability Equation"
              lines={[
                `Clothing factor: 25 kg × ${CLOTHING_SOURCE_MULTIPLIER[inputs.clothingSourcing]} (${inputs.clothingSourcing}) × ${CLOTHING_LIFESPAN_MULTIPLIER[inputs.clothingLifespan]} (${inputs.clothingLifespan} yr) = ${clothingKgPerItem.toFixed(1)} kg/item`,
                `Clothing annual: ${inputs.clothingItemsQtr} items/qtr × 4 × ${clothingKgPerItem.toFixed(1)} = ${Math.round(clothingAnnualKg).toLocaleString()} kg`,
                inputs.electronicsEnabled
                  ? `Electronics: (70/${inputs.phoneYears}) + (250/${inputs.laptopYears}) + (400/${inputs.tvYears}) = ${Math.round(electronicsAnnualKg)} kg`
                  : `Electronics: off (enable above to amortize phone, laptop & TV)`,
                `Single-use plastics (${inputs.plasticHabit}): ${plasticAnnualKg} kg`,
              ]}
              totalKg={baselineKg.consumption}
              sourceNote="Physical-unit durability model avoids spend-based distortion (buying one durable coat kept 8+ yrs beats replacing cheap fast fashion annually)."
            />
          )}
        </div>
      )}
    </section>
  );
}
