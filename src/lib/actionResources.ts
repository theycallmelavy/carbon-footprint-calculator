import { GridRegion } from './carbonModel';

export interface ActionResource {
  title: string;
  description: string;
  url: string;
  regionTag: string;
}

export interface ResourceGroup {
  id: 'energy' | 'recipes' | 'thrift-repair';
  title: string;
  subtitle: string;
  items: ActionResource[];
}

function getEnergyResources(gridRegion: GridRegion, country: string): ActionResource[] {
  const lower = `${country} ${gridRegion}`.toLowerCase();

  if (lower.includes('india') || lower.includes('mumbai')) {
    return [
      {
        title: 'PM Surya Ghar: Rooftop Solar Portal',
        description: 'Official Indian government portal for residential rooftop solar subsidies and vendor empanelment.',
        url: 'https://pmsuryaghar.gov.in/',
        regionTag: 'India',
      },
      {
        title: 'Bureau of Energy Efficiency (BEE)',
        description: 'Check Star Ratings before buying ACs, refrigerators, and ceiling fans to cut apartment kWh.',
        url: 'https://beeindia.gov.in/',
        regionTag: 'India',
      },
      {
        title: 'MSEDCL (Mahavitaran) Portal',
        description: 'Maharashtra electricity utility portal for rooftop net-metering, bills, and green-power details.',
        url: 'https://mahadiscom.in/',
        regionTag: 'Maharashtra / Navi Mumbai',
      },
    ];
  }

  if (lower.includes('uk') || lower.includes('united kingdom') || lower.includes('london')) {
    return [
      {
        title: 'GOV.UK Home Energy Efficiency',
        description: 'Official UK grants for heat pumps, loft/wall insulation, and Boiler Upgrade Scheme eligibility.',
        url: 'https://www.gov.uk/improve-energy-efficiency',
        regionTag: 'United Kingdom',
      },
      {
        title: 'Energy Saving Trust',
        description: 'Independent UK guidance on cutting electricity, gas heating, and EV home charging costs.',
        url: 'https://energysavingtrust.org.uk/',
        regionTag: 'United Kingdom',
      },
      {
        title: 'Carbon Intensity API (National Grid)',
        description: 'Live 48-hour forecast showing the cleanest hours in Great Britain to run laundry or charge an EV.',
        url: 'https://carbonintensity.org.uk/',
        regionTag: 'Great Britain',
      },
    ];
  }

  if (lower.includes('canada')) {
    return [
      {
        title: 'Natural Resources Canada — Energy Efficiency',
        description: 'Federal rebates, heat pump programs, and ENERGY STAR Canada appliance guides.',
        url: 'https://natural-resources.canada.ca/energy-efficiency',
        regionTag: 'Canada',
      },
      {
        title: 'ENERGY STAR Canada',
        description: 'Compare high-efficiency heat pumps, induction ranges, and home appliances.',
        url: 'https://www.energystar.gov/rebate-finder',
        regionTag: 'North America',
      },
    ];
  }

  if (lower.includes('australia') || lower.includes('new zealand')) {
    return [
      {
        title: 'Energy.gov.au Rebates & Solar',
        description: 'Australian federal and state rebates for rooftop solar, batteries, and home electrification.',
        url: 'https://www.energy.gov.au/',
        regionTag: 'Australia',
      },
      {
        title: 'Clean Energy Regulator',
        description: 'Official guide to Small-scale Renewable Energy Scheme incentives for solar and heat pumps.',
        url: 'https://cer.gov.au/',
        regionTag: 'Australia',
      },
    ];
  }

  if (
    lower.includes('eu ') ||
    lower.includes('germany') ||
    lower.includes('france') ||
    lower.includes('nordic')
  ) {
    return [
      {
        title: 'European Commission — Clean Energy',
        description: 'EU-wide energy efficiency guidance, appliance labels, and national renovation support links.',
        url: 'https://energy.ec.europa.eu/',
        regionTag: 'European Union',
      },
      {
        title: 'Electricity Maps',
        description: 'Live hourly carbon intensity map across Europe to check when your grid is cleanest.',
        url: 'https://app.electricitymaps.com/',
        regionTag: 'Europe & Global',
      },
    ];
  }

  // Default: US (with extra WA note when NWPP)
  return [
    {
      title: 'ENERGY STAR Rebate Finder',
      description: 'Search local utility rebates by ZIP code for heat pumps, smart thermostats, and appliances.',
      url: 'https://www.energystar.gov/rebate-finder',
      regionTag: lower.includes('wa') ? 'WA & US' : 'United States',
    },
    {
      title: 'Rewiring America Savings Calculator',
      description: 'Estimate federal, state, and local incentives for rooftop solar, heat pumps, EVs, and induction.',
      url: 'https://homes.rewiringamerica.org/calculator',
      regionTag: 'United States',
    },
    {
      title: 'EPA Power Profiler',
      description: 'Look up your exact US subregion electricity fuel mix and annual kg CO2e/kWh factor by ZIP code.',
      url: 'https://www.epa.gov/egrid/power-profiler',
      regionTag: 'United States',
    },
  ];
}

