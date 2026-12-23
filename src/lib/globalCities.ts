import { CurrencyCode, GridRegion, UnitSystem } from './carbonModel';

export interface GlobalCity {
  id: string;
  city: string;
  country: string;
  regionLabel: string;
  samplePostal: string;
  gridRegion: GridRegion;
  unitSystem: UnitSystem;
  currency: CurrencyCode;
}

export const GLOBAL_CITIES: GlobalCity[] = [
  // North America
  { id: 'nyc-us', city: 'New York City', country: 'United States', regionLabel: 'North America', samplePostal: '10001', gridRegion: 'US / NY-NE (Clean)', unitSystem: 'mi', currency: 'USD' },
  { id: 'la-us', city: 'Los Angeles', country: 'United States', regionLabel: 'North America', samplePostal: '90012', gridRegion: 'US / California', unitSystem: 'mi', currency: 'USD' },
  { id: 'sf-us', city: 'San Francisco', country: 'United States', regionLabel: 'North America', samplePostal: '94102', gridRegion: 'US / California', unitSystem: 'mi', currency: 'USD' },
  { id: 'sea-us', city: 'Seattle / Bellevue', country: 'United States', regionLabel: 'North America', samplePostal: '98006', gridRegion: 'WA / NWPP', unitSystem: 'mi', currency: 'USD' },
  { id: 'pdx-us', city: 'Portland', country: 'United States', regionLabel: 'North America', samplePostal: '97204', gridRegion: 'WA / NWPP', unitSystem: 'mi', currency: 'USD' },
  { id: 'chi-us', city: 'Chicago', country: 'United States', regionLabel: 'North America', samplePostal: '60601', gridRegion: 'US Average', unitSystem: 'mi', currency: 'USD' },
  { id: 'bos-us', city: 'Boston', country: 'United States', regionLabel: 'North America', samplePostal: '02108', gridRegion: 'US / NY-NE (Clean)', unitSystem: 'mi', currency: 'USD' },
  { id: 'dc-us', city: 'Washington, D.C.', country: 'United States', regionLabel: 'North America', samplePostal: '20001', gridRegion: 'US Average', unitSystem: 'mi', currency: 'USD' },
  { id: 'aus-us', city: 'Austin', country: 'United States', regionLabel: 'North America', samplePostal: '78701', gridRegion: 'US / Texas (ERCOT)', unitSystem: 'mi', currency: 'USD' },
  { id: 'hou-us', city: 'Houston', country: 'United States', regionLabel: 'North America', samplePostal: '77002', gridRegion: 'US / Texas (ERCOT)', unitSystem: 'mi', currency: 'USD' },
  { id: 'dal-us', city: 'Dallas', country: 'United States', regionLabel: 'North America', samplePostal: '75201', gridRegion: 'US / Texas (ERCOT)', unitSystem: 'mi', currency: 'USD' },
  { id: 'den-us', city: 'Denver', country: 'United States', regionLabel: 'North America', samplePostal: '80202', gridRegion: 'Coal-Heavy', unitSystem: 'mi', currency: 'USD' },
  { id: 'mia-us', city: 'Miami', country: 'United States', regionLabel: 'North America', samplePostal: '33101', gridRegion: 'US Average', unitSystem: 'mi', currency: 'USD' },
  { id: 'atl-us', city: 'Atlanta', country: 'United States', regionLabel: 'North America', samplePostal: '30303', gridRegion: 'US Average', unitSystem: 'mi', currency: 'USD' },
  { id: 'phi-us', city: 'Philadelphia', country: 'United States', regionLabel: 'North America', samplePostal: '19102', gridRegion: 'US Average', unitSystem: 'mi', currency: 'USD' },
  { id: 'phx-us', city: 'Phoenix', country: 'United States', regionLabel: 'North America', samplePostal: '85004', gridRegion: 'US Average', unitSystem: 'mi', currency: 'USD' },
  { id: 'sd-us', city: 'San Diego', country: 'United States', regionLabel: 'North America', samplePostal: '92101', gridRegion: 'US / California', unitSystem: 'mi', currency: 'USD' },
  { id: 'dub-us', city: 'Columbus / Dublin, OH', country: 'United States', regionLabel: 'North America', samplePostal: '43017', gridRegion: 'US Average', unitSystem: 'mi', currency: 'USD' },
  { id: 'tor-ca', city: 'Toronto', country: 'Canada', regionLabel: 'North America', samplePostal: 'M5V 2T6', gridRegion: 'Canada Average', unitSystem: 'km', currency: 'CAD' },
  { id: 'van-ca', city: 'Vancouver', country: 'Canada', regionLabel: 'North America', samplePostal: 'V6B 1A1', gridRegion: 'Clean / Hydro', unitSystem: 'km', currency: 'CAD' },
  { id: 'mtl-ca', city: 'Montreal', country: 'Canada', regionLabel: 'North America', samplePostal: 'H2Y 1C6', gridRegion: 'Clean / Hydro', unitSystem: 'km', currency: 'CAD' },
  { id: 'cgy-ca', city: 'Calgary', country: 'Canada', regionLabel: 'North America', samplePostal: 'T2P 1J9', gridRegion: 'Coal-Heavy', unitSystem: 'km', currency: 'CAD' },
  { id: 'ott-ca', city: 'Ottawa', country: 'Canada', regionLabel: 'North America', samplePostal: 'K1P 1J1', gridRegion: 'Canada Average', unitSystem: 'km', currency: 'CAD' },
  { id: 'mex-mx', city: 'Mexico City', country: 'Mexico', regionLabel: 'North America', samplePostal: '06000', gridRegion: 'US Average', unitSystem: 'km', currency: 'USD' },
  { id: 'gdl-mx', city: 'Guadalajara', country: 'Mexico', regionLabel: 'North America', samplePostal: '44100', gridRegion: 'US Average', unitSystem: 'km', currency: 'USD' },

  // Europe
  { id: 'lon-uk', city: 'London', country: 'United Kingdom', regionLabel: 'Europe', samplePostal: 'SW1A 1AA', gridRegion: 'UK Grid', unitSystem: 'mi', currency: 'GBP' },
  { id: 'man-uk', city: 'Manchester', country: 'United Kingdom', regionLabel: 'Europe', samplePostal: 'M1 1AE', gridRegion: 'UK Grid', unitSystem: 'mi', currency: 'GBP' },
  { id: 'edi-uk', city: 'Edinburgh', country: 'United Kingdom', regionLabel: 'Europe', samplePostal: 'EH1 1YZ', gridRegion: 'UK Grid', unitSystem: 'mi', currency: 'GBP' },
  { id: 'bhm-uk', city: 'Birmingham', country: 'United Kingdom', regionLabel: 'Europe', samplePostal: 'B1 1BB', gridRegion: 'UK Grid', unitSystem: 'mi', currency: 'GBP' },
  { id: 'dub-ie', city: 'Dublin', country: 'Ireland', regionLabel: 'Europe', samplePostal: 'D02 X285', gridRegion: 'EU Average', unitSystem: 'km', currency: 'EUR' },
  { id: 'par-fr', city: 'Paris', country: 'France', regionLabel: 'Europe', samplePostal: '75001', gridRegion: 'France / Nuclear', unitSystem: 'km', currency: 'EUR' },
  { id: 'lyo-fr', city: 'Lyon', country: 'France', regionLabel: 'Europe', samplePostal: '69001', gridRegion: 'France / Nuclear', unitSystem: 'km', currency: 'EUR' },
  { id: 'ber-de', city: 'Berlin', country: 'Germany', regionLabel: 'Europe', samplePostal: '10115', gridRegion: 'Germany Grid', unitSystem: 'km', currency: 'EUR' },
  { id: 'muc-de', city: 'Munich', country: 'Germany', regionLabel: 'Europe', samplePostal: '80331', gridRegion: 'Germany Grid', unitSystem: 'km', currency: 'EUR' },
  { id: 'ham-de', city: 'Hamburg', country: 'Germany', regionLabel: 'Europe', samplePostal: '20095', gridRegion: 'Germany Grid', unitSystem: 'km', currency: 'EUR' },
  { id: 'fra-de', city: 'Frankfurt', country: 'Germany', regionLabel: 'Europe', samplePostal: '60311', gridRegion: 'Germany Grid', unitSystem: 'km', currency: 'EUR' },
  { id: 'ams-nl', city: 'Amsterdam', country: 'Netherlands', regionLabel: 'Europe', samplePostal: '1012 JS', gridRegion: 'EU Average', unitSystem: 'km', currency: 'EUR' },
  { id: 'rtm-nl', city: 'Rotterdam', country: 'Netherlands', regionLabel: 'Europe', samplePostal: '3011 AD', gridRegion: 'EU Average', unitSystem: 'km', currency: 'EUR' },
  { id: 'bru-be', city: 'Brussels', country: 'Belgium', regionLabel: 'Europe', samplePostal: '1000', gridRegion: 'EU Average', unitSystem: 'km', currency: 'EUR' },
  { id: 'zur-ch', city: 'Zurich', country: 'Switzerland', regionLabel: 'Europe', samplePostal: '8001', gridRegion: 'Nordic / Hydro', unitSystem: 'km', currency: 'EUR' },
  { id: 'gva-ch', city: 'Geneva', country: 'Switzerland', regionLabel: 'Europe', samplePostal: '1201', gridRegion: 'Nordic / Hydro', unitSystem: 'km', currency: 'EUR' },
  { id: 'vie-at', city: 'Vienna', country: 'Austria', regionLabel: 'Europe', samplePostal: '1010', gridRegion: 'Clean / Hydro', unitSystem: 'km', currency: 'EUR' },
  { id: 'sto-se', city: 'Stockholm', country: 'Sweden', regionLabel: 'Europe', samplePostal: '111 29', gridRegion: 'Nordic / Hydro', unitSystem: 'km', currency: 'EUR' },
  { id: 'osl-no', city: 'Oslo', country: 'Norway', regionLabel: 'Europe', samplePostal: '0150', gridRegion: 'Nordic / Hydro', unitSystem: 'km', currency: 'EUR' },
  { id: 'cph-dk', city: 'Copenhagen', country: 'Denmark', regionLabel: 'Europe', samplePostal: '1050', gridRegion: 'Clean / Hydro', unitSystem: 'km', currency: 'EUR' },
  { id: 'hel-fi', city: 'Helsinki', country: 'Finland', regionLabel: 'Europe', samplePostal: '00100', gridRegion: 'Clean / Hydro', unitSystem: 'km', currency: 'EUR' },
  { id: 'mad-es', city: 'Madrid', country: 'Spain', regionLabel: 'Europe', samplePostal: '28001', gridRegion: 'EU Average', unitSystem: 'km', currency: 'EUR' },
  { id: 'bcn-es', city: 'Barcelona', country: 'Spain', regionLabel: 'Europe', samplePostal: '08001', gridRegion: 'EU Average', unitSystem: 'km', currency: 'EUR' },
  { id: 'lis-pt', city: 'Lisbon', country: 'Portugal', regionLabel: 'Europe', samplePostal: '1100-001', gridRegion: 'EU Average', unitSystem: 'km', currency: 'EUR' },
  { id: 'rom-it', city: 'Rome', country: 'Italy', regionLabel: 'Europe', samplePostal: '00100', gridRegion: 'EU Average', unitSystem: 'km', currency: 'EUR' },
  { id: 'mil-it', city: 'Milan', country: 'Italy', regionLabel: 'Europe', samplePostal: '20121', gridRegion: 'EU Average', unitSystem: 'km', currency: 'EUR' },
  { id: 'prg-cz', city: 'Prague', country: 'Czechia', regionLabel: 'Europe', samplePostal: '110 00', gridRegion: 'Japan Grid', unitSystem: 'km', currency: 'EUR' },
  { id: 'waw-pl', city: 'Warsaw', country: 'Poland', regionLabel: 'Europe', samplePostal: '00-001', gridRegion: 'Coal-Heavy', unitSystem: 'km', currency: 'EUR' },
  { id: 'ath-gr', city: 'Athens', country: 'Greece', regionLabel: 'Europe', samplePostal: '105 57', gridRegion: 'EU Average', unitSystem: 'km', currency: 'EUR' },
  { id: 'bud-hu', city: 'Budapest', country: 'Hungary', regionLabel: 'Europe', samplePostal: '1051', gridRegion: 'EU Average', unitSystem: 'km', currency: 'EUR' },
  { id: 'ist-tr', city: 'Istanbul', country: 'Turkey', regionLabel: 'Europe', samplePostal: '34000', gridRegion: 'Japan Grid', unitSystem: 'km', currency: 'EUR' },

  // India & South Asia
  { id: 'nvmb-in', city: 'Navi Mumbai', country: 'India', regionLabel: 'South Asia', samplePostal: '400703', gridRegion: 'India / CEA', unitSystem: 'km', currency: 'INR' },
  { id: 'mum-in', city: 'Mumbai', country: 'India', regionLabel: 'South Asia', samplePostal: '400001', gridRegion: 'India / CEA', unitSystem: 'km', currency: 'INR' },
  { id: 'blr-in', city: 'Bengaluru', country: 'India', regionLabel: 'South Asia', samplePostal: '560001', gridRegion: 'India / CEA', unitSystem: 'km', currency: 'INR' },
  { id: 'del-in', city: 'New Delhi / NCR', country: 'India', regionLabel: 'South Asia', samplePostal: '110001', gridRegion: 'India / CEA', unitSystem: 'km', currency: 'INR' },
  { id: 'hyd-in', city: 'Hyderabad', country: 'India', regionLabel: 'South Asia', samplePostal: '500001', gridRegion: 'India / CEA', unitSystem: 'km', currency: 'INR' },
  { id: 'che-in', city: 'Chennai', country: 'India', regionLabel: 'South Asia', samplePostal: '600001', gridRegion: 'India / CEA', unitSystem: 'km', currency: 'INR' },
  { id: 'pun-in', city: 'Pune', country: 'India', regionLabel: 'South Asia', samplePostal: '411001', gridRegion: 'India / CEA', unitSystem: 'km', currency: 'INR' },
  { id: 'kol-in', city: 'Kolkata', country: 'India', regionLabel: 'South Asia', samplePostal: '700001', gridRegion: 'India / CEA', unitSystem: 'km', currency: 'INR' },
  { id: 'amd-in', city: 'Ahmedabad', country: 'India', regionLabel: 'South Asia', samplePostal: '380001', gridRegion: 'India / CEA', unitSystem: 'km', currency: 'INR' },
  { id: 'jai-in', city: 'Jaipur', country: 'India', regionLabel: 'South Asia', samplePostal: '302001', gridRegion: 'India / CEA', unitSystem: 'km', currency: 'INR' },
  { id: 'koc-in', city: 'Kochi', country: 'India', regionLabel: 'South Asia', samplePostal: '682001', gridRegion: 'India / CEA', unitSystem: 'km', currency: 'INR' },
  { id: 'goa-in', city: 'Panaji (Goa)', country: 'India', regionLabel: 'South Asia', samplePostal: '403001', gridRegion: 'India / CEA', unitSystem: 'km', currency: 'INR' },
  { id: 'chd-in', city: 'Chandigarh', country: 'India', regionLabel: 'South Asia', samplePostal: '160001', gridRegion: 'India / CEA', unitSystem: 'km', currency: 'INR' },
  { id: 'cmb-lk', city: 'Colombo', country: 'Sri Lanka', regionLabel: 'South Asia', samplePostal: '00100', gridRegion: 'SE Asia Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'dac-bd', city: 'Dhaka', country: 'Bangladesh', regionLabel: 'South Asia', samplePostal: '1000', gridRegion: 'SE Asia Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'ktm-np', city: 'Kathmandu', country: 'Nepal', regionLabel: 'South Asia', samplePostal: '44600', gridRegion: 'Clean / Hydro', unitSystem: 'km', currency: 'USD' },
  { id: 'khi-pk', city: 'Karachi', country: 'Pakistan', regionLabel: 'South Asia', samplePostal: '74200', gridRegion: 'SE Asia Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'lhe-pk', city: 'Lahore', country: 'Pakistan', regionLabel: 'South Asia', samplePostal: '54000', gridRegion: 'SE Asia Avg', unitSystem: 'km', currency: 'USD' },

  // East & Southeast Asia
  { id: 'sgp-sg', city: 'Singapore', country: 'Singapore', regionLabel: 'Asia-Pacific', samplePostal: '018956', gridRegion: 'Singapore Grid', unitSystem: 'km', currency: 'SGD' },
  { id: 'tyo-jp', city: 'Tokyo', country: 'Japan', regionLabel: 'Asia-Pacific', samplePostal: '100-0001', gridRegion: 'Japan Grid', unitSystem: 'km', currency: 'JPY' },
  { id: 'osa-jp', city: 'Osaka', country: 'Japan', regionLabel: 'Asia-Pacific', samplePostal: '530-0001', gridRegion: 'Japan Grid', unitSystem: 'km', currency: 'JPY' },
  { id: 'kyo-jp', city: 'Kyoto', country: 'Japan', regionLabel: 'Asia-Pacific', samplePostal: '604-8571', gridRegion: 'Japan Grid', unitSystem: 'km', currency: 'JPY' },
  { id: 'sel-kr', city: 'Seoul', country: 'South Korea', regionLabel: 'Asia-Pacific', samplePostal: '04524', gridRegion: 'South Korea Grid', unitSystem: 'km', currency: 'USD' },
  { id: 'bus-kr', city: 'Busan', country: 'South Korea', regionLabel: 'Asia-Pacific', samplePostal: '47545', gridRegion: 'South Korea Grid', unitSystem: 'km', currency: 'USD' },
  { id: 'tpe-tw', city: 'Taipei', country: 'Taiwan', regionLabel: 'Asia-Pacific', samplePostal: '100', gridRegion: 'SE Asia Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'hkg-hk', city: 'Hong Kong', country: 'Hong Kong', regionLabel: 'Asia-Pacific', samplePostal: '999077', gridRegion: 'SE Asia Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'sha-cn', city: 'Shanghai', country: 'China', regionLabel: 'Asia-Pacific', samplePostal: '200000', gridRegion: 'Coal-Heavy', unitSystem: 'km', currency: 'USD' },
  { id: 'pek-cn', city: 'Beijing', country: 'China', regionLabel: 'Asia-Pacific', samplePostal: '100000', gridRegion: 'Coal-Heavy', unitSystem: 'km', currency: 'USD' },
  { id: 'szx-cn', city: 'Shenzhen', country: 'China', regionLabel: 'Asia-Pacific', samplePostal: '518000', gridRegion: 'SE Asia Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'bkk-th', city: 'Bangkok', country: 'Thailand', regionLabel: 'Asia-Pacific', samplePostal: '10100', gridRegion: 'Japan Grid', unitSystem: 'km', currency: 'USD' },
  { id: 'kul-my', city: 'Kuala Lumpur', country: 'Malaysia', regionLabel: 'Asia-Pacific', samplePostal: '50050', gridRegion: 'SE Asia Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'jkt-id', city: 'Jakarta', country: 'Indonesia', regionLabel: 'Asia-Pacific', samplePostal: '10110', gridRegion: 'Coal-Heavy', unitSystem: 'km', currency: 'USD' },
  { id: 'dps-id', city: 'Bali (Denpasar)', country: 'Indonesia', regionLabel: 'Asia-Pacific', samplePostal: '80111', gridRegion: 'Coal-Heavy', unitSystem: 'km', currency: 'USD' },
  { id: 'mnl-ph', city: 'Manila', country: 'Philippines', regionLabel: 'Asia-Pacific', samplePostal: '1000', gridRegion: 'Coal-Heavy', unitSystem: 'km', currency: 'USD' },
  { id: 'sgn-vn', city: 'Ho Chi Minh City', country: 'Vietnam', regionLabel: 'Asia-Pacific', samplePostal: '700000', gridRegion: 'SE Asia Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'han-vn', city: 'Hanoi', country: 'Vietnam', regionLabel: 'Asia-Pacific', samplePostal: '100000', gridRegion: 'SE Asia Avg', unitSystem: 'km', currency: 'USD' },

  // Oceania
  { id: 'syd-au', city: 'Sydney', country: 'Australia', regionLabel: 'Oceania', samplePostal: '2000', gridRegion: 'Australia / NEM', unitSystem: 'km', currency: 'AUD' },
  { id: 'mel-au', city: 'Melbourne', country: 'Australia', regionLabel: 'Oceania', samplePostal: '3000', gridRegion: 'Australia / NEM', unitSystem: 'km', currency: 'AUD' },
  { id: 'bne-au', city: 'Brisbane', country: 'Australia', regionLabel: 'Oceania', samplePostal: '4000', gridRegion: 'Australia / NEM', unitSystem: 'km', currency: 'AUD' },
  { id: 'per-au', city: 'Perth', country: 'Australia', regionLabel: 'Oceania', samplePostal: '6000', gridRegion: 'Australia / NEM', unitSystem: 'km', currency: 'AUD' },
  { id: 'adl-au', city: 'Adelaide', country: 'Australia', regionLabel: 'Oceania', samplePostal: '5000', gridRegion: 'US / California', unitSystem: 'km', currency: 'AUD' },
  { id: 'hba-au', city: 'Hobart (Tasmania)', country: 'Australia', regionLabel: 'Oceania', samplePostal: '7000', gridRegion: 'Clean / Hydro', unitSystem: 'km', currency: 'AUD' },
  { id: 'akl-nz', city: 'Auckland', country: 'New Zealand', regionLabel: 'Oceania', samplePostal: '1010', gridRegion: 'New Zealand Grid', unitSystem: 'km', currency: 'AUD' },
  { id: 'wlg-nz', city: 'Wellington', country: 'New Zealand', regionLabel: 'Oceania', samplePostal: '6011', gridRegion: 'New Zealand Grid', unitSystem: 'km', currency: 'AUD' },

  // Middle East
  { id: 'dxb-ae', city: 'Dubai', country: 'UAE', regionLabel: 'Middle East', samplePostal: '00000', gridRegion: 'Middle East Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'auh-ae', city: 'Abu Dhabi', country: 'UAE', regionLabel: 'Middle East', samplePostal: '00000', gridRegion: 'Middle East Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'doh-qa', city: 'Doha', country: 'Qatar', regionLabel: 'Middle East', samplePostal: '00000', gridRegion: 'Middle East Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'ruh-sa', city: 'Riyadh', country: 'Saudi Arabia', regionLabel: 'Middle East', samplePostal: '11564', gridRegion: 'Middle East Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'tlv-il', city: 'Tel Aviv', country: 'Israel', regionLabel: 'Middle East', samplePostal: '61000', gridRegion: 'Japan Grid', unitSystem: 'km', currency: 'USD' },

  // Latin America
  { id: 'gru-br', city: 'São Paulo', country: 'Brazil', regionLabel: 'Latin America', samplePostal: '01000-000', gridRegion: 'Brazil / Hydro', unitSystem: 'km', currency: 'USD' },
  { id: 'gig-br', city: 'Rio de Janeiro', country: 'Brazil', regionLabel: 'Latin America', samplePostal: '20000-000', gridRegion: 'Brazil / Hydro', unitSystem: 'km', currency: 'USD' },
  { id: 'bue-ar', city: 'Buenos Aires', country: 'Argentina', regionLabel: 'Latin America', samplePostal: 'C1002', gridRegion: 'Latin America Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'scl-cl', city: 'Santiago', country: 'Chile', regionLabel: 'Latin America', samplePostal: '8320000', gridRegion: 'Latin America Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'bog-co', city: 'Bogotá', country: 'Colombia', regionLabel: 'Latin America', samplePostal: '110111', gridRegion: 'Clean / Hydro', unitSystem: 'km', currency: 'USD' },
  { id: 'lim-pe', city: 'Lima', country: 'Peru', regionLabel: 'Latin America', samplePostal: '15001', gridRegion: 'Latin America Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'sjo-cr', city: 'San José', country: 'Costa Rica', regionLabel: 'Latin America', samplePostal: '10101', gridRegion: 'Nordic / Hydro', unitSystem: 'km', currency: 'USD' },

  // Africa
  { id: 'cpt-za', city: 'Cape Town', country: 'South Africa', regionLabel: 'Africa', samplePostal: '8001', gridRegion: 'South Africa Grid', unitSystem: 'km', currency: 'USD' },
  { id: 'jnb-za', city: 'Johannesburg', country: 'South Africa', regionLabel: 'Africa', samplePostal: '2000', gridRegion: 'South Africa Grid', unitSystem: 'km', currency: 'USD' },
  { id: 'nbo-ke', city: 'Nairobi', country: 'Kenya', regionLabel: 'Africa', samplePostal: '00100', gridRegion: 'Clean / Hydro', unitSystem: 'km', currency: 'USD' },
  { id: 'cai-eg', city: 'Cairo', country: 'Egypt', regionLabel: 'Africa', samplePostal: '11511', gridRegion: 'Africa Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'los-ng', city: 'Lagos', country: 'Nigeria', regionLabel: 'Africa', samplePostal: '100001', gridRegion: 'Africa Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'cmn-ma', city: 'Casablanca', country: 'Morocco', regionLabel: 'Africa', samplePostal: '20000', gridRegion: 'Middle East Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'acc-gh', city: 'Accra', country: 'Ghana', regionLabel: 'Africa', samplePostal: '00233', gridRegion: 'Africa Avg', unitSystem: 'km', currency: 'USD' },
  { id: 'add-et', city: 'Addis Ababa', country: 'Ethiopia', regionLabel: 'Africa', samplePostal: '1000', gridRegion: 'Nordic / Hydro', unitSystem: 'km', currency: 'USD' },
];
