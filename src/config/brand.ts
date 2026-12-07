// Centralized global-ready brand configuration.
// Swap the provisional brand name, domain, tagline, regional NaTIS/VIN/TCO/fuel defaults, and social handles in this single file.

export interface RegionalDefaults {
  regionCode: string;
  regionLabel: string;
  registryStandard: string;
  currencyCode: string;
  currencySymbol: string;
  locale: string;
  distanceUnit: 'km' | 'mi';
  fuelUnit: 'L/100km' | 'mpg';
  defaultPrimeRatePct: number;
  defaultBalloonPct: number;
  defaultPetrol95CentsPerLitre: bigint;
  defaultDiesel50PpmCentsPerLitre: bigint;
}

export interface BrandConfig {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  domain: string;
  supportEmail: string;
  analyticsWebsiteId: string;
  makerAttribution: string;
  makerUrl: string;
  regionalDefaults: RegionalDefaults;
  socials: {
    x: string;
    github: string;
    linkedin: string;
  };
}

export const BRAND_CONFIG: BrandConfig = {
  id: 'autospec',
  name: 'AutoSpec',
  shortName: 'AutoSpec',
  tagline: 'Vehicle Specification, VIN Decoder & TCO Intelligence',
  description:
    'Zero-CDN sovereign vehicle specification directory featuring NaTIS/VIN decoding, trim comparisons, dyno & track telemetry, balloon finance & fuel TCO modeling, and resale valuation.',
  domain: 'autospec.pycentric.cloud',
  supportEmail: 'hello@pycentric.co.za',
  analyticsWebsiteId: 'autospec',
  makerAttribution: 'Built by PyCentric',
  makerUrl: 'https://pycentric.co.za',
  regionalDefaults: {
    regionCode: 'ZA',
    regionLabel: 'South Africa',
    registryStandard: 'NaTIS / ISO 3779 VIN',
    currencyCode: 'ZAR',
    currencySymbol: 'R',
    locale: 'en-ZA',
    distanceUnit: 'km',
    fuelUnit: 'L/100km',
    defaultPrimeRatePct: 11.25,
    defaultBalloonPct: 30,
    defaultPetrol95CentsPerLitre: 2245n,
    defaultDiesel50PpmCentsPerLitre: 2015n,
  },
  socials: {
    x: '@pycentric_za',
    github: 'pycentric',
    linkedin: 'pycentric',
  },
};
