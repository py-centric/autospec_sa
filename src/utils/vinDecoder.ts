import { VehicleListing, VehicleTrim, VinDecodeResult } from '../types/vehicle';

export interface SampleVinPreset {
  vin: string;
  label: string;
  summary: string;
}

export const SAMPLE_SA_VINS: SampleVinPreset[] = [
  {
    vin: 'WVWZZZCDZTW041822',
    label: '2026 VW Golf GTI',
    summary: '2.0 Turbo · 195 kW / 370 Nm',
  },
  {
    vin: 'AHTKB3CD2T9052144',
    label: '2026 Toyota Hilux Legend 4x4',
    summary: '2.8 Turbo Diesel · 150 kW / 500 Nm',
  },
  {
    vin: 'WBA43AZ06TCR81920',
    label: '2026 BMW M340i xDrive',
    summary: '3.0 Turbo · 285 kW / 500 Nm',
  },
  {
    vin: 'YV12Z9E1XTM104512',
    label: '2026 Volvo EX30 Ultra AWD',
    summary: 'Electric · 315 kW / 543 Nm',
  },
  {
    vin: 'AFAP703R0TB012389',
    label: '2026 Ford Ranger Raptor 4WD',
    summary: '3.0T V6 · 292 kW / 583 Nm',
  },
];

// Standard ISO 3779 Model Year character (10th VIN position, 2010-2029)
const ISO_YEAR_MAP: Record<string, number> = {
  A: 2010,
  B: 2011,
  C: 2012,
  D: 2013,
  E: 2014,
  F: 2015,
  G: 2016,
  H: 2017,
  J: 2018,
  K: 2019,
  L: 2020,
  M: 2021,
  N: 2022,
  P: 2023,
  R: 2024,
  S: 2025,
  T: 2026,
  V: 2027,
  W: 2028,
  X: 2029,
};

interface WmiDefinition {
  manufacturer: string;
  brands: string[];
  plantOrigin: string;
}

const SA_WMI_MAP: Record<string, WmiDefinition> = {
  WVW: {
    manufacturer: 'Volkswagen AG',
    brands: ['Volkswagen'],
    plantOrigin: 'Wolfsburg, Germany (SA Import)',
  },
  AAV: {
    manufacturer: 'Volkswagen Group South Africa',
    brands: ['Volkswagen'],
    plantOrigin: 'Kariega (Uitenhage), Eastern Cape, SA',
  },
  AHT: {
    manufacturer: 'Toyota South Africa Motors',
    brands: ['Toyota'],
    plantOrigin: 'Prospecton, Durban, KwaZulu-Natal, SA',
  },
  JTD: {
    manufacturer: 'Toyota Motor Corporation',
    brands: ['Toyota'],
    plantOrigin: 'Takaoka / Tsutsumi, Japan (SA Import)',
  },
  AFA: {
    manufacturer: 'Ford Motor Company of Southern Africa',
    brands: ['Ford'],
    plantOrigin: 'Silverton, Pretoria, Gauteng, SA',
  },
  MNK: {
    manufacturer: 'Ford Motor Company (Thailand / SA)',
    brands: ['Ford'],
    plantOrigin: 'Silverton / Rayong Assembly',
  },
  WBS: {
    manufacturer: 'BMW M GmbH',
    brands: ['BMW'],
    plantOrigin: 'Dingolfing / Munich, Germany',
  },
  WBA: {
    manufacturer: 'BMW AG',
    brands: ['BMW'],
    plantOrigin: 'Munich, Germany / Rosslyn, SA',
  },
  WB1: {
    manufacturer: 'BMW Motorrad',
    brands: ['BMW Motorrad'],
    plantOrigin: 'Berlin-Spandau, Germany',
  },
  WP0: {
    manufacturer: 'Porsche AG',
    brands: ['Porsche'],
    plantOrigin: 'Zuffenhausen, Stuttgart, Germany',
  },
  WAU: {
    manufacturer: 'Audi AG',
    brands: ['Audi'],
    plantOrigin: 'Ingolstadt / Bratislava (VW Group)',
  },
  YV1: {
    manufacturer: 'Volvo Car Corporation',
    brands: ['Volvo'],
    plantOrigin: 'Gothenburg / SEA2 Platform (SA Import)',
  },
  KMH: {
    manufacturer: 'Hyundai Motor Company',
    brands: ['Hyundai'],
    plantOrigin: 'Ulsan, South Korea (SA Import)',
  },
  MA3: {
    manufacturer: 'Maruti Suzuki / Suzuki SA',
    brands: ['Suzuki'],
    plantOrigin: 'Gujarat / Manesar, India (SA Import)',
  },
  ZDM: {
    manufacturer: 'Ducati Motor Holding',
    brands: ['Ducati'],
    plantOrigin: 'Borgo Panigale, Bologna, Italy',
  },
  JYA: {
    manufacturer: 'Yamaha Motor Co., Ltd.',
    brands: ['Yamaha'],
    plantOrigin: 'Iwata, Shizuoka, Japan',
  },
};