function getThriftResources(gridRegion: GridRegion, country: string): ActionResource[] {
  const lower = `${country} ${gridRegion}`.toLowerCase();
  const regional: ActionResource[] = [];

  if (lower.includes('india') || lower.includes('mumbai')) {
    regional.push({
      title: 'OLX India — Secondhand Goods',
      description: 'Local peer-to-peer marketplace for used furniture, electronics, bicycles, and appliances.',
      url: 'https://www.olx.in/',
      regionTag: 'India',
    });
  } else if (
    lower.includes('uk') ||
    lower.includes('eu ') ||
    lower.includes('germany') ||
    lower.includes('france') ||
    lower.includes('nordic')
  ) {
    regional.push({
      title: 'Vinted — Secondhand Clothing',
      description: 'Large peer-to-peer marketplace for pre-owned clothing, footwear, and everyday essentials.',
      url: 'https://www.vinted.com/',
      regionTag: 'UK / Europe / US',
    });
  } else {
    regional.push({
      title: 'ThredUp — Secondhand Fashion',
      description: 'Online thrift marketplace for quality pre-owned clothing at a fraction of new embodied CO2e.',
      url: 'https://www.thredup.com/',
      regionTag: 'North America',
    });
  }

  return [
    ...regional,
    {
      title: 'Repair Café Finder',
      description: 'Find free community events where volunteers help mend clothes, bikes, and small appliances.',
      url: 'https://www.repaircafe.org/en/',
      regionTag: 'Global',
    },
    {
      title: 'iFixit Repair Guides',
      description: 'Free step-by-step guides to replace phone batteries, laptop screens, and appliance parts.',
      url: 'https://www.ifixit.com/',
      regionTag: 'Global',
    },
    {
      title: 'Buy Nothing Project',
      description: 'Hyper-local neighborhood gifting communities to borrow, share, and pass along goods for free.',
      url: 'https://buynothingproject.org/',
      regionTag: 'Global',
    },
  ];
}

export function getActionResourceGroups(gridRegion: GridRegion, country: string): ResourceGroup[] {
  return [
    {
      id: 'energy',
      title: 'Local Energy Rebates & Clean Power',
      subtitle: `Tailored to ${country || gridRegion} — incentives to lower bills and electrify.`,
      items: getEnergyResources(gridRegion, country),
    },
    {
      id: 'recipes',
      title: '30-Minute Plant-Based Recipes',
      subtitle: 'Fast, budget-friendly weeknight meals that replace high-impact meat and dairy.',
      items: [
        {
          title: 'Minimalist Baker — Quick Vegan',
          description: 'Plant-based recipes made with 10 ingredients or fewer, 1 bowl, or 30 minutes or less.',
          url: 'https://minimalistbaker.com/recipes/vegan/',
          regionTag: 'Global · ≤ 30 min',
        },
        {
          title: 'Budget Bytes — Plant-Forward',
          description: 'Step-by-step affordable vegetarian and bean/lentil meals designed for busy weeknights.',
          url: 'https://www.budgetbytes.com/category/recipes/vegetarian/',
          regionTag: 'Global · Budget',
        },
        {
          title: 'Veganuary Easy Recipes',
          description: 'Everyday quick stir-fries, curries, tacos, and bowls organized by cooking time.',
          url: 'https://www.veganuary.com/recipes/',
          regionTag: 'Global · Everyday',
        },
      ],
    },
    {
      id: 'thrift-repair',
      title: 'Thrift, Secondhand & Repair',
      subtitle: 'Keep garments and electronics in use longer instead of buying new.',
      items: getThriftResources(gridRegion, country),
    },
  ];
}
