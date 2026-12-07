export type ListingType = 'new' | 'demo' | 'preowned';
export type VehicleCategory = 'car' | 'motorbike';
export type ViewPersona = 'calm' | 'everyday' | 'enthusiast';

export type BodyStyle =
  | 'Hatchback'
  | 'Hot Hatch'
  | 'Bakkie 4x4'
  | 'Performance Coupe'
  | 'SUV / Crossover'
  | 'Executive Sedan'
  | 'Superbike'
  | 'Adventure Bike'
  | 'Naked Sport';

export type PowertrainType = 'EV' | 'PHEV' | 'HEV' | 'ICE';
export type FuelType = 'Electric' | 'Plug-in Hybrid' | 'Hybrid' | 'Petrol' | 'Diesel';

export interface TorquePowerPoint {
  rpm: number;
  powerKw: number;
  torqueNm: number;
}

export interface VehicleTrim {
  id: string;
  name: string;
  engineLabel?: string;
  priceZar: number;
  priceCents?: bigint;
  specialPriceZar?: number;
  sourceUrl?: string;
  verifiedAt?: string;
  dateIntroduced?: string | null;
  doors?: number | null;
  powerKw: number;
  powerHp: number;
  torqueNm: number;
  drivetrain: string;
  gearbox: string;
  fuelEconomyL100km: number | null;
  energyConsumptionKwh100km?: number | null;
  claimedRangeKm?: number | null;
  zeroTo100Sec: number | null;
  quarterMileSec: number | null;
  quarterMileTrapKmh: number | null;
  wheelSize: string | null;
  brakeSummary: string | null;
  torquePowerCurve: TorquePowerPoint[];
  keyDifferences: string[];
  standardSafetyAdditions: string[];
}

export interface BrakeSpecification {
  supplier: string;
  frontPistons: number;
  rearPistons: number;
  frontDiscMm: number;
  rearDiscMm: number;
  caliperType: string;
}

export interface NurburgringSector {
  id: string;
  name: string;
  landmarks: string;
  distanceKm: number;
  splitTimeSec: number;
  sectorSpeedTrapKmh: number;
  elevationDeltaM: number;
}

export interface NurburgringWeather {
  condition: string;
  ambientTempC: number;
  trackTempC: number;
  windKmh: number;
  humidityPct: number;
  surfaceGrip: 'Dry' | 'Damp Patches' | 'Cold Dry';
  tyreCompound: string;
}

export type NurburgringWeatherPresetId = 'recorded' | 'sunny' | 'overcast' | 'rain';

export interface NurburgringWeatherScenario {
  id: NurburgringWeatherPresetId;
  label: string;
  iconType: 'sunny' | 'partly-cloudy' | 'overcast' | 'rain';
  conditionTitle: string;
  ambientTempC: number;
  trackTempC: number;
  windKmh: number;
  humidityPct: number;
  surfaceGrip: 'Dry' | 'Cold Dry' | 'Damp Patches' | 'Wet / Standing Water';
  estimatedLapTimeSec: number;
  estimatedLapTimeLabel: string;
  deltaLabel: string;
  contextNote: string;
  isRecordedBenchmark: boolean;
}

export interface NurburgringData {
  lapTime: string;
  lapTimeSec: number;
  driver: string;
  year: number;
  trackLengthKm: number;
  configuration: string;
  verifiedSource: string;
  weather: NurburgringWeather;
  sectors: NurburgringSector[];
}

export interface SafetyRatingSA {
  agency: string;
  stars: number; // 0 if unrated or motorbike (with rider aids summary)
  adultScorePct?: number;
  childScorePct?: number;
  airbags: number;
  saSpecCaveat: string;
  standardSafetyFeatures: string[];
}

export interface RecallNotice {
  campaignId: string;
  date: string;
  component: string;
  summary: string;
  remedy: string;
  severity: 'Safety Critical' | 'Advisory';
  status: 'Active' | 'Resolved';
}

export interface OwnerCommonIssue {
  title: string;
  mileageRangeKm: string;
  symptoms: string;
  saRepairEstimateZar: string;
  frequency: 'Common' | 'Occasional' | 'Rare';
}

export interface AftermarketSupport {
  rating: 'Extensive' | 'Strong' | 'Moderate' | 'Specialist';
  popularMods: string[];
  saTunersAndParts: string[];
  stage1GainKw?: number;
  stage1GainNm?: number;
  forgedInternalsLimitHp?: number;
}

