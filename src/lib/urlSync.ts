import {
  ClothingLifespan,
  ClothingSourcing,
  CURRENCY_OPTIONS,
  CurrencyCode,
  DEFAULT_DIET_SERVINGS_BY_TIER,
  DEFAULT_TOGGLES,
  DietTier,
  FlightClass,
  FoodWasteHabit,
  GRID_OPTIONS,
  GridRegion,
  HeatingSource,
  LifestyleInputs,
  PlasticHabit,
  SAMPLE_PERSONAS,
  SimulatorToggles,
  UnitSystem,
  VehicleType,
} from './carbonModel';

const HEATING_OPTIONS: HeatingSource[] = [
  'Natural Gas',
  'Electric Resistance',
  'Electric Heat Pump',
  'Oil/Propane',
  'No Heating / AC Only',
];
const VEHICLE_OPTIONS: VehicleType[] = [
  'Gas Car',
  'Hybrid',
  'Plug-in Hybrid',
  'EV',
  'Two-Wheeler / Scooter',
  'No Car',
];
const FLIGHT_CLASSES: FlightClass[] = ['Economy', 'Premium Economy', 'Business', 'First'];
const DIET_OPTIONS: DietTier[] = [
  'Fully Vegan',
  'Mostly Vegan (occasional dairy)',
  'Vegetarian',
  'Pescatarian',
  'Low-Meat',
  'High-Meat',
];
const WASTE_OPTIONS: FoodWasteHabit[] = ['Almost Zero', 'Moderate', 'High'];
const PLASTIC_OPTIONS: PlasticHabit[] = ['Minimal', 'Moderate', 'Frequent'];
const CLOTHING_SOURCES: ClothingSourcing[] = [
  'New Fast Fashion',
  'New Standard',
  'Secondhand / Thrifted',
];
const LIFESPANS: ClothingLifespan[] = [1, 3, 5, 8];
const UNIT_OPTIONS: UnitSystem[] = ['mi', 'km'];

const TOGGLE_KEYS: (keyof SimulatorToggles)[] = [
  'heatPump',
  'solar100',
  'switchEv',
  'transitShift',
  'cutShortFlight',
  'cutLongFlight',
  'veganDiet',
  'zeroWaste',
  'halveClothing',
  'noPlastics',
];

function parseNumber(val: string | null, fallback: number, min = 0, max = 1_000_000): number {
  if (val === null || val.trim() === '') return fallback;
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function parseOptionalFactor(val: string | null): number | null {
  if (val === null || val.trim() === '') return null;
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0 || num > 2) return null;
  return Math.round(num * 1000) / 1000;
}

function parseEnum<T extends string>(val: string | null, options: T[], fallback: T): T {
  if (val === null) return fallback;
  const found = options.find((opt) => opt === val);
  return found ?? fallback;
}

