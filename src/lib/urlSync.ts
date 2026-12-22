import {
  DEFAULT_TOGGLES,
  DietTier,
  FoodWasteHabit,
  GridRegion,
  HeatingSource,
  LifestyleInputs,
  PlasticHabit,
  SAMPLE_PERSONAS,
  SimulatorToggles,
  VehicleType,
} from './carbonModel';

const GRID_OPTIONS: GridRegion[] = ['WA / NWPP', 'US Average', 'Clean / Hydro', 'Coal-Heavy'];
const HEATING_OPTIONS: HeatingSource[] = [
  'Natural Gas',
  'Electric Resistance',
  'Electric Heat Pump',
  'Oil/Propane',
];
const VEHICLE_OPTIONS: VehicleType[] = ['Gas Car', 'Hybrid', 'Plug-in Hybrid', 'EV', 'No Car'];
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
      inputs: { ...base },
      toggles: { ...DEFAULT_TOGGLES },
      hasUrlState: false,
    };
  }

  const inputs: LifestyleInputs = {
    zipCode: (params.get('zip') ?? base.zipCode).slice(0, 12),
    gridRegion: parseEnum(params.get('grid'), GRID_OPTIONS, base.gridRegion),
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
    dietTier: parseEnum(params.get('diet'), DIET_OPTIONS, base.dietTier),
    foodWaste: parseEnum(params.get('waste'), WASTE_OPTIONS, base.foodWaste),
    clothingItemsQtr: parseNumber(params.get('cloth'), base.clothingItemsQtr, 0, 200),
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
  if (inputs.zipCode) params.set('zip', inputs.zipCode);
  params.set('grid', inputs.gridRegion);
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
  params.set('diet', inputs.dietTier);
  params.set('waste', inputs.foodWaste);
  params.set('cloth', String(inputs.clothingItemsQtr));
  params.set('plas', inputs.plasticHabit);

  const activeLevers = TOGGLE_KEYS.filter((k) => toggles[k]);
  if (activeLevers.length > 0) {
    params.set('levers', activeLevers.join(','));
  }

  return params;
}
