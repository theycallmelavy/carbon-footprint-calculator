export type GridRegion =
  | 'WA / NWPP'
  | 'US Average'
  | 'US / NY-NE (Clean)'
  | 'US / California'
  | 'US / Texas (ERCOT)'
  | 'Clean / Hydro'
  | 'Coal-Heavy'
  | 'India / CEA'
  | 'EU Average'
  | 'France / Nuclear'
  | 'Nordic / Hydro'
  | 'UK Grid'
  | 'Germany Grid'
  | 'Australia / NEM'
  | 'New Zealand Grid'
  | 'Canada Average'
  | 'Japan Grid'
  | 'South Korea Grid'
  | 'Singapore Grid'
  | 'SE Asia Avg'
  | 'Brazil / Hydro'
  | 'Latin America Avg'
  | 'Middle East Avg'
  | 'South Africa Grid'
  | 'Africa Avg';

export type HeatingSource =
  | 'Natural Gas'
  | 'Electric Resistance'
  | 'Electric Heat Pump'
  | 'Oil/Propane'
  | 'No Heating / AC Only';

export type VehicleType =
  | 'Gas Car'
  | 'Hybrid'
  | 'Plug-in Hybrid'
  | 'EV'
  | 'Two-Wheeler / Scooter'
  | 'No Car';

export type FlightClass = 'Economy' | 'Premium Economy' | 'Business' | 'First';

export type DietTier =
  | 'Fully Vegan'
  | 'Mostly Vegan (occasional dairy)'
  | 'Vegetarian'
  | 'Pescatarian'
  | 'Low-Meat'
  | 'High-Meat';

export type FoodWasteHabit = 'Almost Zero' | 'Moderate' | 'High';

export type PlasticHabit = 'Minimal' | 'Moderate' | 'Frequent';

export type ClothingSourcing =
  | 'New Fast Fashion'
  | 'New Standard'
  | 'Secondhand / Thrifted';

export type ClothingLifespan = 1 | 3 | 5 | 8;

export type UnitSystem = 'mi' | 'km';

export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP' | 'CAD' | 'AUD' | 'JPY' | 'SGD';

export const MI_TO_KM = 1.60934;

export const CURRENCY_OPTIONS: CurrencyCode[] = [
  'USD',
  'INR',
  'EUR',
  'GBP',
  'CAD',
  'AUD',
  'JPY',
  'SGD',
];

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; label: string; rateFromUsd: number }
> = {
  USD: { symbol: '$', label: 'USD ($)', rateFromUsd: 1 },
  INR: { symbol: '₹', label: 'INR (₹)', rateFromUsd: 84 },
  EUR: { symbol: '€', label: 'EUR (€)', rateFromUsd: 0.92 },
  GBP: { symbol: '£', label: 'GBP (£)', rateFromUsd: 0.79 },
  CAD: { symbol: 'C$', label: 'CAD (C$)', rateFromUsd: 1.38 },
  AUD: { symbol: 'A$', label: 'AUD (A$)', rateFromUsd: 1.54 },
  JPY: { symbol: '¥', label: 'JPY (¥)', rateFromUsd: 154 },
  SGD: { symbol: 'S$', label: 'SGD (S$)', rateFromUsd: 1.35 },
};

export function formatMoney(amountUsd: number, currency: CurrencyCode): string {
  const meta = CURRENCY_META[currency];
  const converted = Math.round(amountUsd * meta.rateFromUsd);
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return `${meta.symbol}${converted.toLocaleString(locale)}`;
}

export function formatDistance(miles: number, unitSystem: UnitSystem): string {
  if (unitSystem === 'km') {
    return `${Math.round(miles * MI_TO_KM).toLocaleString()} km`;
  }
  return `${Math.round(miles).toLocaleString()} mi`;
}

export function toDisplayDistance(miles: number, unitSystem: UnitSystem): number {
  return unitSystem === 'km' ? Math.round(miles * MI_TO_KM * 10) / 10 : Math.round(miles * 10) / 10;
}

export function fromDisplayDistance(value: number, unitSystem: UnitSystem): number {
  return unitSystem === 'km' ? value / MI_TO_KM : value;
}

export interface GranularDietServings {
  beefLambPerWk: number;
  porkPoultryPerWk: number;
  fishPerWk: number;
  dairyCheesePerWk: number;
  plantProteinsPerWk: number;
}

export interface LifestyleInputs {
  country: string;
  zipCode: string;
  gridRegion: GridRegion;
  customGridFactor: number | null;
  unitSystem: UnitSystem;
  currency: CurrencyCode;
  householdSize: number;
  heatingSource: HeatingSource;
  monthlyKwh: number;
  renewablePct: number; // 0..100 integer percentage for UI
  monthlyGasTherms: number;
  vehicleType: VehicleType;
  weeklyDriveMiles: number;
  weeklyTransitMiles: number;
  shortFlights: number;
  longFlights: number;
  flightClass: FlightClass;
  includeRadiativeForcing: boolean;
  dietTier: DietTier;
  useGranularDiet: boolean;
  dietServings: GranularDietServings;
  foodWaste: FoodWasteHabit;
  clothingItemsQtr: number;
  clothingSourcing: ClothingSourcing;
  clothingLifespan: ClothingLifespan;
  electronicsEnabled: boolean;
  phoneYears: number;
  laptopYears: number;
  tvYears: number;
  plasticHabit: PlasticHabit;
}

export interface SimulatorToggles {
  heatPump: boolean;
  solar100: boolean;
  switchEv: boolean;
  transitShift: boolean;
  cutShortFlight: boolean;
  cutLongFlight: boolean;
  veganDiet: boolean;
  zeroWaste: boolean;
  halveClothing: boolean;
  noPlastics: boolean;
}

export const GRID_OPTIONS: GridRegion[] = [
  'WA / NWPP',
  'US Average',
  'US / NY-NE (Clean)',
  'US / California',
  'US / Texas (ERCOT)',
  'India / CEA',
  'EU Average',
  'France / Nuclear',
  'Nordic / Hydro',
  'Germany Grid',
  'UK Grid',
  'Canada Average',
  'Australia / NEM',
  'New Zealand Grid',
  'Japan Grid',
  'South Korea Grid',
  'Singapore Grid',
  'SE Asia Avg',
  'Brazil / Hydro',
  'Latin America Avg',
  'Middle East Avg',
  'South Africa Grid',
  'Africa Avg',
  'Clean / Hydro',
  'Coal-Heavy',
];