export interface ModifiedBuildSpec {
  buildTitle: string;
  ecuTune: string;
  exhaustAndIntake: string;
  suspensionAndChassis: string;
  brakeUpgrade: string;
  measuredOutputKw: number;
  measuredOutputNm: number;
  measuredZeroTo100Sec: number;
  measuredQuarterMileSec: number;
}

export type TyreSetupConfiguration =
  | 'Square (Same Front & Rear)'
  | 'Staggered (Wider Rear)'
  | 'Staggered Moto (Front / Rear Pair)';

export interface TrimTyreOption {
  id: string;
  tier: 'Standard OEM' | 'Optional Factory / SA Upgrade';
  brand: string;
  model: string;
  categoryLabel: string;
  setupType: TyreSetupConfiguration;
  frontSize: string;
  rearSize: string;
  performanceScore: number; // 1.0 - 10.0
  performanceSummary: string;
  durabilityScore: number; // 1.0 - 10.0
  expectedLifeKm: number;
  durabilitySummary: string;
  avgReplacementSet4Zar: number;
  saAvailabilityNote: string;
}

export interface TrimTyreComparisonProfile {
  trimId: string;
  setupType: TyreSetupConfiguration;
  isStaggered: boolean;
  setupExplanation: string;
  options: TrimTyreOption[];
}

export interface StockTyreSpec {
  brandAndModel: string;
  sizeSummary: string;
  replacementSetZar: number;
  expectedLifeKm: number;
  setupType?: TyreSetupConfiguration;
  isStaggered?: boolean;
  performanceScore?: number;
  durabilityScore?: number;
}

export interface VehicleAddonOption {
  id: string;
  name: string;
  costZar: number;
  category:
    | 'Plan Extension'
    | 'Safety & Tech'
    | 'Performance & Protection'
    | 'Interior & Cooling'
    | 'Connected & Remote Control';
}

export interface ServiceIntervalMilestone {
  intervalLabel: string;
  serviceType: 'Minor' | 'Standard' | 'Major' | 'Inspection';
  tasksSummary: string;
  estimatedOutOfPlanZar: number;
}

export interface ServiceIntervalProfile {
  intervalKm: number;
  intervalMonths: number;
  majorServiceKm: number;
  intervalSummary: string;
  milestones: ServiceIntervalMilestone[];
}

export interface UpcomingLaunch {
  id: string;
  brand: string;
  model: string;
  expectedArrivalSA: string;
  estimatedPriceRangeZar: string;
  powertrainType: PowertrainType;
  bodyStyle: BodyStyle;
  imageUrl: string;
  headlinePower: string;
  headlineRangeOrPerf: string;
  statusTag: string;
  highlights: string[];
}

export interface OwnershipCostProfile {
  annualInsuranceEstZar: number;
  annualLicensingAndTrackingZar: number;
  inPlanAnnualServiceCostZar: number;
  postPlanAnnualServiceAvgZar: number;
  postWarrantyAnnualRepairReserveZar: number;
  servicePlanYears: number;
  warrantyYears: number;
}

export type PrimaryUseCase =
  | 'urban-commute'
  | 'highway-touring'
  | 'bakkie-overland'
  | 'track-weekend'
  | 'two-wheel-sport';

export type ProfilePriority =
  | 'running-cost'
  | 'reliability-resale'
  | 'performance'
  | 'safety-family';

export type DriverAgeBand = '18-24' | '25-34' | '35-54' | '55+';
export type SaProvince =
  | 'Gauteng'
  | 'Western Cape'
  | 'KwaZulu-Natal'
  | 'Eastern Cape'
  | 'Other SA';
export type ParkingSecurityTier =
  | 'locked-garage-tracker'
  | 'complex-gated'
  | 'street-open';
export type InsuranceExcessTier = 'standard' | 'low-zero' | 'high-excess';

export interface DriverOnboardingProfile {
  completed: boolean;
  maxBudgetZar: number;
  primaryUse: PrimaryUseCase;
  preferredPowertrain: 'any' | PowertrainType;
  monthlyKm: number;
  priority: ProfilePriority;
  includeMotorbikes: boolean;
  driverAgeBand?: DriverAgeBand;
  province?: SaProvince;
  noClaimBonusYears?: 0 | 1 | 3 | 5;
  parkingSecurity?: ParkingSecurityTier;
  excessTier?: InsuranceExcessTier;
}

