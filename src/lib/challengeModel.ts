import {
  CLOTHING_KG_PER_ITEM,
  DIET_BASE_KG,
  formatDistance,
  LifestyleInputs,
  SHIFTED_TRANSIT_BIKE_KG_PER_MI,
  SimulationSummary,
  SimulatorToggles,
} from './carbonModel';

export type ChallengeDifficulty = 'Starter' | 'Ambitious' | '1.5°C Sprint';

export type ChallengeCategory = 'Home Energy' | 'Mobility' | 'Diet' | 'Consumption';

export type ChallengeFocusFilter = 'Auto' | 'All' | ChallengeCategory;

export const CHALLENGE_STORAGE_KEY = 'footprint15_challenge_v1';

export interface ChallengeTask {
  id: string;
  week: 1 | 2 | 3 | 4;
  category: ChallengeCategory;
  title: string;
  action: string;
  estSavedKg: number;
  estSavedUsd: number;
  priorityTag?: string;
}

export interface ChallengeWeek {
  week: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  tasks: ChallengeTask[];
}

export const WEEK_THEMES: Record<1 | 2 | 3 | 4, { title: string; subtitle: string }> = {
  1: {
    title: 'Week 1: Audit & Quick Wins',
    subtitle: 'Spot your biggest emission levers and bank immediate reductions.',
  },
  2: {
    title: 'Week 2: Mobility & Transit',
    subtitle: 'Replace solo car trips, optimize commutes, and plan lower-carbon travel.',
  },
  3: {
    title: 'Week 3: Low-Carbon Kitchen',
    subtitle: 'Shift toward plant-rich meals and cut avoidable household food waste.',
  },
  4: {
    title: 'Week 4: Energy & Consumption Lock-In',
    subtitle: 'Lock in durable utility, clothing, and packaging habits for 2027.',
  },
};

export interface ChallengePersistedState {
  checkedIds: string[];
  difficulty: ChallengeDifficulty;
  focus: ChallengeFocusFilter;
}

export function loadChallengeState(): ChallengePersistedState {
  try {
    const raw = window.localStorage.getItem(CHALLENGE_STORAGE_KEY);
    if (!raw) {
      return { checkedIds: [], difficulty: 'Ambitious', focus: 'Auto' };
    }
    const parsed = JSON.parse(raw);
    return {
      checkedIds: Array.isArray(parsed.checkedIds)
        ? parsed.checkedIds.filter((x: unknown): x is string => typeof x === 'string')
        : [],
      difficulty:
        parsed.difficulty === 'Starter' ||
        parsed.difficulty === 'Ambitious' ||
        parsed.difficulty === '1.5°C Sprint'
          ? parsed.difficulty
          : 'Ambitious',
      focus:
        parsed.focus === 'Auto' ||
        parsed.focus === 'All' ||
        parsed.focus === 'Home Energy' ||
        parsed.focus === 'Mobility' ||
        parsed.focus === 'Diet' ||
        parsed.focus === 'Consumption'
          ? parsed.focus
          : 'Auto',
    };
  } catch {
    return { checkedIds: [], difficulty: 'Ambitious', focus: 'Auto' };
  }
}

