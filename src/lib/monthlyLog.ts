import {
  CLOTHING_KG_PER_ITEM,
  DIET_BASE_KG,
  DietTier,
  FOOD_WASTE_MULTIPLIER,
  FoodWasteHabit,
  GRID_FACTORS,
  GRID_OPTIONS,
  GridRegion,
  getVehicleFactor,
  LifestyleInputs,
  LONG_FLIGHT_KG,
  MONTHLY_1_5C_BUDGET_KG,
  NATURAL_GAS_KG_PER_THERM,
  PLASTIC_KG,
  PlasticHabit,
  PUBLIC_TRANSIT_KG_PER_MI,
  resolveGridFactor,
  SHORT_FLIGHT_KG,
  VehicleType,
} from './carbonModel';

export const MONTHLY_LOG_STORAGE_KEY = 'footprint15_monthly_log_2027_v1';

export const MONTHS_2027 = [
  { index: 0, key: '2027-01', short: 'Jan', label: 'January 2027' },
  { index: 1, key: '2027-02', short: 'Feb', label: 'February 2027' },
  { index: 2, key: '2027-03', short: 'Mar', label: 'March 2027' },
  { index: 3, key: '2027-04', short: 'Apr', label: 'April 2027' },
  { index: 4, key: '2027-05', short: 'May', label: 'May 2027' },
  { index: 5, key: '2027-06', short: 'Jun', label: 'June 2027' },
  { index: 6, key: '2027-07', short: 'Jul', label: 'July 2027' },
  { index: 7, key: '2027-08', short: 'Aug', label: 'August 2027' },
  { index: 8, key: '2027-09', short: 'Sep', label: 'September 2027' },
  { index: 9, key: '2027-10', short: 'Oct', label: 'October 2027' },
  { index: 10, key: '2027-11', short: 'Nov', label: 'November 2027' },
  { index: 11, key: '2027-12', short: 'Dec', label: 'December 2027' },
] as const;

export type MonthKey = (typeof MONTHS_2027)[number]['key'];

export interface MonthlyLogEntry {
  gridRegion: GridRegion;
  customGridFactor?: number | null;
  householdSize: number;
  vehicleType: VehicleType;
  electricityKwh: number;
  renewablePct: number;
  gasTherms: number;
  milesDriven: number;
  transitMiles: number;
  shortFlights: number;
  longFlights: number;
  dietTier: DietTier;
  foodWaste: FoodWasteHabit;
  clothingItems: number;
  plasticHabit: PlasticHabit;
  note: string;
  updatedAt: string;
}

export type MonthlyLogMap = Partial<Record<MonthKey, MonthlyLogEntry>>;

export interface MonthlyEmissionResult {
  homeEnergyKg: number;
  mobilityKg: number;
  dietKg: number;
  consumptionKg: number;
  totalKg: number;
  budgetDeltaKg: number; // totalKg - 208.33
}

export function createEntryFromBaseline(inputs: LifestyleInputs): MonthlyLogEntry {
  return {
    gridRegion: inputs.gridRegion,
    customGridFactor: inputs.customGridFactor ?? null,
    householdSize: Math.max(1, Math.floor(inputs.householdSize || 1)),
    vehicleType: inputs.vehicleType,
    electricityKwh: Math.round(inputs.monthlyKwh),
    renewablePct: Math.min(100, Math.max(0, Math.round(inputs.renewablePct))),
    gasTherms: Math.round(inputs.monthlyGasTherms * 10) / 10,
    milesDriven: Math.round((inputs.weeklyDriveMiles * 52) / 12),
    transitMiles: Math.round((inputs.weeklyTransitMiles * 52) / 12),
    shortFlights: 0,
    longFlights: 0,
    dietTier: inputs.dietTier,
    foodWaste: inputs.foodWaste,
    clothingItems: Math.round((inputs.clothingItemsQtr / 3) * 10) / 10,
    plasticHabit: inputs.plasticHabit,
    note: '',
    updatedAt: new Date().toISOString(),
  };
}