export interface MarketSentiment {
  overallScorePct: number;
  verdictLabel:
    | 'Overwhelmingly Positive'
    | 'Strong Consensus'
    | 'Enthusiast Cult'
    | 'Polarising Value';
  sentimentBreakdown: {
    positivePct: number;
    neutralPct: number;
    negativePct: number;
  };
  saBuyerConsensus: string;
  enthusiastVerdict: string;
  praisedPoints: string[];
  criticisedPoints: string[];
}

export type SocialPlatform = 'YouTube' | 'Instagram' | 'TikTok' | 'X' | 'Reddit';

export interface SocialReviewLink {
  id: string;
  platform: SocialPlatform;
  channelOrAuthor: string;
  title: string;
  url: string;
  focusTag: string;
}

export interface VehicleGalleryImage {
  id: string;
  url: string;
  category: 'exterior' | 'interior';
  title: string;
  caption: string;
}

export interface MonthlySalesMetric {
  monthLabel: string;
  unitsSold: number;
  momChangePct: number;
  segmentRank: number;
  segmentName: string;
  retailShareNote: string;
}

export interface VehiclePlatformInfo {
  platformCode: string;
  architectureSummary: string;
  sharedPlatformModels: string[];
  parentCompany: string;
  parentCompanyBrands: string[];
  parentCompanyNote: string;
}

export interface AerodynamicSpecs {
  dragCoefficientCd: number;
  frontalAreaM2?: number;
  cdA?: number;
  activeAero?: boolean;
  downforceOrAeroNote: string;
}

export interface GovernorLimiterSpecs {
  hasSpeedGovernor: boolean;
  governorLimitKmh: number | null;
  topSpeedUnlimitedKmh?: number | null;
  governorNote: string;
  softLimiterRpm: number | null;
  hardCutRpm: number | null;
  limiterNote: string;
}

export interface EngineDetailedSpec {
  engineFamilyName: string;
  engineGeneration: string;
  valvetrainAndBlock: string;
  compressionRatio: string;
  redlineRpm: number | null;
  powerMeasurement: 'Crank (Flywheel OEM)' | 'Wheel (Dyno WHP)';
  crankKw: number;
  crankHp: number;
  wheelKw: number;
  wheelHp: number;
  drivetrainLossPct: number;
  measurementNote: string;
}

export interface AwdPowerSplitMode {
  mode: string;
  splitLabel: string;
  note: string;
}

export interface DrivetrainHardwareSpec {
  awdPowerSplits?: AwdPowerSplitMode[];
  differentialType: string;
  hasLockingDiff: boolean;
  lockingDiffDetail: string;
  hasLsd: boolean;
  lsdDetail: string;
  parkingBrakeType:
    | 'Electronic (EPB + Auto-Hold)'
    | 'Manual Cable Handbrake Lever'
    | 'Rear Foot Brake / Paddock Stand';
  hasDriftBrake: boolean;
  driftBrakeDetail: string;
}

export interface SuspensionSpec {
  frontSuspension: string;
  rearSuspension: string;
  hasActiveSuspension: boolean;
  activeSuspensionSystem?: string;
  suspensionNote: string;
}

export interface GroundClearanceAndOffroadSpec {
  groundClearanceMm: number;
  maxGroundClearanceMm?: number;
  groundClearanceNote: string;
  isOffroadCapable: boolean;
  approachAngleDeg?: number;
  departureAngleDeg?: number;
  breakoverAngleDeg?: number;
  wadingDepthMm?: number;
  offroadGeometryNote?: string;
}

export interface SharedPlatformRecall {
  campaignId: string;
  platformCode: string;
  affectedSiblings: string[];
  date: string;
  component: string;
  summary: string;
  remedy: string;
  severity: 'Safety Critical' | 'Advisory';
  status: 'Active' | 'Resolved';
}

export interface SaComplianceMeta {
  doors: number;
  seats: number;
  theftRiskTier: 'Low' | 'Moderate' | 'High' | 'Very High';
  licensingClass: 'Light Motor Vehicle' | 'Motorcycle';
}