export const GRID_FACTORS: Record<GridRegion, number> = {
  'WA / NWPP': 0.27,
  'US Average': 0.386,
  'US / NY-NE (Clean)': 0.21,
  'US / California': 0.22,
  'US / Texas (ERCOT)': 0.37,
  'Clean / Hydro': 0.1,
  'Coal-Heavy': 0.65,
  'India / CEA': 0.71,
  'EU Average': 0.23,
  'France / Nuclear': 0.055,
  'Nordic / Hydro': 0.04,
  'UK Grid': 0.207,
  'Germany Grid': 0.35,
  'Australia / NEM': 0.62,
  'New Zealand Grid': 0.1,
  'Canada Average': 0.12,
  'Japan Grid': 0.45,
  'South Korea Grid': 0.42,
  'Singapore Grid': 0.41,
  'SE Asia Avg': 0.58,
  'Brazil / Hydro': 0.09,
  'Latin America Avg': 0.26,
  'Middle East Avg': 0.56,
  'South Africa Grid': 0.88,
  'Africa Avg': 0.54,
};

export const GRID_SOURCE_LABEL: Record<GridRegion, string> = {
  'WA / NWPP': 'EPA eGRID (NWPP subregion)',
  'US Average': 'EPA eGRID (US national avg)',
  'US / NY-NE (Clean)': 'EPA eGRID (NY/NE subregion est.)',
  'US / California': 'EPA eGRID (CAMX subregion est.)',
  'US / Texas (ERCOT)': 'EPA eGRID (ERCOT subregion est.)',
  'Clean / Hydro': 'Reference benchmark',
  'Coal-Heavy': 'Reference benchmark',
  'India / CEA': 'CEA India CO₂ Baseline Database',
  'EU Average': 'Ember / EEA annual avg',
  'France / Nuclear': 'Ember / RTE annual avg',
  'Nordic / Hydro': 'Ember / Nordic annual avg',
  'UK Grid': 'UK DESNZ (DEFRA)',
  'Germany Grid': 'Ember / UBA annual avg',
  'Australia / NEM': 'Australia DCCEEW / NGA est.',
  'New Zealand Grid': 'NZ MfE / Ember annual avg',
  'Canada Average': 'ECCC / Ember annual avg',
  'Japan Grid': 'IEA / MOE Japan est.',
  'South Korea Grid': 'Ember / IEA annual avg',
  'Singapore Grid': 'EMA Singapore grid factor',
  'SE Asia Avg': 'Ember / IEA regional avg',
  'Brazil / Hydro': 'Ember / MCTI annual avg',
  'Latin America Avg': 'Ember / IEA regional avg',
  'Middle East Avg': 'Ember / IEA regional avg',
  'South Africa Grid': 'Eskom / Ember annual avg',
  'Africa Avg': 'Ember / IEA regional avg',
};

export function resolveGridFactor(
  gridRegion: GridRegion,
  customGridFactor?: number | null
): number {
  if (
    typeof customGridFactor === 'number' &&
    Number.isFinite(customGridFactor) &&
    customGridFactor >= 0 &&
    customGridFactor <= 2
  ) {
    return customGridFactor;
  }
  return GRID_FACTORS[gridRegion];
}

export const NATURAL_GAS_KG_PER_THERM = 5.3;
export const HEAT_PUMP_KWH_PER_THERM = 9.8; // COP ~3.0
export const PUBLIC_TRANSIT_KG_PER_MI = 0.09;
export const SHIFTED_TRANSIT_BIKE_KG_PER_MI = 0.045;
export const SHORT_FLIGHT_KG = 350;
export const LONG_FLIGHT_KG = 1600;
export const RADIATIVE_FORCING_FACTOR = 1.9;
export const FLIGHT_CLASS_MULTIPLIER: Record<FlightClass, number> = {
  Economy: 1.0,
  'Premium Economy': 1.5,
  Business: 2.6,
  First: 4.0,
};

export const CLOTHING_KG_PER_ITEM = 25;
export const CLOTHING_SOURCE_MULTIPLIER: Record<ClothingSourcing, number> = {
  'New Fast Fashion': 1.15,
  'New Standard': 1.0,
  'Secondhand / Thrifted': 0.2,
};
export const CLOTHING_LIFESPAN_MULTIPLIER: Record<ClothingLifespan, number> = {
  1: 1.5,
  3: 1.0,
  5: 0.65,
  8: 0.45,
};

export const ELECTRONICS_EMBODIED_KG = {
  phone: 70,
  laptop: 250,
  tv: 400,
};

export const EV_KWH_PER_MI = 0.3;

export const VEHICLE_BASE_FACTORS: Record<Exclude<VehicleType, 'EV'>, number> = {
  'Gas Car': 0.404,
  Hybrid: 0.2,
  'Plug-in Hybrid': 0.14,
  'Two-Wheeler / Scooter': 0.065,
  'No Car': 0,
};

export const DIET_BASE_KG: Record<DietTier, number> = {
  'Fully Vegan': 1050,
  'Mostly Vegan (occasional dairy)': 1250,
  Vegetarian: 1500,
  Pescatarian: 1700,
  'Low-Meat': 2000,
  'High-Meat': 2600,
};

export const DIET_SERVING_FACTORS_KG = {
  staplesPerYr: 850,
  beefLambPerServing: 6.8,
  porkPoultryPerServing: 1.6,
  fishPerServing: 1.2,
  dairyCheesePerServing: 1.1,
  plantProteinsPerServing: 0.4,
};