export function decodeStateFromUrl(search: string): {
  inputs: LifestyleInputs;
  toggles: SimulatorToggles;
  hasUrlState: boolean;
} {
  const params = new URLSearchParams(search);
  const base = SAMPLE_PERSONAS['us-commuter'].inputs;
  const hasUrlState =
    params.has('grid') ||
    params.has('kwh') ||
    params.has('veh') ||
    params.has('diet') ||
    params.has('levers');

  if (!hasUrlState) {
    return {
      inputs: { ...base, dietServings: { ...base.dietServings } },
      toggles: { ...DEFAULT_TOGGLES },
      hasUrlState: false,
    };
  }

  const dietTier = parseEnum(params.get('diet'), DIET_OPTIONS, base.dietTier);
  const defaultServings = DEFAULT_DIET_SERVINGS_BY_TIER[dietTier];
  const rawLifespan = Number(params.get('life'));
  const clothingLifespan: ClothingLifespan = LIFESPANS.includes(rawLifespan as ClothingLifespan)
    ? (rawLifespan as ClothingLifespan)
    : base.clothingLifespan;

  const inputs: LifestyleInputs = {
    country: (params.get('ctry') ?? base.country).slice(0, 50),
    zipCode: (params.get('zip') ?? base.zipCode).slice(0, 14),
    gridRegion: parseEnum<GridRegion>(params.get('grid'), GRID_OPTIONS, base.gridRegion),
    customGridFactor: parseOptionalFactor(params.get('cgf')),
    unitSystem: parseEnum<UnitSystem>(params.get('unit'), UNIT_OPTIONS, base.unitSystem),
    currency: parseEnum<CurrencyCode>(params.get('cur'), CURRENCY_OPTIONS, base.currency),
    householdSize: Math.round(parseNumber(params.get('hh'), base.householdSize, 1, 20)),
    heatingSource: parseEnum(params.get('heat'), HEATING_OPTIONS, base.heatingSource),
    monthlyKwh: parseNumber(params.get('kwh'), base.monthlyKwh, 0, 50000),
    renewablePct: parseNumber(params.get('ren'), base.renewablePct, 0, 100),
    monthlyGasTherms: parseNumber(params.get('gas'), base.monthlyGasTherms, 0, 5000),
    vehicleType: parseEnum(params.get('veh'), VEHICLE_OPTIONS, base.vehicleType),
    weeklyDriveMiles: parseNumber(params.get('drv'), base.weeklyDriveMiles, 0, 5000),
    weeklyTransitMiles: parseNumber(params.get('trn'), base.weeklyTransitMiles, 0, 5000),
    shortFlights: Math.round(parseNumber(params.get('sf'), base.shortFlights, 0, 100)),
    longFlights: Math.round(parseNumber(params.get('lf'), base.longFlights, 0, 100)),
    flightClass: parseEnum(params.get('fcls'), FLIGHT_CLASSES, base.flightClass),
    includeRadiativeForcing: params.get('rf') !== '0',
    dietTier,
    useGranularDiet: params.get('gd') === '1',
    dietServings: {
      beefLambPerWk: parseNumber(params.get('beef'), defaultServings.beefLambPerWk, 0, 30),
      porkPoultryPerWk: parseNumber(params.get('pltry'), defaultServings.porkPoultryPerWk, 0, 30),
      fishPerWk: parseNumber(params.get('fish'), defaultServings.fishPerWk, 0, 30),
      dairyCheesePerWk: parseNumber(params.get('dairy'), defaultServings.dairyCheesePerWk, 0, 40),
      plantProteinsPerWk: parseNumber(params.get('plant'), defaultServings.plantProteinsPerWk, 0, 40),
    },
    foodWaste: parseEnum(params.get('waste'), WASTE_OPTIONS, base.foodWaste),
    clothingItemsQtr: parseNumber(params.get('cloth'), base.clothingItemsQtr, 0, 200),
    clothingSourcing: parseEnum(params.get('csrc'), CLOTHING_SOURCES, base.clothingSourcing),
    clothingLifespan,
    electronicsEnabled: params.get('elec') === '1',
    phoneYears: parseNumber(params.get('phyr'), base.phoneYears, 1, 12),
    laptopYears: parseNumber(params.get('lpyr'), base.laptopYears, 1, 15),
    tvYears: parseNumber(params.get('tvyr'), base.tvYears, 1, 20),
    plasticHabit: parseEnum(params.get('plas'), PLASTIC_OPTIONS, base.plasticHabit),
  };

  const toggles: SimulatorToggles = { ...DEFAULT_TOGGLES };
  const rawLevers = params.get('levers');
  if (rawLevers) {
    const activeSet = new Set(rawLevers.split(',').filter(Boolean));
    for (const key of TOGGLE_KEYS) {
      toggles[key] = activeSet.has(key);
    }
  }

  return { inputs, toggles, hasUrlState: true };
}

export function encodeStateToUrlParams(
  inputs: LifestyleInputs,
  toggles: SimulatorToggles
): URLSearchParams {
  const params = new URLSearchParams();
  if (inputs.country) params.set('ctry', inputs.country);
  if (inputs.zipCode) params.set('zip', inputs.zipCode);
  params.set('grid', inputs.gridRegion);
  if (inputs.customGridFactor !== null && Number.isFinite(inputs.customGridFactor)) {
    params.set('cgf', String(inputs.customGridFactor));
  }
  params.set('unit', inputs.unitSystem);
  params.set('cur', inputs.currency);
  params.set('hh', String(inputs.householdSize));
  params.set('heat', inputs.heatingSource);
  params.set('kwh', String(inputs.monthlyKwh));
  params.set('ren', String(inputs.renewablePct));
  params.set('gas', String(inputs.monthlyGasTherms));
  params.set('veh', inputs.vehicleType);
  params.set('drv', String(inputs.weeklyDriveMiles));
  params.set('trn', String(inputs.weeklyTransitMiles));
  params.set('sf', String(inputs.shortFlights));
  params.set('lf', String(inputs.longFlights));
  if (inputs.flightClass !== 'Economy') params.set('fcls', inputs.flightClass);
  if (!inputs.includeRadiativeForcing) params.set('rf', '0');
  params.set('diet', inputs.dietTier);
  if (inputs.useGranularDiet) {
    params.set('gd', '1');
    params.set('beef', String(inputs.dietServings.beefLambPerWk));
    params.set('pltry', String(inputs.dietServings.porkPoultryPerWk));
    params.set('fish', String(inputs.dietServings.fishPerWk));
    params.set('dairy', String(inputs.dietServings.dairyCheesePerWk));
    params.set('plant', String(inputs.dietServings.plantProteinsPerWk));
  }
  params.set('waste', inputs.foodWaste);
  params.set('cloth', String(inputs.clothingItemsQtr));
  if (inputs.clothingSourcing !== 'New Standard') params.set('csrc', inputs.clothingSourcing);
  if (inputs.clothingLifespan !== 3) params.set('life', String(inputs.clothingLifespan));
  if (inputs.electronicsEnabled) {
    params.set('elec', '1');
    params.set('phyr', String(inputs.phoneYears));
    params.set('lpyr', String(inputs.laptopYears));
    params.set('tvyr', String(inputs.tvYears));
  }
  params.set('plas', inputs.plasticHabit);

  const activeLevers = TOGGLE_KEYS.filter((k) => toggles[k]);
  if (activeLevers.length > 0) {
    params.set('levers', activeLevers.join(','));
  }

  return params;
}
