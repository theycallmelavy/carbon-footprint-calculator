export type GridRegion = 'WA / NWPP' | 'US Average' | 'Clean / Hydro' | 'Coal-Heavy';

export type HeatingSource =
  | 'Natural Gas'
  | 'Electric Resistance'
  | 'Electric Heat Pump'
  | 'Oil/Propane';

export type VehicleType = 'Gas Car' | 'Hybrid' | 'Plug-in Hybrid' | 'EV' | 'No Car';

export type DietTier =
  | 'Fully Vegan'
  | 'Mostly Vegan (occasional dairy)'
  | 'Vegetarian'
  | 'Pescatarian'
  | 'Low-Meat'
  | 'High-Meat';

export type FoodWasteHabit = 'Almost Zero' | 'Moderate' | 'High';

export type PlasticHabit = 'Minimal' | 'Moderate' | 'Frequent';

export interface LifestyleInputs {
  zipCode: string;
  gridRegion: GridRegion;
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
  dietTier: DietTier;
  foodWaste: FoodWasteHabit;
  clothingItemsQtr: number;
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

export const GRID_FACTORS: Record<GridRegion, number> = {
  'WA / NWPP': 0.27,
  'US Average': 0.386,
  'Clean / Hydro': 0.1,
  'Coal-Heavy': 0.65,
};

export const NATURAL_GAS_KG_PER_THERM = 5.3;
export const HEAT_PUMP_KWH_PER_THERM = 9.8; // COP ~3.0
export const PUBLIC_TRANSIT_KG_PER_MI = 0.09;
export const SHIFTED_TRANSIT_BIKE_KG_PER_MI = 0.045;
export const SHORT_FLIGHT_KG = 350;
export const LONG_FLIGHT_KG = 1600;
export const CLOTHING_KG_PER_ITEM = 25;
export const EV_KWH_PER_MI = 0.3;

export const VEHICLE_BASE_FACTORS: Record<Exclude<VehicleType, 'EV'>, number> = {
  'Gas Car': 0.404,
  Hybrid: 0.2,
  'Plug-in Hybrid': 0.14,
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

export const SAMPLE_PERSONAS: Record<
  'wa-baseline' | 'us-commuter',
  {
    id: 'wa-baseline' | 'us-commuter';
    name: string;
    subtitle: string;
    inputs: LifestyleInputs;
  }
> = {
  'wa-baseline': {
    id: 'wa-baseline',
    name: 'WA Low-Carbon Baseline',
    subtitle: 'Heat pump, EV, mostly vegan, NW hydro grid',
    inputs: {
      zipCode: '98006',
      gridRegion: 'WA / NWPP',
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
      dietTier: 'Mostly Vegan (occasional dairy)',
      foodWaste: 'Almost Zero',
      clothingItemsQtr: 2,
      plasticHabit: 'Minimal',
    },
  },
  'us-commuter': {
    id: 'us-commuter',
    name: 'US Suburban Commuter',
    subtitle: 'Gas furnace, gas car, high-meat, average grid',
    inputs: {
      zipCode: '43017',
      gridRegion: 'US Average',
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
      dietTier: 'High-Meat',
      foodWaste: 'Moderate',
      clothingItemsQtr: 8,
      plasticHabit: 'Frequent',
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

export interface LeverResult {
  key: keyof SimulatorToggles;
  category: 'Home Energy' | 'Mobility' | 'Diet' | 'Consumption';
  title: string;
  description: string;
  active: boolean;
  applicable: boolean;
  savedKg: number;
  savedUsd: number;
  note?: string;
}

export type ClimateStatus = 'on-track' | 'transition' | 'high-impact';

export interface SimulationSummary {
  baselineKg: CategoryBreakdownKg;
  simulatedKg: CategoryBreakdownKg;
  baselineTons: number;
  simulatedTons: number;
  reductionKg: number;
  reductionTons: number;
  reductionPct: number;
  gapToTargetTons: number; // simulatedTons - 2.5 (negative means below target)
  status: ClimateStatus;
  statusLabel: string;
  personalHalfMilestoneTons: number;
  overshootDateLabel: string;
  overshootDays: number | null;
  totalSavingsUsd: number;
  effectiveGridFactor: number;
  baseVehicleFactor: number;
  activeVehicleFactor: number;
  levers: LeverResult[];
}

function safeNonNegative(n: number): number {
  return Number.isFinite(n) ? Math.max(0, n) : 0;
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

  const gridFactor = GRID_FACTORS[inputs.gridRegion];
  const baseGridEffective = gridFactor * (1 - renewableFrac);

  const baseVehicleFactor =
    inputs.vehicleType === 'EV'
      ? EV_KWH_PER_MI * baseGridEffective
      : VEHICLE_BASE_FACTORS[inputs.vehicleType];

  const baseDietKg = DIET_BASE_KG[inputs.dietTier];
  const baseWasteMult = FOOD_WASTE_MULTIPLIER[inputs.foodWaste];
  const basePlasticKg = PLASTIC_KG[inputs.plasticHabit];

  // Baseline annual kg CO2e
  const baseElectricityKg = (monthlyKwh * 12 * baseGridEffective) / householdSize;
  const baseGasKg = (monthlyGasTherms * 12 * NATURAL_GAS_KG_PER_THERM) / householdSize;
  const baseHomeEnergyKg = baseElectricityKg + baseGasKg;

  const baseDrivingKg = weeklyDriveMiles * 52 * baseVehicleFactor;
  const baseTransitKg = weeklyTransitMiles * 52 * PUBLIC_TRANSIT_KG_PER_MI;
  const baseFlightsKg = shortFlights * SHORT_FLIGHT_KG + longFlights * LONG_FLIGHT_KG;
  const baseMobilityKg = baseDrivingKg + baseTransitKg + baseFlightsKg;

  const baseDietTotalKg = baseDietKg * baseWasteMult;
  const baseClothingKg = clothingItemsQtr * 4 * CLOTHING_KG_PER_ITEM;
  const baseConsumptionKg = baseClothingKg + basePlasticKg;

  const baselineKg: CategoryBreakdownKg = {
    homeEnergy: baseHomeEnergyKg,
    mobility: baseMobilityKg,
    diet: baseDietTotalKg,
    consumption: baseConsumptionKg,
    total: baseHomeEnergyKg + baseMobilityKg + baseDietTotalKg + baseConsumptionKg,
  };

  // Cross-lever effective grid factor (100% solar zeros grid emissions for home, heat pump, and EV)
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
  const evApplicable = inputs.vehicleType !== 'EV' && inputs.vehicleType !== 'No Car' && weeklyDriveMiles > 0;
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
  const simFlightsKg = simShortFlights * SHORT_FLIGHT_KG + simLongFlights * LONG_FLIGHT_KG;
  const simMobilityKg = simDrivingKg + simShiftedTransitKg + baseTransitKg + simFlightsKg;

  // Diet simulated
  const activeDietBaseKg = toggles.veganDiet ? 1050 : baseDietKg;
  const activeWasteMult = toggles.zeroWaste ? Math.min(baseWasteMult, 0.95) : baseWasteMult;
  const simDietTotalKg = activeDietBaseKg * activeWasteMult;

  // Consumption simulated
  const simClothingItemsQtr = toggles.halveClothing ? clothingItemsQtr * 0.5 : clothingItemsQtr;
  const simClothingKg = simClothingItemsQtr * 4 * CLOTHING_KG_PER_ITEM;
  const simPlasticKg = toggles.noPlastics ? Math.min(basePlasticKg, 50) : basePlasticKg;
  const simConsumptionKg = simClothingKg + simPlasticKg;

  const simulatedKg: CategoryBreakdownKg = {
    homeEnergy: simHomeEnergyKg,
    mobility: simMobilityKg,
    diet: simDietTotalKg,
    consumption: simConsumptionKg,
    total: simHomeEnergyKg + simMobilityKg + simDietTotalKg + simConsumptionKg,
  };

  // Lever-by-lever transparent impact calculations (zero double-counting guards)
  const potentialHpElecKg =
    (monthlyGasTherms * 12 * HEAT_PUMP_KWH_PER_THERM * effectiveGridFactor) / householdSize;
  const heatPumpSavedKg =
    monthlyGasTherms > 0 ? Math.max(0, baseGasKg - potentialHpElecKg) : 0;
  const heatPumpSavedUsd =
    monthlyGasTherms > 0 ? (0.45 * monthlyGasTherms * 12) / householdSize : 0;

  let heatPumpNote: string | undefined;
  if (monthlyGasTherms === 0) {
    heatPumpNote = 'Already 0 gas therms/mo';
  } else if (inputs.gridRegion === 'Coal-Heavy' && !toggles.solar100 && heatPumpSavedKg === 0) {
    heatPumpNote = 'On a coal-heavy grid, pair with 100% Solar for net carbon savings.';
  } else if (toggles.solar100) {
    heatPumpNote = 'Powered by 100% solar/renewable electricity (0 grid CO2e).';
  }

  // Solar saves home electricity + EV charging (if already an EV)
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

  // EV lever compares current vehicle against EV powered by effectiveGridFactor
  const evTargetFactor = EV_KWH_PER_MI * effectiveGridFactor;
  const evMileageForCalc = remainingWeeklyMiles;
  const evSavedKg = evApplicable
    ? Math.max(0, evMileageForCalc * 52 * (baseVehicleFactor - evTargetFactor))
    : 0;
  const evFuelRate = inputs.vehicleType === 'Gas Car' ? 0.1 : 0.05;
  const evSavedUsd = evApplicable ? evMileageForCalc * 52 * evFuelRate : 0;

  let evNote: string | undefined;
  if (inputs.vehicleType === 'EV') {
    evNote = 'Already driving an EV';
  } else if (inputs.vehicleType === 'No Car') {
    evNote = 'Already car-free';
  } else if (weeklyDriveMiles === 0) {
    evNote = '0 weekly driving miles entered';
  } else if (toggles.solar100) {
    evNote = 'Charging powered by 100% Solar (0.00 kg/mi).';
  } else {
    evNote = `EV factor on ${inputs.gridRegion}: ${evTargetFactor.toFixed(3)} kg/mi.`;
  }

  // Transit shift uses activeVehicleFactor if EV toggle is ON (and base otherwise)
  const potentialShiftedMiles = weeklyDriveMiles * 0.25;
  const transitShiftSavedKg =
    weeklyDriveMiles > 0
      ? Math.max(0, potentialShiftedMiles * 52 * (activeVehicleFactor - SHIFTED_TRANSIT_BIKE_KG_PER_MI))
      : 0;
  const transitShiftSavedUsd = weeklyDriveMiles > 0 ? potentialShiftedMiles * 52 * 0.15 : 0;

  let transitNote: string | undefined;
  if (weeklyDriveMiles === 0) {
    transitNote = '0 weekly driving miles to shift';
  } else if (activeVehicleFactor <= SHIFTED_TRANSIT_BIKE_KG_PER_MI) {
    transitNote = 'Your active vehicle factor is already cleaner than the 0.045 kg/mi transit/bike blend.';
  } else {
    transitNote = `Shifts ${Math.round(potentialShiftedMiles * 52).toLocaleString()} mi/yr to transit & biking.`;
  }

  // Flights
  const shortFlightSavedKg = Math.min(1, shortFlights) * SHORT_FLIGHT_KG;
  const shortFlightSavedUsd = shortFlights >= 1 ? 300 : 0;
  const longFlightSavedKg = Math.min(1, longFlights) * LONG_FLIGHT_KG;
  const longFlightSavedUsd = longFlights >= 1 ? 900 : 0;

  // Diet
  const veganSavedKg = Math.max(0, (baseDietKg - 1050) * baseWasteMult);
  const veganSavingsMap: Record<DietTier, number> = {
    'High-Meat': 400,
    'Low-Meat': 250,
    Pescatarian: 150,
    Vegetarian: 150,
    'Mostly Vegan (occasional dairy)': 50,
    'Fully Vegan': 0,
  };
  const veganSavedUsd = veganSavingsMap[inputs.dietTier];

  const wasteSavedKg = activeDietBaseKg * Math.max(0, baseWasteMult - 0.95);
  const wasteSavingsMap: Record<FoodWasteHabit, number> = {
    High: 400,
    Moderate: 200,
    'Almost Zero': 0,
  };
  const wasteSavedUsd = wasteSavingsMap[inputs.foodWaste];

  // Consumption
  const clothingSavedKg = Math.max(0, clothingItemsQtr * 0.5 * 4 * CLOTHING_KG_PER_ITEM);
  const clothingSavedUsd = Math.max(0, clothingItemsQtr * 0.5 * 4 * 40);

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
      title: 'Switch Gas Furnace to Electric Heat Pump',
      description: 'Replaces natural gas heating with efficient electric heat pump (9.8 kWh/therm, COP ~3.0).',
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
      description: 'Eliminates remaining grid emissions for home power, EV charging, and electric heat pump.',
      active: toggles.solar100,
      applicable: renewableFrac < 1,
      savedKg: solarSavedKg,
      savedUsd: solarSavedUsd,
      note: solarNote,
    },
    {
      key: 'switchEv',
      category: 'Mobility',
      title: 'Switch Personal Car to EV',
      description: 'Replaces combustion or hybrid driving with an EV charged on your active grid mix.',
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
      description: 'Replaces a quarter of weekly driving miles with a blended transit & cycling factor (0.045 kg/mi).',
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
      description: 'Avoids one round-trip flight under 3 hours (350 kg CO2e incl. radiative forcing).',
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
      description: 'Avoids one round-trip flight 3+ hours (1,600 kg CO2e incl. radiative forcing).',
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
      active: toggles.veganDiet,
      applicable: inputs.dietTier !== 'Fully Vegan',
      savedKg: veganSavedKg,
      savedUsd: veganSavedUsd,
      note: inputs.dietTier === 'Fully Vegan' ? 'Already following a fully vegan diet' : undefined,
    },
    {
      key: 'zeroWaste',
      category: 'Diet',
      title: 'Cut Food Waste to Almost Zero',
      description: 'Reduces household food waste multiplier down to 0.95x on your active diet.',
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
      description: 'Buys half as many new clothing and footwear items each quarter (25 kg & $40 per item).',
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
      description: 'Brings single-use plastic & packaging footprint down to the Minimal baseline (50 kg/yr).',
      active: toggles.noPlastics,
      applicable: inputs.plasticHabit !== 'Minimal',
      savedKg: plasticSavedKg,
      savedUsd: plasticSavedUsd,
      note: inputs.plasticHabit === 'Minimal' ? 'Already at minimal single-use plastics' : undefined,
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
    effectiveGridFactor,
    baseVehicleFactor,
    activeVehicleFactor,
    levers,
  };
}