export const DEFAULT_DIET_SERVINGS_BY_TIER: Record<DietTier, GranularDietServings> = {
  'Fully Vegan': { beefLambPerWk: 0, porkPoultryPerWk: 0, fishPerWk: 0, dairyCheesePerWk: 0, plantProteinsPerWk: 10 },
  'Mostly Vegan (occasional dairy)': { beefLambPerWk: 0, porkPoultryPerWk: 0, fishPerWk: 0, dairyCheesePerWk: 3, plantProteinsPerWk: 8 },
  Vegetarian: { beefLambPerWk: 0, porkPoultryPerWk: 0, fishPerWk: 0, dairyCheesePerWk: 8, plantProteinsPerWk: 7 },
  Pescatarian: { beefLambPerWk: 0, porkPoultryPerWk: 0, fishPerWk: 4, dairyCheesePerWk: 6, plantProteinsPerWk: 6 },
  'Low-Meat': { beefLambPerWk: 1, porkPoultryPerWk: 3, fishPerWk: 1, dairyCheesePerWk: 7, plantProteinsPerWk: 5 },
  'High-Meat': { beefLambPerWk: 3, porkPoultryPerWk: 5, fishPerWk: 1, dairyCheesePerWk: 7, plantProteinsPerWk: 3 },
};

export function calculateGranularDietKg(servings: GranularDietServings): number {
  const {
    staplesPerYr,
    beefLambPerServing,
    porkPoultryPerServing,
    fishPerServing,
    dairyCheesePerServing,
    plantProteinsPerServing,
  } = DIET_SERVING_FACTORS_KG;
  const annual =
    staplesPerYr +
    52 *
      (Math.max(0, servings.beefLambPerWk) * beefLambPerServing +
        Math.max(0, servings.porkPoultryPerWk) * porkPoultryPerServing +
        Math.max(0, servings.fishPerWk) * fishPerServing +
        Math.max(0, servings.dairyCheesePerWk) * dairyCheesePerServing +
        Math.max(0, servings.plantProteinsPerWk) * plantProteinsPerServing);
  return annual;
}

export function getFlightEmissionFactors(
  flightClass: FlightClass,
  includeRadiativeForcing: boolean
): { shortKg: number; longKg: number } {
  const rfScale = includeRadiativeForcing ? 1 : 1 / RADIATIVE_FORCING_FACTOR;
  const classMult = FLIGHT_CLASS_MULTIPLIER[flightClass];
  return {
    shortKg: Math.round(SHORT_FLIGHT_KG * rfScale * classMult),
    longKg: Math.round(LONG_FLIGHT_KG * rfScale * classMult),
  };
}

export function getEffectiveClothingKgPerItem(
  sourcing: ClothingSourcing,
  lifespan: ClothingLifespan
): number {
  return (
    CLOTHING_KG_PER_ITEM *
    CLOTHING_SOURCE_MULTIPLIER[sourcing] *
    CLOTHING_LIFESPAN_MULTIPLIER[lifespan]
  );
}

export function getAnnualElectronicsKg(inputs: LifestyleInputs): number {
  if (!inputs.electronicsEnabled) return 0;
  const phoneYrs = Math.max(1, inputs.phoneYears || 3);
  const laptopYrs = Math.max(1, inputs.laptopYears || 4);
  const tvYrs = Math.max(1, inputs.tvYears || 7);
  return (
    ELECTRONICS_EMBODIED_KG.phone / phoneYrs +
    ELECTRONICS_EMBODIED_KG.laptop / laptopYrs +
    ELECTRONICS_EMBODIED_KG.tv / tvYrs
  );
}

export const FOOD_WASTE_MULTIPLIER: Record<FoodWasteHabit, number> = {
  'Almost Zero': 0.95,
  Moderate: 1.0,
  High: 1.15,
};

export const PLASTIC_KG: Record<PlasticHabit, number> = {
  Minimal: 50,
  Moderate: 150,
  Frequent: 300,
};

export const TARGET_1_5C_TONS = 2.5;
export const MONTHLY_1_5C_BUDGET_KG = 2500 / 12;
export const US_AVERAGE_TONS = 15.0;
export const TRANSITION_ZONE_MAX_TONS = 7.5;

export const DEFAULT_TOGGLES: SimulatorToggles = {
  heatPump: false,
  solar100: false,
  switchEv: false,
  transitShift: false,
  cutShortFlight: false,
  cutLongFlight: false,
  veganDiet: false,
  zeroWaste: false,
  halveClothing: false,
  noPlastics: false,
};

export type PersonaId = 'wa-baseline' | 'us-commuter' | 'navi-mumbai';

export const SAMPLE_PERSONAS: Record<
  PersonaId,
  {
    id: PersonaId;
    name: string;
    regionTag: string;
    subtitle: string;
    inputs: LifestyleInputs;
  }