interface VdsRule {
  wmiPrefixes: string[];
  vdsPrefix: string;
  vehicleId: string;
  trimId: string;
}

// Specific VDS (chars 4..8) signatures for SA catalog vehicles and trims
const SA_VDS_RULES: VdsRule[] = [
  // Volkswagen Golf
  { wmiPrefixes: ['WVW', 'AAV'], vdsPrefix: 'ZZZCD', vehicleId: 'volkswagen-golf-sa', trimId: 'volkswagen-golf-sa-gti' },
  { wmiPrefixes: ['WVW', 'AAV'], vdsPrefix: 'AUZCD', vehicleId: 'volkswagen-golf-sa', trimId: 'volkswagen-golf-sa-1-4tsi-r-line' },
  { wmiPrefixes: ['WVW', 'AAV'], vdsPrefix: 'GT1CD', vehicleId: 'volkswagen-golf-sa', trimId: 'volkswagen-golf-sa-1-4tsi-life' },
  // Volkswagen Polo
  { wmiPrefixes: ['AAV', 'WVW'], vdsPrefix: 'ZZZAW', vehicleId: 'volkswagen-polo-sa', trimId: 'volkswagen-polo-sa-gti-20' },
  { wmiPrefixes: ['AAV', 'WVW'], vdsPrefix: 'STDAW', vehicleId: 'volkswagen-polo-sa', trimId: 'volkswagen-polo-sa-hatch-1-0tsi' },
  // Toyota Hilux
  { wmiPrefixes: ['AHT'], vdsPrefix: 'KB3CD', vehicleId: 'toyota-hilux-sa', trimId: 'toyota-hilux-sa-2-8gd-6-double-cab-legend-4x4' },
  { wmiPrefixes: ['AHT'], vdsPrefix: 'KA3CD', vehicleId: 'toyota-hilux-sa', trimId: 'toyota-hilux-sa-2-4gd-6-double-cab-raider-manual' },
  { wmiPrefixes: ['AHT'], vdsPrefix: 'HA3CD', vehicleId: 'toyota-hilux-sa', trimId: 'toyota-hilux-sa-2-0-single-cab-s-aircon' },
  // Toyota Corolla Cross
  { wmiPrefixes: ['AHT', 'JTD'], vdsPrefix: 'ZG10X', vehicleId: 'toyota-corolla-cross-sa', trimId: 'toyota-corolla-cross-sa-1-8-hev-gr-sport' },
  { wmiPrefixes: ['AHT', 'JTD'], vdsPrefix: 'ZG10S', vehicleId: 'toyota-corolla-cross-sa', trimId: 'toyota-corolla-cross-sa-1-8-xr' },
  { wmiPrefixes: ['AHT', 'JTD'], vdsPrefix: 'ZG10P', vehicleId: 'toyota-corolla-cross-sa', trimId: 'toyota-corolla-cross-sa-1-8-xi' },
  // BMW 3 Series
  { wmiPrefixes: ['WBS', 'WBA'], vdsPrefix: '43AZ0', vehicleId: 'bmw-3-series-sa', trimId: 'bmw-3-series-sa-m340i-xdrive' },
  { wmiPrefixes: ['WBS', 'WBA'], vdsPrefix: '33AZ0', vehicleId: 'bmw-3-series-sa', trimId: 'bmw-3-series-sa-320i' },
  { wmiPrefixes: ['WBS', 'WBA'], vdsPrefix: '53AZ0', vehicleId: 'bmw-3-series-sa', trimId: 'bmw-3-series-sa-320d-m-sport' },
  // Ford Ranger
  { wmiPrefixes: ['AFA', 'MNK'], vdsPrefix: 'P703R', vehicleId: 'ford-ranger-sa', trimId: 'ford-ranger-sa-3-0t-v6-double-cab-raptor-4wd' },
  { wmiPrefixes: ['AFA', 'MNK'], vdsPrefix: 'P703W', vehicleId: 'ford-ranger-sa', trimId: 'ford-ranger-sa-2-0-sit-double-cab-xl-4x4-auto' },
  { wmiPrefixes: ['AFA', 'MNK'], vdsPrefix: 'P703X', vehicleId: 'ford-ranger-sa', trimId: 'ford-ranger-sa-2-0-sit-single-cab-xl' },
  // Suzuki Swift
  { wmiPrefixes: ['MA3'], vdsPrefix: 'ZCA2L', vehicleId: 'suzuki-swift-sa', trimId: 'suzuki-swift-sa-1-2-glx-auto' },
  { wmiPrefixes: ['MA3'], vdsPrefix: 'ZBA2L', vehicleId: 'suzuki-swift-sa', trimId: 'suzuki-swift-sa-1-2-gl-auto' },
  { wmiPrefixes: ['MA3'], vdsPrefix: 'ZAA2L', vehicleId: 'suzuki-swift-sa', trimId: 'suzuki-swift-sa-1-2-gl' },
  // Hyundai Tucson
  { wmiPrefixes: ['KMH'], vdsPrefix: 'JB81D', vehicleId: 'hyundai-tucson-sa', trimId: 'hyundai-tucson-sa-2-0d-awd-n-line' },
  { wmiPrefixes: ['KMH'], vdsPrefix: 'JB81P', vehicleId: 'hyundai-tucson-sa', trimId: 'hyundai-tucson-sa-2-0-premium' },
  // Volvo EX30
  { wmiPrefixes: ['YV1'], vdsPrefix: '2Z9E1', vehicleId: 'volvo-ex30-sa', trimId: 'volvo-ex30-sa-cross-country-p8-awd-ultra' },
  { wmiPrefixes: ['YV1'], vdsPrefix: '2Z8E1', vehicleId: 'volvo-ex30-sa', trimId: 'volvo-ex30-sa-p8-awd-plus' },
  { wmiPrefixes: ['YV1'], vdsPrefix: '2Z7E1', vehicleId: 'volvo-ex30-sa', trimId: 'volvo-ex30-sa-p5-core' },
];