export function saveChallengeState(state: ChallengePersistedState): void {
  try {
    window.localStorage.setItem(CHALLENGE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors silently
  }
}

export function getTopCategories(summary: SimulationSummary): ChallengeCategory[] {
  const entries: { category: ChallengeCategory; kg: number }[] = [
    { category: 'Home Energy', kg: summary.baselineKg.homeEnergy },
    { category: 'Mobility', kg: summary.baselineKg.mobility },
    { category: 'Diet', kg: summary.baselineKg.diet },
    { category: 'Consumption', kg: summary.baselineKg.consumption },
  ];
  return entries.sort((a, b) => b.kg - a.kg).map((e) => e.category);
}

export function generateChallengePlan(
  inputs: LifestyleInputs,
  toggles: SimulatorToggles,
  summary: SimulationSummary,
  difficulty: ChallengeDifficulty,
  focus: ChallengeFocusFilter
): {
  weeks: ChallengeWeek[];
  topCategories: ChallengeCategory[];
  activeFocusCategories: ChallengeCategory[];
  totalEstKg: number;
  totalEstUsd: number;
} {
  const topRanked = getTopCategories(summary);
  const topCategories = topRanked.slice(0, 3);

  const activeLeverCategories = new Set<ChallengeCategory>(
    summary.levers.filter((l) => l.active).map((l) => l.category)
  );

  let activeFocusCategories: ChallengeCategory[];
  if (focus === 'Auto') {
    const merged = new Set<ChallengeCategory>([...topCategories.slice(0, 2), ...activeLeverCategories]);
    if (merged.size < 2) merged.add(topRanked[1]);
    activeFocusCategories = Array.from(merged);
  } else if (focus === 'All') {
    activeFocusCategories = ['Home Energy', 'Mobility', 'Diet', 'Consumption'];
  } else {
    activeFocusCategories = [focus];
  }

  const hh = Math.max(1, Math.floor(inputs.householdSize || 1));
  const monthlyKwhPerPerson = inputs.monthlyKwh / hh;
  const gridFactor = Math.max(0.05, summary.effectiveGridFactor || 0.27);

  const diffMult = difficulty === 'Starter' ? 0.65 : difficulty === 'Ambitious' ? 1.0 : 1.35;

  const shiftWeeklyMi = Math.max(10, inputs.weeklyDriveMiles * 0.25 * diffMult);
  const shiftMonthlyKg = Math.round(
    Math.max(
      12,
      shiftWeeklyMi * 4.33 * Math.max(0.05, summary.baseVehicleFactor - SHIFTED_TRANSIT_BIKE_KG_PER_MI)
    )
  );
  const shiftMonthlyUsd = Math.round(Math.max(10, shiftWeeklyMi * 4.33 * 0.15));

  const veganGapMonthlyKg = Math.max(
    18,
    Math.round(((DIET_BASE_KG[inputs.dietTier] - 1050) / 12) * 0.55 * diffMult)
  );
  const wasteMonthlyKg = Math.max(
    10,
    Math.round(((DIET_BASE_KG[inputs.dietTier] / 12) * (inputs.foodWaste === 'High' ? 0.2 : 0.08)) * diffMult)
  );

  const energyQuickWinKg = Math.max(
    10,
    Math.round(monthlyKwhPerPerson * 0.12 * diffMult * gridFactor)
  );
  const clothingKg = Math.max(
    15,
    Math.round(Math.max(1, inputs.clothingItemsQtr * 0.35 * diffMult) * CLOTHING_KG_PER_ITEM)
  );

  const catalog: ChallengeTask[] = [
    // Week 1: Audit & Quick Wins
    {
      id: 'w1-utility-audit',
      week: 1,
      category: 'Home Energy',
      title: 'Check your utility green-power / rooftop solar option',
      action:
        toggles.solar100 || inputs.renewablePct < 100
          ? `Review ${inputs.gridRegion} utility clean-energy tariffs and log this month's baseline kWh.`
          : 'Confirm your 100% renewable electricity certificate and share the setup tip with a friend.',
      estSavedKg: Math.round(energyQuickWinKg * 1.1),
      estSavedUsd: Math.round(12 * diffMult),
      priorityTag: toggles.solar100 ? 'Matches Solar lever' : undefined,
    },
    {
      id: 'w1-standby-power',
      week: 1,
      category: 'Home Energy',
      title: 'Trim standby loads & shift peak thermostat 2°',
      action:
        inputs.heatingSource === 'No Heating / AC Only'
          ? 'Raise AC setpoint by 2°C and use fans plus curtains during peak afternoon sun.'
          : 'Plug media desks into smart strips and lower heating/cooling setpoints by 2°F when away.',
      estSavedKg: energyQuickWinKg,
      estSavedUsd: Math.round(15 * diffMult),
    },
    {
      id: 'w1-no-buy-list',
      week: 1,
      category: 'Consumption',
      title: 'Start a 30-day "pause before buying" wish list',
      action:
        'Delay non-essential online apparel and gadget purchases for 30 days; repair one item you own.',
      estSavedKg: Math.round(clothingKg * 0.8),
      estSavedUsd: Math.round(35 * diffMult),
      priorityTag: toggles.halveClothing ? 'Matches Clothing lever' : undefined,
    },

    // Week 2: Mobility & Transit
    {
      id: 'w2-commute-shift',
      week: 2,
      category: 'Mobility',
      title:
        difficulty === 'Starter'
          ? 'Replace 1 round-trip drive per week with transit, bike, or walking'
          : difficulty === 'Ambitious'
          ? 'Shift 25% of weekly driving to transit, bike, or carpool'
          : 'Go car-lite: shift 40%+ of errands and commutes off solo driving',
      action:
        inputs.vehicleType === 'No Car'
          ? 'Combine errands on foot or rail and keep short local rides off ride-hail apps.'
          : `Target ~${formatDistance(shiftWeeklyMi, inputs.unitSystem)}/week shifted using transit, cycling, or bundled errands.`,
      estSavedKg: inputs.vehicleType === 'No Car' ? 14 : shiftMonthlyKg,
      estSavedUsd: inputs.vehicleType === 'No Car' ? 18 : shiftMonthlyUsd,
      priorityTag: toggles.transitShift ? 'Matches Transit Shift lever' : undefined,
    },
    {
      id: 'w2-trip-chain',
      week: 2,
      category: 'Mobility',
      title: 'Bundle errands & try one remote / rail alternative',
      action:
        toggles.cutShortFlight || toggles.cutLongFlight
          ? 'Swap one upcoming business or weekend trip planning item to rail or video call.'
          : 'Combine 3 separate errands into a single optimized route and check tire pressure.',
      estSavedKg:
        toggles.cutShortFlight || toggles.cutLongFlight
          ? Math.round(toggles.cutLongFlight ? 133 : 29)
          : Math.round(14 * diffMult),
      estSavedUsd:
        toggles.cutShortFlight || toggles.cutLongFlight
          ? Math.round(toggles.cutLongFlight ? 75 : 25)
          : Math.round(15 * diffMult),
      priorityTag:
        toggles.cutLongFlight
          ? 'Matches Long Flight lever'
          : toggles.cutShortFlight
          ? 'Matches Short Flight lever'
          : undefined,
    },
    {
      id: 'w2-ev-test',
      week: 2,
      category: 'Mobility',
      title:
        inputs.vehicleType === 'EV'
          ? 'Time EV charging to off-peak / solar hours'
          : 'Run a total-cost-of-ownership check on EV or e-bike options',
      action:
        inputs.vehicleType === 'EV'
          ? 'Schedule home charging during the cleanest grid hours to reduce marginal emissions.'
          : 'Compare local rebates, charging availability, and fuel savings for your typical week.',
      estSavedKg: Math.round((inputs.vehicleType === 'EV' ? 16 : 10) * diffMult),
      estSavedUsd: Math.round(14 * diffMult),
      priorityTag: toggles.switchEv ? 'Matches EV lever' : undefined,
    },

    // Week 3: Low-Carbon Kitchen
    {
      id: 'w3-plant-meals',
      week: 3,
      category: 'Diet',
      title:
        difficulty === 'Starter'
          ? 'Cook 4 plant-based dinners this week'
          : difficulty === 'Ambitious'
          ? 'Go plant-based on all weekdays (5+ days)'
          : 'Try a full 7-day fully vegan kitchen sprint',
      action:
        inputs.dietTier === 'Fully Vegan'
          ? 'Swap imported air-freighted produce for seasonal local staples and share one recipe.'
          : 'Replace beef/lamb/dairy staples with lentils, tofu, chickpeas, or oat milk.',
      estSavedKg: veganGapMonthlyKg,
      estSavedUsd: Math.round((inputs.dietTier === 'High-Meat' ? 40 : 22) * diffMult),
      priorityTag: toggles.veganDiet ? 'Matches Vegan Diet lever' : undefined,
    },
    {
      id: 'w3-zero-waste',
      week: 3,
      category: 'Diet',
      title: 'Run a "fridge-first" meal plan to cut food waste',
      action:
        'Inventory leftovers twice this week, freeze aging produce, and compost vegetable scraps.',
      estSavedKg: wasteMonthlyKg,
      estSavedUsd: Math.round(28 * diffMult),
      priorityTag: toggles.zeroWaste ? 'Matches Zero Waste lever' : undefined,
    },
    {
      id: 'w3-cold-water-cook',
      week: 3,
      category: 'Diet',
      title: 'Batch-cook with lids on & plan plastic-free grocery runs',
      action:
        'Batch-cook grains/beans once to cut stove/LPG energy, and bring cloth bags & jars to market.',
      estSavedKg: Math.round(9 * diffMult),
      estSavedUsd: Math.round(16 * diffMult),
    },

    // Week 4: Energy & Consumption Lock-In
    {
      id: 'w4-cold-laundry',
      week: 4,
      category: 'Home Energy',
      title: 'Switch laundry to cold water & air-dry loads',
      action:
        'Wash 100% of loads on cold and hang-dry shirts/towels to cut appliance electricity use.',
      estSavedKg: Math.round(12 * diffMult * Math.max(0.5, gridFactor / 0.35)),
      estSavedUsd: Math.round(12 * diffMult),
    },
    {
      id: 'w4-plastic-swap',
      week: 4,
      category: 'Consumption',
      title: 'Eliminate 3 single-use plastic habits permanently',
      action:
        'Replace bottled water, disposable coffee cups, and takeaway cutlery with reusables you carry.',
      estSavedKg: Math.max(6, Math.round(12 * diffMult)),
      estSavedUsd: Math.round(14 * diffMult),
      priorityTag: toggles.noPlastics ? 'Matches No Plastics lever' : undefined,
    },
    {
      id: 'w4-lock-in',
      week: 4,
      category: 'Consumption',
      title: 'Log your month in the 2027 Tracker & commit to 1 durable upgrade',
      action:
        'Enter actual monthly bills in Tab 2 and pick one structural shift (heat pump quote, green tariff, or thrift-first rule).',
      estSavedKg: Math.round(clothingKg * 0.65),
      estSavedUsd: Math.round(30 * diffMult),
      priorityTag: toggles.heatPump ? 'Matches Heat Pump lever' : undefined,
    },
  ];

  // Select 2–3 tasks per week based on focus filter and difficulty
  const maxPerWeek = difficulty === 'Starter' ? 2 : 3;

  const weeks: ChallengeWeek[] = ([1, 2, 3, 4] as const).map((weekNum) => {
    const candidates = catalog.filter((t) => t.week === weekNum);
    const filtered =
      focus === 'All' || focus === 'Auto'
        ? candidates
        : candidates.filter((t) => t.category === focus);

    // If a single-category focus leaves a week empty, keep the highest-impact general task from that week so checklist stays balanced
    const pool = filtered.length > 0 ? filtered : candidates.slice(0, 1);

    const sorted = [...pool].sort((a, b) => {
      const aMatch = (a.priorityTag ? 2 : 0) + (activeFocusCategories.includes(a.category) ? 1 : 0);
      const bMatch = (b.priorityTag ? 2 : 0) + (activeFocusCategories.includes(b.category) ? 1 : 0);
      if (bMatch !== aMatch) return bMatch - aMatch;
      return b.estSavedKg - a.estSavedKg;
    });

    return {
      week: weekNum,
      title: WEEK_THEMES[weekNum].title,
      subtitle: WEEK_THEMES[weekNum].subtitle,
      tasks: sorted.slice(0, maxPerWeek),
    };
  });

  const allTasks = weeks.flatMap((w) => w.tasks);
  const totalEstKg = allTasks.reduce((s, t) => s + t.estSavedKg, 0);
  const totalEstUsd = allTasks.reduce((s, t) => s + t.estSavedUsd, 0);

  return {
    weeks,
    topCategories,
    activeFocusCategories,
    totalEstKg,
    totalEstUsd,
  };
}