> = {
  'wa-baseline': {
    id: 'wa-baseline',
    name: 'WA Low-Carbon Baseline',
    regionTag: 'Bellevue, WA · USA',
    subtitle: 'Heat pump, EV, mostly vegan, NW hydro grid',
    inputs: {
      country: 'United States',
      zipCode: '98006',
      gridRegion: 'WA / NWPP',
      customGridFactor: null,
      unitSystem: 'mi',
      currency: 'USD',
      householdSize: 2,
      heatingSource: 'Electric Heat Pump',
      monthlyKwh: 650,
      renewablePct: 0,
      monthlyGasTherms: 0,
      vehicleType: 'EV',
      weeklyDriveMiles: 100,
      weeklyTransitMiles: 10,
      shortFlights: 1,
      longFlights: 1,
      flightClass: 'Economy',
      includeRadiativeForcing: true,
      dietTier: 'Mostly Vegan (occasional dairy)',
      useGranularDiet: false,
      dietServings: { ...DEFAULT_DIET_SERVINGS_BY_TIER['Mostly Vegan (occasional dairy)'] },
      foodWaste: 'Almost Zero',
      clothingItemsQtr: 2,
      clothingSourcing: 'New Standard',
      clothingLifespan: 3,
      electronicsEnabled: false,
      phoneYears: 3,
      laptopYears: 4,
      tvYears: 7,
      plasticHabit: 'Minimal',
    },
  },
  'us-commuter': {
    id: 'us-commuter',
    name: 'US Suburban Commuter',
    regionTag: 'Dublin, OH · USA',
    subtitle: 'Gas furnace, gas car, high-meat, average grid',
    inputs: {
      country: 'United States',
      zipCode: '43017',
      gridRegion: 'US Average',
      customGridFactor: null,
      unitSystem: 'mi',
      currency: 'USD',
      householdSize: 2,
      heatingSource: 'Natural Gas',
      monthlyKwh: 900,
      renewablePct: 0,
      monthlyGasTherms: 50,
      vehicleType: 'Gas Car',
      weeklyDriveMiles: 250,
      weeklyTransitMiles: 0,
      shortFlights: 2,
      longFlights: 1,
      flightClass: 'Economy',
      includeRadiativeForcing: true,
      dietTier: 'High-Meat',
      useGranularDiet: false,
      dietServings: { ...DEFAULT_DIET_SERVINGS_BY_TIER['High-Meat'] },
      foodWaste: 'Moderate',
      clothingItemsQtr: 8,
      clothingSourcing: 'New Standard',
      clothingLifespan: 3,
      electronicsEnabled: false,
      phoneYears: 3,
      laptopYears: 4,
      tvYears: 7,
      plasticHabit: 'Frequent',
    },
  },
  'navi-mumbai': {
    id: 'navi-mumbai',
    name: 'Navi Mumbai Apartment',
    regionTag: 'Vashi, Navi Mumbai · India',
    subtitle: 'AC apartment, LPG cooking, local train, vegetarian',
    inputs: {
      country: 'India',
      zipCode: '400703',
      gridRegion: 'India / CEA',
      customGridFactor: null,
      unitSystem: 'km',
      currency: 'INR',
      householdSize: 3,
      heatingSource: 'No Heating / AC Only',
      monthlyKwh: 320,
      renewablePct: 0,
      monthlyGasTherms: 8,
      vehicleType: 'No Car',
      weeklyDriveMiles: 0,
      weeklyTransitMiles: 120,
      shortFlights: 2,
      longFlights: 1,
      flightClass: 'Economy',
      includeRadiativeForcing: true,
      dietTier: 'Vegetarian',
      useGranularDiet: false,
      dietServings: { ...DEFAULT_DIET_SERVINGS_BY_TIER.Vegetarian },
      foodWaste: 'Almost Zero',
      clothingItemsQtr: 3,
      clothingSourcing: 'New Standard',
      clothingLifespan: 3,
      electronicsEnabled: false,
      phoneYears: 3,
      laptopYears: 4,
      tvYears: 7,
      plasticHabit: 'Moderate',
    },
  },
};

export interface CategoryBreakdownKg {
  homeEnergy: number;
  mobility: number;
  diet: number;
  consumption: number;
  total: number;
}

export type EffortLevel = 'Low' | 'Medium' | 'High';

export type TargetLens = 'target-1-5c' | 'fifty-pct-2030';

export interface LeverResult {
  key: keyof SimulatorToggles;
  category: 'Home Energy' | 'Mobility' | 'Diet' | 'Consumption';
  title: string;
  description: string;
  effort: EffortLevel;
  effortNote: string;
  active: boolean;
  applicable: boolean;
  savedKg: number;
  savedUsd: number;
  note?: string;
}

export type ClimateStatus = 'on-track' | 'transition' | 'high-impact';

export interface DataConfidence {
  level: 'Estimate' | 'Medium' | 'High';
  scorePct: number;
  uncertaintyPct: number;
  lowTons: number;
  highTons: number;
  verifiedItems: string[];
  tips: string[];
}

export interface SimulationSummary {
  baselineKg: CategoryBreakdownKg;
  simulatedKg: CategoryBreakdownKg;
  baselineTons: number;
  simulatedTons: number;
  reductionKg: number;
  reductionTons: number;
  reductionPct: number;
  gapToTargetTons: number;
  status: ClimateStatus;
  statusLabel: string;
  personalHalfMilestoneTons: number;
  overshootDateLabel: string;
  overshootDays: number | null;
  totalSavingsUsd: number;
  baseGridFactor: number;
  effectiveGridFactor: number;
  baseVehicleFactor: number;
  activeVehicleFactor: number;
  activeDietBaseKg: number;
  effectiveClothingKgPerItem: number;
  annualElectronicsKg: number;
  flightShortKg: number;
  flightLongKg: number;
  confidence: DataConfidence;
  levers: LeverResult[];
}