export function calculateMonthlyEmissions(entry: MonthlyLogEntry): MonthlyEmissionResult {
  const hh = Math.max(1, Math.floor(entry.householdSize || 1));
  const gridFactor = resolveGridFactor(entry.gridRegion, entry.customGridFactor);
  const renFrac = Math.min(1, Math.max(0, (entry.renewablePct || 0) / 100));

  const homeEnergyKg =
    (Math.max(0, entry.electricityKwh) * gridFactor * (1 - renFrac) +
      Math.max(0, entry.gasTherms) * NATURAL_GAS_KG_PER_THERM) /
    hh;

  const vehFactor = getVehicleFactor(
    entry.vehicleType,
    entry.gridRegion,
    entry.renewablePct,
    entry.customGridFactor
  );
  const mobilityKg =
    Math.max(0, entry.milesDriven) * vehFactor +
    Math.max(0, entry.transitMiles) * PUBLIC_TRANSIT_KG_PER_MI +
    Math.max(0, Math.floor(entry.shortFlights)) * SHORT_FLIGHT_KG +
    Math.max(0, Math.floor(entry.longFlights)) * LONG_FLIGHT_KG;

  const dietKg = (DIET_BASE_KG[entry.dietTier] / 12) * FOOD_WASTE_MULTIPLIER[entry.foodWaste];

  const consumptionKg =
    Math.max(0, entry.clothingItems) * CLOTHING_KG_PER_ITEM + PLASTIC_KG[entry.plasticHabit] / 12;

  const totalKg = homeEnergyKg + mobilityKg + dietKg + consumptionKg;

  return {
    homeEnergyKg,
    mobilityKg,
    dietKg,
    consumptionKg,
    totalKg,
    budgetDeltaKg: totalKg - MONTHLY_1_5C_BUDGET_KG,
  };
}

export function loadMonthlyLog(): MonthlyLogMap {
  try {
    const raw = window.localStorage.getItem(MONTHLY_LOG_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return sanitizeLogMap(parsed);
    }
    return {};
  } catch {
    return {};
  }
}

export function saveMonthlyLog(log: MonthlyLogMap): void {
  try {
    window.localStorage.setItem(MONTHLY_LOG_STORAGE_KEY, JSON.stringify(log));
  } catch {
    // Ignore storage quota errors silently
  }
}

const VALID_DIETS = new Set<string>(Object.keys(DIET_BASE_KG));
const VALID_WASTE = new Set<string>(Object.keys(FOOD_WASTE_MULTIPLIER));
const VALID_PLASTICS = new Set<string>(Object.keys(PLASTIC_KG));
const VALID_GRIDS = new Set<string>(GRID_OPTIONS);
const VALID_VEHICLES = new Set<string>([
  'Gas Car',
  'Hybrid',
  'Plug-in Hybrid',
  'EV',
  'Two-Wheeler / Scooter',
  'No Car',
]);
const VALID_MONTHS = new Set<string>(MONTHS_2027.map((m) => m.key));