export interface VehicleListing {
  id: string;
  brand: string;
  model: string;
  generation: string;
  productionStartYear: number;
  productionEndYear: number;
  year: number;
  category: VehicleCategory;
  bodyStyle: BodyStyle;
  listingType: ListingType;
  imageUrl: string;
  galleryImages: VehicleGalleryImage[];
  dealerLocation: string;
  mileageKm: number;
  specialNote?: string;
  // Verified public source provenance
  sourceUrl: string;
  verifiedAt: string;
  dateIntroduced?: string | null;
  doors?: number | null;
  basePriceCents: bigint;
  basePriceZar: number;
  specialPriceZar?: number;
  // Core mechanical & powertrain specs
  powertrainType: PowertrainType;
  engineCode: string;
  engineCapacityCc: number | null;
  engineLayout: string;
  aspiration: string;
  fuelType: FuelType;
  powerKw: number;
  powerHp: number;
  torqueNm: number;
  drivetrain: string;
  gearbox: string;
  fuelEconomyL100km: number | null;
  energyConsumptionKwh100km?: number | null;
  batteryCapacityKwh?: number | null;
  claimedRangeKm: number | null;
  electricOnlyRangeKm?: number | null;
  // SA ownership, tyres, addons, sales & platform lineage
  warranty: string;
  servicePlan: string;
  maintenancePlan: string;
  serviceSchedule: ServiceIntervalProfile;
  monthlySales: MonthlySalesMetric;
  platformInfo: VehiclePlatformInfo;
  trendingRank?: number;
  trendingReason?: string;
  resaleRetention3YrPct: number;
  stockTyres: StockTyreSpec;
  trimTyreProfiles?: TrimTyreComparisonProfile[];
  addons: VehicleAddonOption[];
  ownershipCosts: OwnershipCostProfile;
  // Everyday vs Enthusiast summaries
  everydaySummary: string;
  everydayPros: string[];
  everydayCons: string[];
  reliabilityRating: number; // out of 5.0
  reliabilityNote: string;
  // Performance, Brakes, Aerodynamics & Limiters (null when not stated by OEM source)
  performance: {
    zeroTo100Sec: number | null;
    zeroTo200Sec?: number | null;
    quarterMileSec: number | null;
    quarterMileTrapKmh: number | null;
    topSpeedKmh: number | null;
    kerbWeightKg: number | null;
  };
  aerodynamics?: AerodynamicSpecs;
  governorAndLimiter?: GovernorLimiterSpecs;
  engineSpec?: EngineDetailedSpec;
  drivetrainHardware?: DrivetrainHardwareSpec;
  suspensionSpec?: SuspensionSpec;
  groundClearanceSpec?: GroundClearanceAndOffroadSpec;
  sharedPlatformRecalls?: SharedPlatformRecall[];
  saComplianceMeta?: SaComplianceMeta;
  brakes: BrakeSpecification | null;
  nurburgring: NurburgringData | null;
  torquePowerCurve: TorquePowerPoint[];
  aftermarketSupport: AftermarketSupport;
  modifiedBuild?: ModifiedBuildSpec;
  // Safety, recalls & issues
  safetySA: SafetyRatingSA;
  recalls: RecallNotice[];
  commonIssues: OwnerCommonIssue[];
  // Market sentiment & social media reviews
  marketSentiment: MarketSentiment;
  reviewLinks: SocialReviewLink[];
  // Community rating & dealership feed metadata
  userRating?: number;
  userReviewCount?: number;
  listingOrigin?: 'curated' | 'dealership-feed' | 'dealership-url';
  dealershipName?: string;
  dealershipPageUrl?: string;
  dealershipSyncedAt?: string;
  // All trim levels for this model
  trims: VehicleTrim[];
}

export interface VinDecodeResult {
  valid: boolean;
  vin: string;
  wmi: string;
  vds: string;
  vis: string;
  yearChar: string;
  year: number | null;
  manufacturer: string;
  plantOrigin: string;
  matchedVehicle: VehicleListing | null;
  matchedTrim: VehicleTrim | null;
  matchConfidence: 'exact-trim' | 'model-year' | 'brand-fallback' | 'none';
  error?: string;
}