function safeNonNegative(n: number): number {
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

export function getVehicleFactor(
  vehicleType: VehicleType,
  gridRegion: GridRegion,
  renewablePct: number,
  customGridFactor?: number | null
): number {
  if (vehicleType === 'EV') {
    const renewableFrac = Math.min(1, Math.max(0, renewablePct / 100));
    return EV_KWH_PER_MI * resolveGridFactor(gridRegion, customGridFactor) * (1 - renewableFrac);
  }
  return VEHICLE_BASE_FACTORS[vehicleType];
}

function formatOvershootDate2027(daysAfterJan1: number): string {
  const clamped = Math.max(0, Math.min(365, Math.round(daysAfterJan1)));
  const dt = new Date(Date.UTC(2027, 0, 1 + clamped));
  return dt.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function getClimateStatus(tons: number): { status: ClimateStatus; label: string } {
  if (tons <= TARGET_1_5C_TONS) {
    return { status: 'on-track', label: 'On Track (1.5°C)' };
  }
  if (tons <= TRANSITION_ZONE_MAX_TONS) {
    return { status: 'transition', label: 'Transition Zone' };
  }
  return { status: 'high-impact', label: 'High Impact' };
}

export function calculateSimulation(
  inputs: LifestyleInputs,
  toggles: SimulatorToggles
): SimulationSummary {
  const householdSize = Math.max(1, Math.floor(inputs.householdSize || 1));
  const monthlyKwh = safeNonNegative(inputs.monthlyKwh);
  const renewableFrac = Math.min(1, Math.max(0, inputs.renewablePct / 100));
  const monthlyGasTherms = safeNonNegative(inputs.monthlyGasTherms);
  const weeklyDriveMiles = safeNonNegative(inputs.weeklyDriveMiles);
  const weeklyTransitMiles = safeNonNegative(inputs.weeklyTransitMiles);
  const shortFlights = Math.floor(safeNonNegative(inputs.shortFlights));
  const longFlights = Math.floor(safeNonNegative(inputs.longFlights));
  const clothingItemsQtr = safeNonNegative(inputs.clothingItemsQtr);

  const gridFactor = resolveGridFactor(inputs.gridRegion, inputs.customGridFactor);
  const baseGridEffective = gridFactor * (1 - renewableFrac);

  const baseVehicleFactor =
    inputs.vehicleType === 'EV'
      ? EV_KWH_PER_MI * baseGridEffective
      : VEHICLE_BASE_FACTORS[inputs.vehicleType];

  const { shortKg: flightShortKg, longKg: flightLongKg } = getFlightEmissionFactors(
    inputs.flightClass,
    inputs.includeRadiativeForcing
  );

  const baseDietKg = inputs.useGranularDiet
    ? calculateGranularDietKg(inputs.dietServings)
    : DIET_BASE_KG[inputs.dietTier];
  const baseWasteMult = FOOD_WASTE_MULTIPLIER[inputs.foodWaste];
  const basePlasticKg = PLASTIC_KG[inputs.plasticHabit];
  const clothingKgPerItem = getEffectiveClothingKgPerItem(
    inputs.clothingSourcing,
    inputs.clothingLifespan
  );
  const annualElectronicsKg = getAnnualElectronicsKg(inputs);

  // Baseline annual kg CO2e
  const baseElectricityKg = (monthlyKwh * 12 * baseGridEffective) / householdSize;
  const baseGasKg = (monthlyGasTherms * 12 * NATURAL_GAS_KG_PER_THERM) / householdSize;
  const baseHomeEnergyKg = baseElectricityKg + baseGasKg;

  const baseDrivingKg = weeklyDriveMiles * 52 * baseVehicleFactor;
  const baseTransitKg = weeklyTransitMiles * 52 * PUBLIC_TRANSIT_KG_PER_MI;
  const baseFlightsKg = shortFlights * flightShortKg + longFlights * flightLongKg;
  const baseMobilityKg = baseDrivingKg + baseTransitKg + baseFlightsKg;

  const baseDietTotalKg = baseDietKg * baseWasteMult;
  const baseClothingKg = clothingItemsQtr * 4 * clothingKgPerItem;
  const baseConsumptionKg = baseClothingKg + annualElectronicsKg + basePlasticKg;

  const baselineKg: CategoryBreakdownKg = {
    homeEnergy: baseHomeEnergyKg,
    mobility: baseMobilityKg,
    diet: baseDietTotalKg,
    consumption: baseConsumptionKg,
    total: baseHomeEnergyKg + baseMobilityKg + baseDietTotalKg + baseConsumptionKg,
  };

  // Cross-lever effective grid factor
  const effectiveRenewableFrac = toggles.solar100 ? 1 : renewableFrac;
  const effectiveGridFactor = gridFactor * (1 - effectiveRenewableFrac);

  // Home energy simulated
  const heatPumpActive = toggles.heatPump && monthlyGasTherms > 0;
  const simElectricityKg = (monthlyKwh * 12 * effectiveGridFactor) / householdSize;
  const simGasKg = heatPumpActive ? 0 : baseGasKg;
  const simHeatPumpElecKg = heatPumpActive
    ? (monthlyGasTherms * 12 * HEAT_PUMP_KWH_PER_THERM * effectiveGridFactor) / householdSize
    : 0;
  const simHomeEnergyKg = simElectricityKg + simGasKg + simHeatPumpElecKg;

  // Mobility simulated
  const evApplicable =
    inputs.vehicleType !== 'EV' && inputs.vehicleType !== 'No Car' && weeklyDriveMiles > 0;
  const switchEvActive = toggles.switchEv && evApplicable;
  const activeVehicleType: VehicleType = switchEvActive ? 'EV' : inputs.vehicleType;
  const activeVehicleFactor =
    activeVehicleType === 'EV' ? EV_KWH_PER_MI * effectiveGridFactor : baseVehicleFactor;

  const transitShiftActive = toggles.transitShift && weeklyDriveMiles > 0;
  const shiftedWeeklyMiles = transitShiftActive ? weeklyDriveMiles * 0.25 : 0;
  const remainingWeeklyMiles = weeklyDriveMiles - shiftedWeeklyMiles;

  const simDrivingKg = remainingWeeklyMiles * 52 * activeVehicleFactor;
  const simShiftedTransitKg = shiftedWeeklyMiles * 52 * SHIFTED_TRANSIT_BIKE_KG_PER_MI;
  const simShortFlights = Math.max(0, shortFlights - (toggles.cutShortFlight ? 1 : 0));
  const simLongFlights = Math.max(0, longFlights - (toggles.cutLongFlight ? 1 : 0));
  const simFlightsKg = simShortFlights * flightShortKg + simLongFlights * flightLongKg;
  const simMobilityKg = simDrivingKg + simShiftedTransitKg + baseTransitKg + simFlightsKg;

  // Diet simulated
  const activeDietBaseKg = toggles.veganDiet ? Math.min(baseDietKg, 1050) : baseDietKg;
  const activeWasteMult = toggles.zeroWaste ? Math.min(baseWasteMult, 0.95) : baseWasteMult;
  const simDietTotalKg = activeDietBaseKg * activeWasteMult;

  // Consumption simulated
  const simClothingItemsQtr = toggles.halveClothing ? clothingItemsQtr * 0.5 : clothingItemsQtr;
  const simClothingKg = simClothingItemsQtr * 4 * clothingKgPerItem;
  const simPlasticKg = toggles.noPlastics ? Math.min(basePlasticKg, 50) : basePlasticKg;
  const simConsumptionKg = simClothingKg + annualElectronicsKg + simPlasticKg;

  const simulatedKg: CategoryBreakdownKg = {
    homeEnergy: simHomeEnergyKg,
    mobility: simMobilityKg,
    diet: simDietTotalKg,
    consumption: simConsumptionKg,
    total: simHomeEnergyKg + simMobilityKg + simDietTotalKg + simConsumptionKg,
  };

  // Lever-by-lever transparent impact calculations
  const potentialHpElecKg =
    (monthlyGasTherms * 12 * HEAT_PUMP_KWH_PER_THERM * effectiveGridFactor) / householdSize;
  const heatPumpSavedKg =
    monthlyGasTherms > 0 ? Math.max(0, baseGasKg - potentialHpElecKg) : 0;
  const heatPumpSavedUsd =
    monthlyGasTherms > 0 ? (0.45 * monthlyGasTherms * 12) / householdSize : 0;

  let heatPumpNote: string | undefined;
  if (monthlyGasTherms === 0) {
    heatPumpNote = 'Already 0 gas/LPG therms per month';
  } else if (gridFactor >= 0.55 && !toggles.solar100 && heatPumpSavedKg === 0) {
    heatPumpNote = 'On a high-carbon grid, pair with 100% Solar for net carbon savings.';
  } else if (toggles.solar100) {
    heatPumpNote = 'Powered by 100% solar/renewable electricity (0 grid CO2e).';
  }

  const solarHomeSavedKg = Math.max(0, baseElectricityKg);
  const solarExistingEvSavedKg =
    inputs.vehicleType === 'EV' ? Math.max(0, remainingWeeklyMiles * 52 * baseVehicleFactor) : 0;
  const solarSavedKg = solarHomeSavedKg + solarExistingEvSavedKg;
  const solarSavedUsd = (monthlyKwh * 12 * (1 - renewableFrac) * 0.1) / householdSize;

  let solarNote: string | undefined;
  if (renewableFrac >= 1) {
    solarNote = 'Already at 100% renewable electricity';
  } else if (inputs.vehicleType === 'EV' || switchEvActive || heatPumpActive) {
    const extras: string[] = [];
    if (heatPumpActive) extras.push('heat pump');
    if (inputs.vehicleType === 'EV' || switchEvActive) extras.push('EV charging');
    solarNote = `Sets grid factor to 0 kg/kWh (also decarbonizes ${extras.join(' & ')}).`;
  }

  const evTargetFactor = EV_KWH_PER_MI * effectiveGridFactor;
  const evMileageForCalc = remainingWeeklyMiles;
  const evSavedKg = evApplicable
    ? Math.max(0, evMileageForCalc * 52 * (baseVehicleFactor - evTargetFactor))
    : 0;
  const evFuelRate =
    inputs.vehicleType === 'Gas Car' ? 0.1 : inputs.vehicleType === 'Two-Wheeler / Scooter' ? 0.03 : 0.05;
  const evSavedUsd = evApplicable ? evMileageForCalc * 52 * evFuelRate : 0;

  let evNote: string | undefined;
  if (inputs.vehicleType === 'EV') {
    evNote = 'Already driving an EV';
  } else if (inputs.vehicleType === 'No Car') {
    evNote = 'Already car-free';
  } else if (weeklyDriveMiles === 0) {
    evNote = '0 weekly driving distance entered';
  } else if (toggles.solar100) {
    evNote = 'Charging powered by 100% Solar (0.00 kg/mi).';
  } else if (evSavedKg === 0) {
    evNote = `Active grid intensity (${gridFactor.toFixed(3)} kg/kWh) offsets EV gain — pair with 100% Solar.`;
  } else {
    evNote = `EV factor at ${gridFactor.toFixed(3)} kg/kWh: ${evTargetFactor.toFixed(3)} kg/mi.`;
  }

  const potentialShiftedMiles = weeklyDriveMiles * 0.25;
  const transitShiftSavedKg =
    weeklyDriveMiles > 0
      ? Math.max(
          0,
          potentialShiftedMiles * 52 * (activeVehicleFactor - SHIFTED_TRANSIT_BIKE_KG_PER_MI)
        )
      : 0;
  const transitShiftSavedUsd = weeklyDriveMiles > 0 ? potentialShiftedMiles * 52 * 0.15 : 0;

  let transitNote: string | undefined;
  if (weeklyDriveMiles === 0) {
    transitNote = '0 weekly driving distance to shift';
  } else if (activeVehicleFactor <= SHIFTED_TRANSIT_BIKE_KG_PER_MI) {
    transitNote =
      'Your active vehicle factor is already cleaner than the 0.045 kg/mi transit/bike blend.';
  } else {
    transitNote = `Shifts ${formatDistance(
      potentialShiftedMiles * 52,
      inputs.unitSystem
    )}/yr to transit & biking.`;
  }

  const shortFlightSavedKg = Math.min(1, shortFlights) * flightShortKg;
  const shortFlightSavedUsd = shortFlights >= 1 ? Math.round(300 * FLIGHT_CLASS_MULTIPLIER[inputs.flightClass]) : 0;
  const longFlightSavedKg = Math.min(1, longFlights) * flightLongKg;
  const longFlightSavedUsd = longFlights >= 1 ? Math.round(900 * FLIGHT_CLASS_MULTIPLIER[inputs.flightClass]) : 0;

  const veganSavedKg = Math.max(0, (baseDietKg - 1050) * baseWasteMult);
  const veganSavingsMap: Record<DietTier, number> = {
    'High-Meat': 400,
    'Low-Meat': 250,
    Pescatarian: 150,
    Vegetarian: 150,
    'Mostly Vegan (occasional dairy)': 50,
    'Fully Vegan': 0,
  };
  const veganSavedUsd = inputs.useGranularDiet
    ? Math.max(0, Math.round((veganSavedKg / 1550) * 400))
    : veganSavingsMap[inputs.dietTier];

  const wasteSavedKg = activeDietBaseKg * Math.max(0, baseWasteMult - 0.95);
  const wasteSavingsMap: Record<FoodWasteHabit, number> = {
    High: 400,
    Moderate: 200,
    'Almost Zero': 0,
  };
  const wasteSavedUsd = wasteSavingsMap[inputs.foodWaste];

  const clothingSavedKg = Math.max(0, clothingItemsQtr * 0.5 * 4 * clothingKgPerItem);
  const clothingSavedUsd = Math.max(
    0,
    clothingItemsQtr * 0.5 * 4 * (inputs.clothingSourcing === 'Secondhand / Thrifted' ? 18 : 40)
  );

  const plasticSavedKg = Math.max(0, basePlasticKg - 50);
  const plasticSavingsMap: Record<PlasticHabit, number> = {
    Frequent: 150,
    Moderate: 75,
    Minimal: 0,
  };
  const plasticSavedUsd = plasticSavingsMap[inputs.plasticHabit];

  const levers: LeverResult[] = [
    {
      key: 'heatPump',
      category: 'Home Energy',
      title: 'Switch Gas Heating / Cooking to Electric',
      description:
        'Replaces gas/LPG therms with efficient electric heat pump or induction load (9.8 kWh/therm).',
      effort: 'High',
      effortNote: 'Equipment upgrade · rebates help',
      active: toggles.heatPump,
      applicable: monthlyGasTherms > 0,
      savedKg: heatPumpSavedKg,
      savedUsd: heatPumpSavedUsd,
      note: heatPumpNote,
    },
    {
      key: 'solar100',
      category: 'Home Energy',
      title: 'Go 100% Renewable / Rooftop Solar',
      description:
        'Eliminates remaining grid emissions for home power, EV charging, and electric heat pump.',
      effort: 'Medium',
      effortNote: 'Utility green tariff or solar install',
      active: toggles.solar100,
      applicable: renewableFrac < 1,
      savedKg: solarSavedKg,
      savedUsd: solarSavedUsd,
      note: solarNote,
    },
    {
      key: 'switchEv',
      category: 'Mobility',
      title: 'Switch Personal Vehicle to EV',
      description:
        'Replaces combustion, hybrid, or scooter driving with an EV charged on your active grid mix.',
      effort: 'High',
      effortNote: 'Major purchase · time with next car',
      active: toggles.switchEv,
      applicable: evApplicable,
      savedKg: evSavedKg,
      savedUsd: evSavedUsd,
      note: evNote,
    },
    {
      key: 'transitShift',
      category: 'Mobility',
      title: 'Shift 25% of Driving to Public Transit / Bike',
      description:
        'Replaces a quarter of weekly driving with a blended transit & cycling factor (0.045 kg/mi).',
      effort: 'Medium',
      effortNote: 'Commute routine · 1–2 days/week',
      active: toggles.transitShift,
      applicable: weeklyDriveMiles > 0,
      savedKg: transitShiftSavedKg,
      savedUsd: transitShiftSavedUsd,
      note: transitNote,
    },
    {
      key: 'cutShortFlight',
      category: 'Mobility',
      title: 'Cut 1 Short-Haul Flight / Year',
      description: `Avoids one round-trip flight under 3 hours (${flightShortKg.toLocaleString()} kg CO2e, ${inputs.flightClass}).`,
      effort: 'Medium',
      effortNote: 'Swap for rail, bus, or video call',
      active: toggles.cutShortFlight,
      applicable: shortFlights >= 1,
      savedKg: shortFlightSavedKg,
      savedUsd: shortFlightSavedUsd,
      note: shortFlights === 0 ? 'Already 0 short-haul flights/yr' : undefined,
    },
    {
      key: 'cutLongFlight',
      category: 'Mobility',
      title: 'Cut 1 Long-Haul Flight / Year',
      description: `Avoids one round-trip flight 3+ hours (${flightLongKg.toLocaleString()} kg CO2e, ${inputs.flightClass}).`,
      effort: 'Medium',
      effortNote: 'Combine trips or closer destination',
      active: toggles.cutLongFlight,
      applicable: longFlights >= 1,
      savedKg: longFlightSavedKg,
      savedUsd: longFlightSavedUsd,
      note: longFlights === 0 ? 'Already 0 long-haul flights/yr' : undefined,
    },
    {
      key: 'veganDiet',
      category: 'Diet',
      title: 'Shift to Fully Vegan Diet',
      description: 'Moves baseline dietary footprint down to 1,050 kg CO2e/yr (Poore & Nemecek 2018).',
      effort: 'Medium',
      effortNote: 'Gradual meal-prep habit shift',
      active: toggles.veganDiet,
      applicable: baseDietKg > 1050,
      savedKg: veganSavedKg,
      savedUsd: veganSavedUsd,
      note: baseDietKg <= 1050 ? 'Already at or below vegan baseline' : undefined,
    },
    {
      key: 'zeroWaste',
      category: 'Diet',
      title: 'Cut Food Waste to Almost Zero',
      description: 'Reduces household food waste multiplier down to 0.95x on your active diet.',
      effort: 'Low',
      effortNote: 'Quick win · saves grocery money fast',
      active: toggles.zeroWaste,
      applicable: inputs.foodWaste !== 'Almost Zero',
      savedKg: wasteSavedKg,
      savedUsd: wasteSavedUsd,
      note: inputs.foodWaste === 'Almost Zero' ? 'Already at almost zero food waste' : undefined,
    },
    {
      key: 'halveClothing',
      category: 'Consumption',
      title: 'Halve New Clothing Purchases',
      description: `Buys half as many clothing & footwear items each quarter (${clothingKgPerItem.toFixed(1)} kg/item active).`,
      effort: 'Low',
      effortNote: 'Buy less, mend, or buy secondhand',
      active: toggles.halveClothing,
      applicable: clothingItemsQtr > 0,
      savedKg: clothingSavedKg,
      savedUsd: clothingSavedUsd,
      note: clothingItemsQtr === 0 ? 'Already 0 items per quarter' : undefined,
    },
    {
      key: 'noPlastics',
      category: 'Consumption',
      title: 'Eliminate Single-Use Plastics',
      description:
        'Brings single-use plastic & packaging footprint down to the Minimal baseline (50 kg/yr).',
      effort: 'Low',
      effortNote: 'Simple bottle, bag & refill swaps',
      active: toggles.noPlastics,
      applicable: inputs.plasticHabit !== 'Minimal',
      savedKg: plasticSavedKg,
      savedUsd: plasticSavedUsd,
      note:
        inputs.plasticHabit === 'Minimal' ? 'Already at minimal single-use plastics' : undefined,
    },
  ];

  const baselineTons = baselineKg.total / 1000;
  const simulatedTons = simulatedKg.total / 1000;
  const reductionKg = Math.max(0, baselineKg.total - simulatedKg.total);
  const reductionTons = reductionKg / 1000;
  const reductionPct = baselineKg.total > 0 ? (reductionKg / baselineKg.total) * 100 : 0;

  const { status, label: statusLabel } = getClimateStatus(simulatedTons);

  const overshootDays =
    simulatedTons <= TARGET_1_5C_TONS
      ? null
      : Math.round(365 * (TARGET_1_5C_TONS / simulatedTons));
  const overshootDateLabel =
    overshootDays === null
      ? 'No Overshoot (Within 1.5°C Budget)'
      : formatOvershootDate2027(overshootDays);

  const totalSavingsUsd = levers
    .filter((l) => l.active)
    .reduce((sum, l) => sum + l.savedUsd, 0);

  // Transparent data confidence & uncertainty band
  let confidenceScore = 50;
  const verifiedItems: string[] = ['Household energy bills, distance, flights & class'];
  const tips: string[] = [];

  if (inputs.customGridFactor !== null && Number.isFinite(inputs.customGridFactor)) {
    confidenceScore += 20;
    verifiedItems.push(`Custom utility grid factor (${inputs.customGridFactor.toFixed(3)} kg/kWh)`);
  } else {
    tips.push('Enter your utility’s exact kg CO2e/kWh factor in Home Energy');
  }

  if (inputs.useGranularDiet) {
    confidenceScore += 15;
    verifiedItems.push('Weekly granular diet servings');
  } else {
    tips.push('Fine-tune weekly servings inside the Diet tab');
  }

  if (inputs.electronicsEnabled) {
    confidenceScore += 10;
    verifiedItems.push('Amortized electronics lifespans');
  } else {
    tips.push('Include phone, laptop & TV lifespans in Consumption');
  }

  if (inputs.clothingSourcing !== 'New Standard' || inputs.clothingLifespan !== 3) {
    confidenceScore += 5;
    verifiedItems.push('Custom clothing sourcing / lifespan');
  }

  const level: DataConfidence['level'] =
    confidenceScore >= 85 ? 'High' : confidenceScore >= 65 ? 'Medium' : 'Estimate';
  const uncertaintyPct = level === 'High' ? 10 : level === 'Medium' ? 16 : 22;
  const confidence: DataConfidence = {
    level,
    scorePct: Math.min(100, confidenceScore),
    uncertaintyPct,
    lowTons: Math.max(0, simulatedTons * (1 - uncertaintyPct / 100)),
    highTons: simulatedTons * (1 + uncertaintyPct / 100),
    verifiedItems,
    tips: tips.slice(0, 2),
  };

  return {
    baselineKg,
    simulatedKg,
    baselineTons,
    simulatedTons,
    reductionKg,
    reductionTons,
    reductionPct,
    gapToTargetTons: simulatedTons - TARGET_1_5C_TONS,
    status,
    statusLabel,
    personalHalfMilestoneTons: baselineTons * 0.5,
    overshootDateLabel,
    overshootDays,
    totalSavingsUsd,
    baseGridFactor: gridFactor,
    effectiveGridFactor,
    baseVehicleFactor,
    activeVehicleFactor,
    activeDietBaseKg: baseDietKg,
    effectiveClothingKgPerItem: clothingKgPerItem,
    annualElectronicsKg,
    flightShortKg,
    flightLongKg,
    confidence,
    levers,
  };
}

export interface TargetPathResult {
  toggles: SimulatorToggles;
  targetTons: number;
  achievedTons: number;
  selectedCount: number;
  reachedTarget: boolean;
}

/**
 * Finds the smallest, highest-impact combination of achievable What-If levers
 * to bring annual emissions down to or below targetKg.
 */
function findPathToTargetKg(inputs: LifestyleInputs, targetKg: number): TargetPathResult {
  const result: SimulatorToggles = { ...DEFAULT_TOGGLES };
  const base = calculateSimulation(inputs, result);
  const safeTargetKg = Math.max(0, targetKg);

  if (base.baselineKg.total <= safeTargetKg + 1) {
    return {
      toggles: result,
      targetTons: safeTargetKg / 1000,
      achievedTons: base.baselineTons,
      selectedCount: 0,
      reachedTarget: true,
    };
  }

  // Greedily pick the remaining lever offering the largest real reduction at each step
  for (let i = 0; i < 10; i++) {
    const curr = calculateSimulation(inputs, result);
    if (curr.simulatedKg.total <= safeTargetKg + 1) break;

    let bestKey: keyof SimulatorToggles | null = null;
    let bestDrop = 0;

    for (const key of Object.keys(result) as (keyof SimulatorToggles)[]) {
      if (result[key]) continue;
      const trial = { ...result, [key]: true };
      const trialSim = calculateSimulation(inputs, trial);
      const drop = curr.simulatedKg.total - trialSim.simulatedKg.total;
      if (drop > bestDrop + 0.5) {
        bestDrop = drop;
        bestKey = key;
      }
    }

    if (!bestKey) break;
    result[bestKey] = true;
  }

  const finalSim = calculateSimulation(inputs, result);
  const selectedCount = Object.values(result).filter(Boolean).length;
  return {
    toggles: result,
    targetTons: safeTargetKg / 1000,
    achievedTons: finalSim.simulatedTons,
    selectedCount,
    reachedTarget: finalSim.simulatedKg.total <= safeTargetKg + 1,
  };
}

/**
 * Finds the smallest, highest-impact combination of achievable What-If levers
 * that cuts the user's baseline emissions by at least 50% (Personal 2030 Milestone).
 */
export function findFiftyPercentPath(inputs: LifestyleInputs): SimulatorToggles {
  const base = calculateSimulation(inputs, DEFAULT_TOGGLES);
  return findPathToTargetKg(inputs, base.baselineKg.total * 0.5).toggles;
}

export function computeTargetPath(
  inputs: LifestyleInputs,
  lens: TargetLens
): TargetPathResult {
  const base = calculateSimulation(inputs, DEFAULT_TOGGLES);
  const targetKg =
    lens === 'target-1-5c' ? TARGET_1_5C_TONS * 1000 : base.baselineKg.total * 0.5;
  return findPathToTargetKg(inputs, targetKg);
}