export function normalizeVinInput(raw: string): string {
  return raw.replace(/[\s-]+/g, '').toUpperCase();
}

export function isStrictVinFormat(raw: string): boolean {
  const cleaned = normalizeVinInput(raw);
  return /^[A-HJ-NPR-Z0-9]{17}$/.test(cleaned);
}

/**
 * Detects whether a search bar string looks like the user pasted a 17-char VIN
 * (including invalid VINs that accidentally have I/O/Q so we can surface helpful errors).
 */
export function isPotentialVinQuery(raw: string): boolean {
  const cleaned = normalizeVinInput(raw);
  return cleaned.length === 17 && /^[A-Z0-9]{17}$/.test(cleaned) && /\d/.test(cleaned);
}

function selectTrimFallback(vehicle: VehicleListing, vds: string): VehicleTrim | null {
  if (vehicle.trims.length === 0) return null;
  if (vds.includes('R') || vds.includes('S') || vds.includes('M') || vds.includes('C')) {
    return vehicle.trims[vehicle.trims.length - 1];
  }
  return vehicle.trims[0];
}

export function decodeVin(
  rawVin: string,
  vehicles: VehicleListing[]
): VinDecodeResult {
  const vin = normalizeVinInput(rawVin);

  if (vin.length !== 17) {
    return {
      valid: false,
      vin,
      wmi: vin.slice(0, 3),
      vds: vin.slice(3, 8),
      vis: vin.slice(9, 17),
      yearChar: vin[9] ?? '',
      year: null,
      manufacturer: 'Unknown',
      plantOrigin: 'Unknown',
      matchedVehicle: null,
      matchedTrim: null,
      matchConfidence: 'none',
      error: `A valid ISO 3779 VIN must be exactly 17 characters (currently ${vin.length}).`,
    };
  }

  if (/[IOQ]/.test(vin)) {
    return {
      valid: false,
      vin,
      wmi: vin.slice(0, 3),
      vds: vin.slice(3, 8),
      vis: vin.slice(9, 17),
      yearChar: vin[9] ?? '',
      year: null,
      manufacturer: 'Unknown',
      plantOrigin: 'Unknown',
      matchedVehicle: null,
      matchedTrim: null,
      matchConfidence: 'none',
      error: 'Invalid VIN characters: ISO 3779 VINs never contain letters I, O, or Q.',
    };
  }

  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) {
    return {
      valid: false,
      vin,
      wmi: vin.slice(0, 3),
      vds: vin.slice(3, 8),
      vis: vin.slice(9, 17),
      yearChar: vin[9] ?? '',
      year: null,
      manufacturer: 'Unknown',
      plantOrigin: 'Unknown',
      matchedVehicle: null,
      matchedTrim: null,
      matchConfidence: 'none',
      error: 'VIN must contain only alphanumeric characters (A-Z excluding I/O/Q, and 0-9).',
    };
  }

  const wmi = vin.slice(0, 3);
  const vds = vin.slice(3, 8);
  const vis = vin.slice(9, 17);
  const yearChar = vin[9];
  const year = ISO_YEAR_MAP[yearChar] ?? null;

  const wmiDef = SA_WMI_MAP[wmi];
  const manufacturer = wmiDef?.manufacturer ?? `WMI ${wmi} Manufacturer`;
  const plantOrigin = wmiDef?.plantOrigin ?? 'International / Imported Chassis';

  // 1. Exact VDS + WMI match against SA catalog models & trims
  const exactRule = SA_VDS_RULES.find(
    (rule) =>
      rule.wmiPrefixes.includes(wmi) &&
      vds.startsWith(rule.vdsPrefix)
  );

  if (exactRule) {
    const matchedVehicle =
      vehicles.find((v) => v.id === exactRule.vehicleId) ?? null;
    if (matchedVehicle) {
      const matchedTrim =
        matchedVehicle.trims.find((t) => t.id === exactRule.trimId) ??
        matchedVehicle.trims[0] ??
        null;
      return {
        valid: true,
        vin,
        wmi,
        vds,
        vis,
        yearChar,
        year,
        manufacturer,
        plantOrigin,
        matchedVehicle,
        matchedTrim,
        matchConfidence: 'exact-trim',
      };
    }
  }

  // 2. Fallback: Match by WMI brand + closest model year within production span
  if (wmiDef) {
    const brandCandidates = vehicles.filter((v) =>
      wmiDef.brands.includes(v.brand)
    );
    if (brandCandidates.length > 0) {
      const yearMatched = year
        ? brandCandidates.find(
            (v) => year >= v.productionStartYear && year <= v.productionEndYear
          ) ?? brandCandidates[0]
        : brandCandidates[0];
      const matchedTrim = selectTrimFallback(yearMatched, vds);

      return {
        valid: true,
        vin,
        wmi,
        vds,
        vis,
        yearChar,
        year,
        manufacturer,
        plantOrigin,
        matchedVehicle: yearMatched,
        matchedTrim,
        matchConfidence: year ? 'model-year' : 'brand-fallback',
      };
    }
  }

  return {
    valid: true,
    vin,
    wmi,
    vds,
    vis,
    yearChar,
    year,
    manufacturer,
    plantOrigin,
    matchedVehicle: null,
    matchedTrim: null,
    matchConfidence: 'none',
    error: `Decoded WMI ${wmi} (${year ?? 'unknown year'}), but no matching South African model was found in the current directory.`,
  };
}