export interface ServiceReminderItem {
  cycleNumber: number;
  serviceType: 'Minor' | 'Standard' | 'Major' | 'Inspection';
  dueDateIso: string;
  dueDateFormatted: string;
  dueOdometerKm: number;
  daysFromReference: number;
  kmRemaining: number;
  limitingFactor: 'mileage' | 'time';
  coveredByServicePlan: boolean;
  estimatedCostZar: number;
  tasksSummary: string;
}

export interface ServiceReminderSchedule {
  annualKmUsed: number;
  currentOdometerKm: number;
  lastServiceDateIso: string;
  lastServiceOdometerKm: number;
  urgency: 'overdue' | 'due-soon' | 'upcoming' | 'scheduled';
  urgencyLabel: string;
  nextService: ServiceReminderItem;
  upcomingCycles: ServiceReminderItem[];
}

export interface HistoricalModel {
  id: string;
  brand: string;
  model: string;
  generation: string;
  yearsSoldSA: string;
  category: VehicleCategory;
  bodyStyle: BodyStyle;
  engineCode: string;
  engineCapacityCc: number;
  powerKw: number;
  powerHp: number;
  torqueNm: number;
  gearbox: string;
  drivetrain: string;
  zeroTo100Sec: number;
  quarterMileSec?: number;
  nurburgringLapTime?: string;
  saLaunchPriceZar: number;
  currentMarketAvgZar: number;
  collectibilityNote: string;
  knownMechanicalWatchouts: string[];
}

export interface TimelineMilestoneNode {
  id: string;
  year: number;
  endYear?: number;
  generationCode: string;
  title: string;
  milestoneType: 'new-generation' | 'facelift';
  engineSummary: string;
  powerKw: number;
  torqueNm: number;
  saLaunchPriceZar: number;
  currentAvgZar: number;
  highlights: string[];
  faceliftChanges?: string;
  linkedArchiveId?: string;
}

export interface NameplateTimeline {
  id: string;
  brand: string;
  nameplate: string;
  category: VehicleCategory;
  spanSummary: string;
  saHeritageNote: string;
  nodes: TimelineMilestoneNode[];
}

export interface BrandProfile {
  brand: string;
  parentCompany: string;
  country: string;
  saDealerCount: number;
  localAssembly: boolean;
  assemblyPlant?: string;
  avgWarranty: string;
  partsAvailabilityScore: number; // out of 10
  reliabilityIndex: number; // out of 5.0
  avgResaleRetention3YrPct: number;
  avgSafetyStars: number;
  aftermarketEcosystem: 'Extensive' | 'Strong' | 'Moderate' | 'Specialist';
  summarySA: string;
}

export type FriendArchetype =
  | 'first-time-buyer'
  | 'daily-commuter'
  | 'family-tourer'
  | 'bakkie-overland'
  | 'track-enthusiast'
  | 'two-wheel-rider';

export interface FriendRecommendationRecord {
  id: string;
  vehicleId: string;
  friendName: string;
  archetype: FriendArchetype;
  friendBudgetZar: number;
  personalNote: string;
  createdAtIso: string;
}

export type GarageMilestonePhase =
  | 'phase-1-foundation'
  | 'phase-2-expansion'
  | 'phase-3-north-star';

export type GarageMilestoneStatus =
  | 'owned'
  | 'saving'
  | 'test-driving'
  | 'planned';

export interface DreamGarageMilestone {
  id: string;
  vehicleId: string;
  phase: GarageMilestonePhase;
  targetYear: number;
  status: GarageMilestoneStatus;
  allocatedSavedZar: number;
  roleInGarage: string;
  notes: string;
}

export interface DreamGarageRoadmap {
  northStarTitle: string;
  northStarStatement: string;
  targetCompletionYear: number;
  monthlyContributionZar: number;
  milestones: DreamGarageMilestone[];
}

export type WillingnessToSellStatus =
  | 'not-for-sale'
  | 'open-to-offers'
  | 'actively-selling';

export interface OwnedGarageCar {
  id: string;
  vehicleId: string;
  trimId?: string;
  nickname?: string;
  modelYear: number;
  purchasePriceZar: number;
  currentMileageKm: number;
  condition: 'concours' | 'excellent' | 'good' | 'fair';
  serviceHistory: 'full-agent' | 'specialist' | 'partial';
  willingnessToSell: WillingnessToSellStatus;
  askingPriceZar?: number;
  sellNotes?: string;
  addedAtIso: string;
}