function toSafeNum(val: unknown, fallback: number, min = 0, max = 1_000_000): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function sanitizeLogMap(raw: Record<string, unknown>): MonthlyLogMap {
  const candidate =
    raw.entries && typeof raw.entries === 'object' && !Array.isArray(raw.entries)
      ? (raw.entries as Record<string, unknown>)
      : raw;

  const cleaned: MonthlyLogMap = {};
  for (const [key, val] of Object.entries(candidate)) {
    if (!VALID_MONTHS.has(key) || !val || typeof val !== 'object') continue;
    const e = val as Record<string, unknown>;
    cleaned[key as MonthKey] = {
      gridRegion: VALID_GRIDS.has(String(e.gridRegion))
        ? (e.gridRegion as GridRegion)
        : 'US Average',
      customGridFactor:
        typeof e.customGridFactor === 'number' &&
        Number.isFinite(e.customGridFactor) &&
        e.customGridFactor >= 0 &&
        e.customGridFactor <= 2
          ? e.customGridFactor
          : null,
      householdSize: Math.round(toSafeNum(e.householdSize, 1, 1, 20)),
      vehicleType: VALID_VEHICLES.has(String(e.vehicleType))
        ? (e.vehicleType as VehicleType)
        : 'Gas Car',
      electricityKwh: toSafeNum(e.electricityKwh, 0, 0, 100000),
      renewablePct: toSafeNum(e.renewablePct, 0, 0, 100),
      gasTherms: toSafeNum(e.gasTherms, 0, 0, 10000),
      milesDriven: toSafeNum(e.milesDriven, 0, 0, 50000),
      transitMiles: toSafeNum(e.transitMiles, 0, 0, 50000),
      shortFlights: Math.round(toSafeNum(e.shortFlights, 0, 0, 50)),
      longFlights: Math.round(toSafeNum(e.longFlights, 0, 0, 50)),
      dietTier: VALID_DIETS.has(String(e.dietTier))
        ? (e.dietTier as DietTier)
        : 'Low-Meat',
      foodWaste: VALID_WASTE.has(String(e.foodWaste))
        ? (e.foodWaste as FoodWasteHabit)
        : 'Moderate',
      clothingItems: toSafeNum(e.clothingItems, 0, 0, 200),
      plasticHabit: VALID_PLASTICS.has(String(e.plasticHabit))
        ? (e.plasticHabit as PlasticHabit)
        : 'Moderate',
      note: typeof e.note === 'string' ? e.note.slice(0, 240) : '',
      updatedAt: typeof e.updatedAt === 'string' ? e.updatedAt : new Date().toISOString(),
    };
  }
  return cleaned;
}

function escapeCsvCell(value: string | number): string {
  const s = String(value);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

const MONTHLY_LOG_HEADERS = [
  'Month',
  'Status',
  'Grid Region',
  'Household Size',
  'Vehicle Type',
  'Electricity (kWh)',
  'Renewable (%)',
  'Natural Gas / LPG (therms)',
  'Miles Driven',
  'Transit Miles',
  'Short Flights',
  'Long Flights',
  'Diet Tier',
  'Food Waste',
  'Clothing Items',
  'Plastic Habit',
  'Home Energy (kg CO2e)',
  'Mobility (kg CO2e)',
  'Diet (kg CO2e)',
  'Consumption (kg CO2e)',
  'Total (kg CO2e)',
  'Budget Variance vs 208.3 kg',
  'Note',
];

function getMonthlyLogRows(log: MonthlyLogMap): (string | number)[][] {
  return MONTHS_2027.map((m) => {
    const entry = log[m.key];
    if (!entry) {
      return [m.key, 'Unlogged', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''];
    }
    const r = calculateMonthlyEmissions(entry);
    return [
      m.key,
      'Logged',
      entry.gridRegion,
      entry.householdSize,
      entry.vehicleType,
      entry.electricityKwh,
      entry.renewablePct,
      entry.gasTherms,
      entry.milesDriven,
      entry.transitMiles,
      entry.shortFlights,
      entry.longFlights,
      entry.dietTier,
      entry.foodWaste,
      entry.clothingItems,
      entry.plasticHabit,
      r.homeEnergyKg.toFixed(1),
      r.mobilityKg.toFixed(1),
      r.dietKg.toFixed(1),
      r.consumptionKg.toFixed(1),
      r.totalKg.toFixed(1),
      r.budgetDeltaKg.toFixed(1),
      entry.note,
    ];
  });
}

function escapeTsvCell(value: string | number): string {
  return String(value).replace(/[\t\r\n]+/g, ' ').trim();
}

export function buildMonthlyLogCsv(log: MonthlyLogMap): string {
  const rows = getMonthlyLogRows(log).map((row) => row.map(escapeCsvCell).join(','));
  return [MONTHLY_LOG_HEADERS.join(','), ...rows].join('\n');
}

export function buildMonthlyLogTsv(log: MonthlyLogMap): string {
  const rows = getMonthlyLogRows(log).map((row) => row.map(escapeTsvCell).join('\t'));
  return [MONTHLY_LOG_HEADERS.join('\t'), ...rows].join('\n');
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

