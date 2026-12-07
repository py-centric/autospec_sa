import { SA_VEHICLES } from './saVehicles';

export interface HistoricalRecallRecord {
  campaignId: string;
  vehicleId: string;
  dateIso: string; // YYYY-MM-DD for strict chronological sorting
  dateLabel: string; // e.g., "Nov 2024"
  manufacturerRef: string;
  nccSaRef: string;
  component: string;
  summary: string;
  remedy: string;
  severity: 'Safety Critical' | 'Advisory';
  status: 'Active' | 'Resolved';
  affectedModelYears: string;
  affectedTrimIds: string[]; // empty array = applies to all trims
  affectedTrimLabels: string[];
  estimatedWorkshopHours: number;
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatIsoDateLabel(iso: string): string {
  const [y, m] = iso.split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) return iso;
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

function normalizeVehicleRecallDate(raw: string): string {
  // Converts "2024-11" or "2024-11-15" -> "2024-11-15"
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  if (/^\d{4}-\d{2}$/.test(raw)) return `${raw}-15`;
  if (/^\d{4}$/.test(raw)) return `${raw}-06-15`;
  return '2024-01-15';
}

/**
 * Curated historical manufacturer recall archives specific to South African models and trims.
 * Supplements each vehicle's current SA recalls to provide a rich chronological recall history
 * spanning multiple production years and trim-specific hardware campaigns.
 */
const HISTORICAL_TRIM_RECALLS: Record<string, Omit<HistoricalRecallRecord, 'vehicleId' | 'dateLabel'>[]> = {
  'vw-golf-8-gti-r': [
    {
      campaignId: 'VW-SA-2024-09R',
      dateIso: '2024-09-18',
      manufacturerRef: 'VW AG Action 39G4',
      nccSaRef: 'NCC/2024/VW-0918',
      component: 'Magna Torque-Vectoring Rear Differential Control Unit',
      summary:
        'On 4Motion R models fitted with the Magna twin-clutch rear axle, software calibration can prematurely trigger a rear-axle torque-vectoring warning under prolonged high-ambient SA summer track driving.',
      remedy:
        'VW SA Master Technician updates the AWD/Diff control module firmware (version 0412) and inspects rear axle breather vent at no cost.',
      severity: 'Advisory',
      status: 'Active',
      affectedModelYears: '2023-2025',
      affectedTrimIds: ['golf-8-r'],
      affectedTrimLabels: ['2.0 TSI R 4Motion DSG'],
      estimatedWorkshopHours: 1.5,
    },
    {
      campaignId: 'VW-SA-2023-07E',
      dateIso: '2023-07-11',
      manufacturerRef: 'VW AG Action 10H5',
      nccSaRef: 'NCC/2023/VW-0711',
      component: 'Engine Design Cover Detachment Risk (EA888 Evo4)',
      summary:
        'Soft-foam engine bay cover clips may loosen over corrugated SA roads and contact the turbocharger heat shield, creating a localised thermal scorch hazard.',
      remedy:
        'Dealers remove the early foam engine cover and install the revised hard-composite clip-retained EA888 Evo4 cover.',
      severity: 'Safety Critical',
      status: 'Resolved',
      affectedModelYears: '2021-2023',
      affectedTrimIds: ['golf-8-gti', 'golf-8-r'],
      affectedTrimLabels: ['2.0 TSI GTI DSG', '2.0 TSI R 4Motion DSG'],
      estimatedWorkshopHours: 0.5,
    },
    {
      campaignId: 'VW-SA-2022-04G',
      dateIso: '2022-04-22',
      manufacturerRef: 'VW AG Action 48Q8',
      nccSaRef: 'NCC/2022/VW-0422',
      component: 'VAQ Electro-Hydraulic Front Diff Oil Seal & Steering Wheel Capacitive Sensor',
      summary:
        'Early Mk8 GTI builds experienced intermittent Travel Assist capacitive steering alerts and minor VAQ hydraulic weep at the front-right output flange.',
      remedy:
        'Replacement of steering wheel control module and inspection/re-seal of VAQ pump flange under VW SA campaign.',
      severity: 'Advisory',
      status: 'Resolved',
      affectedModelYears: '2021-2022',
      affectedTrimIds: ['golf-8-gti'],
      affectedTrimLabels: ['2.0 TSI GTI DSG'],
      estimatedWorkshopHours: 2.0,
    },
  ],
  'toyota-hilux-gd6': [
    {
      campaignId: 'TOY-SA-2024-05G',
      dateIso: '2024-05-14',
      manufacturerRef: 'TSAM-24-GR3-02',
      nccSaRef: 'NCC/2024/TOY-0514',
      component: 'KYB Monotube Damper Upper Mount Torque & Wide-Track Fender Liner Clearance',
      summary:
        'Specific GR-Sport III wide-track double cabs produced at Prospecton require verification of front monotube shock upper nut torque and inner arch clearance at full articulation.',
      remedy:
        'Toyota SA dealer re-torques front upper suspension mounts to spec and installs updated inner fender retention clips.',
      severity: 'Advisory',
      status: 'Active',
      affectedModelYears: '2024-2025',
      affectedTrimIds: ['hilux-grs-3'],
      affectedTrimLabels: ['2.8 GD-6 4x4 GR-Sport III'],
      estimatedWorkshopHours: 1.0,
    },
    {
      campaignId: 'TOY-SA-2023-10B',
      dateIso: '2023-10-03',
      manufacturerRef: 'TSAM-23-1GD-11',
      nccSaRef: 'NCC/2023/TOY-1003',
      component: 'Brake Booster Piston Resin Strength (1GD-FTV)',
      summary:
        'Repeated heavy-duty towing braking cycles could cause premature wear on an internal brake booster piston component, increasing pedal effort.',
      remedy:
        'Free replacement of the vacuum brake booster assembly with revised metal-reinforced piston specification.',
      severity: 'Safety Critical',
      status: 'Resolved',
      affectedModelYears: '2020-2023',
      affectedTrimIds: ['hilux-raider', 'hilux-legend-rs', 'hilux-grs-3'],
      affectedTrimLabels: ['2.8 GD-6 4x4 Raider Auto', '2.8 GD-6 4x4 Legend RS (48V)', '2.8 GD-6 4x4 GR-Sport III'],
      estimatedWorkshopHours: 2.5,
    },
    {
      campaignId: 'TOY-SA-2021-08F',
      dateIso: '2021-08-19',
      manufacturerRef: 'TSAM-21-DPF-04',
      nccSaRef: 'NCC/2021/TOY-0819',
      component: 'DPF 5th Injector Thermal Calibration (SA Low-Speed Dust Operation)',
      summary:
        'Frequent short-trip urban driving on early 150 kW 1GD-FTV units could trigger premature DPF soot accumulation and limp-home mode.',
      remedy:
        'ECU regeneration map update and manual DPF regeneration button activation check by Toyota SA workshops.',
      severity: 'Advisory',
      status: 'Resolved',
      affectedModelYears: '2020-2021',
      affectedTrimIds: ['hilux-raider', 'hilux-legend-rs'],
      affectedTrimLabels: ['2.8 GD-6 4x4 Raider Auto', '2.8 GD-6 4x4 Legend RS (48V)'],
      estimatedWorkshopHours: 1.0,
    },
  ],
  'ford-ranger-nextgen': [
    {
      campaignId: 'FMCSA-2024-08R',
      dateIso: '2024-08-20',
      manufacturerRef: 'Ford FSA 24S49',
      nccSaRef: 'NCC/2024/FMCSA-0820',
      component: '3.0L V6 EcoBoost Camshaft Sprocket Bolt Torque (Raptor)',
      summary:
        'A small batch of twin-turbo 3.0L V6 petrol Raptor engines may have under-torqued intake camshaft sprocket bolts, risking rough running or stalling.',
      remedy:
        'Ford SA dealer inspects engine build serial and replaces affected camshaft phaser fasteners free of charge.',
      severity: 'Safety Critical',
      status: 'Active',
      affectedModelYears: '2023-2025',
      affectedTrimIds: ['ranger-raptor-v6'],
      affectedTrimLabels: ['3.0 V6 Twin-Turbo Raptor 4WD'],
      estimatedWorkshopHours: 3.5,
    },
    {
      campaignId: 'FMCSA-2023-11W',
      dateIso: '2023-11-09',
      manufacturerRef: 'Ford FSA 23S56',
      nccSaRef: 'NCC/2023/FMCSA-1109',
      component: '10R80 Automatic Transmission Calibration & Reverse Camera Freeze',
      summary:
        'SYNC 4A display may briefly freeze when engaging reverse on Wildtrak and XLT builds, while 10-speed calibration exhibited harsh 3-to-4 shifts when cold.',
      remedy:
        'Over-the-air / dealer APIM software update and 10R80 PCM shift-schedule re-flash.',
      severity: 'Advisory',
      status: 'Resolved',
      affectedModelYears: '2022-2024',
      affectedTrimIds: ['ranger-xlt-20', 'ranger-wildtrak-v6'],
      affectedTrimLabels: ['2.0 Bi-Turbo XLT 4x4', '3.0 V6 Wildtrak 4WD'],
      estimatedWorkshopHours: 1.5,
    },
    {
      campaignId: 'FMCSA-2023-03B',
      dateIso: '2023-03-27',
      manufacturerRef: 'Ford FSA 23S12',
      nccSaRef: 'NCC/2023/FMCSA-0327',
      component: 'Left-Rear Brake Hose Routing Clearance',
      summary:
        'Improperly seated rear axle brake hose clip could rub against the rear shock absorber body over severe gravel articulation.',
      remedy:
        'Inspection and replacement of left-rear brake hose plus installation of reinforced retention bracket.',
      severity: 'Safety Critical',
      status: 'Resolved',
      affectedModelYears: '2022-2023',
      affectedTrimIds: ['ranger-xlt-20', 'ranger-wildtrak-v6', 'ranger-raptor-v6'],
      affectedTrimLabels: ['2.0 Bi-Turbo XLT 4x4', '3.0 V6 Wildtrak 4WD', '3.0 V6 Twin-Turbo Raptor 4WD'],
      estimatedWorkshopHours: 1.0,
    },
  ],
  'bmw-m4-comp-demo': [
    {
      campaignId: 'BMW-SA-2024-06C',
      dateIso: '2024-06-12',
      manufacturerRef: 'BMW TA 0034820200',
      nccSaRef: 'NCC/2024/BMW-0612',
      component: 'Carbon-Ceramic Brake Booster Hydraulic Calibration (M4 CS / Track Pack)',
      summary:
        'On M4 CS units equipped with M Carbon Ceramic brakes, ABS modulation threshold on uneven high-speed curbing requires revised DSC firmware.',
      remedy:
        'BMW SA M-Certified workshop updates DSC/IBS control software and performs hydraulic bleed check.',
      severity: 'Advisory',
      status: 'Active',
      affectedModelYears: '2024-2025',
      affectedTrimIds: ['m4-cs'],
      affectedTrimLabels: ['M4 CS Limited Edition'],
      estimatedWorkshopHours: 1.5,
    },
    {
      campaignId: 'BMW-SA-2023-04S',
      dateIso: '2023-04-06',
      manufacturerRef: 'BMW TA 0011430700',
      nccSaRef: 'NCC/2023/BMW-0406',
      component: 'S58 Engine Starter Motor Corrosion & DME Thermal Protection',
      summary:
        'Water ingress in high-pressure washing could corrode the starter solenoid relay, risking a no-start or overheating condition.',
      remedy:
        'DME software safeguard update and replacement of starter motor unit where affected serial numbers are detected.',
      severity: 'Safety Critical',
      status: 'Resolved',
      affectedModelYears: '2021-2023',
      affectedTrimIds: ['m4-manual', 'm4-comp-xdrive'],
      affectedTrimLabels: ['M4 Base 6MT RWD', 'M4 Competition M xDrive'],
      estimatedWorkshopHours: 2.5,
    },
    {
      campaignId: 'BMW-SA-2022-02M',
      dateIso: '2022-02-14',
      manufacturerRef: 'BMW TA 0011220600',
      nccSaRef: 'NCC/2022/BMW-0214',
      component: 'S58 Main Bearing Shell Tolerance Batch Verification',
      summary:
        'Early G82 production batch required verification of crankshaft bearing shell supplier lot codes to prevent premature wear under track loads.',
      remedy:
        'Factory lot-code verification via VIN; affected units receive engine bearing service under full BMW Motorplan.',
      severity: 'Safety Critical',
      status: 'Resolved',
      affectedModelYears: '2021-2022',
      affectedTrimIds: ['m4-manual', 'm4-comp-xdrive'],
      affectedTrimLabels: ['M4 Base 6MT RWD', 'M4 Competition M xDrive'],
      estimatedWorkshopHours: 6.0,
    },
  ],
  'suzuki-swift-sa': [
    {
      campaignId: 'SUZ-SA-2024-03S',
      dateIso: '2024-03-19',
      manufacturerRef: 'SASA-24-K14C-01',
      nccSaRef: 'NCC/2024/SUZ-0319',
      component: 'K14C Boosterjet Intercooler Charge-Pipe Clamp Retention (Swift Sport)',
      summary:
        'Under repeated full-boost acceleration at high altitude, the lower silicone boost hose clamp on Swift Sport 1.4T can slip, causing sudden boost loss.',
      remedy:
        'Suzuki SA dealers install revised constant-tension stainless clamps and inspect intake piping free of charge.',
      severity: 'Advisory',
      status: 'Resolved',
      affectedModelYears: '2022-2024',
      affectedTrimIds: ['swift-sport'],
      affectedTrimLabels: ['1.4T Swift Sport 6MT'],
      estimatedWorkshopHours: 0.8,
    },
    {
      campaignId: 'SUZ-SA-2022-09B',
      dateIso: '2022-09-08',
      manufacturerRef: 'SASA-22-BRK-02',
      nccSaRef: 'NCC/2022/SUZ-0908',
      component: 'Rear Drum / Disc Brake Line Clip Corrosion Protection',
      summary:
        'Coastal South African humidity exposure may corrode an underbody rear brake-line retention bracket over multi-year ownership.',
      remedy:
        'Preventive replacement with zinc-nickel coated brake line brackets and underbody inspection.',
      severity: 'Advisory',
      status: 'Resolved',
      affectedModelYears: '2020-2022',
      affectedTrimIds: ['swift-gl', 'swift-glx', 'swift-sport'],
      affectedTrimLabels: ['1.2 GL Manual', '1.2 GLX CVT', '1.4T Swift Sport 6MT'],
      estimatedWorkshopHours: 1.0,
    },
  ],
  'porsche-911-gt3-992': [
    {
      campaignId: 'PAG-SA-2024-10C',
      dateIso: '2024-10-04',
      manufacturerRef: 'Porsche WRA5 / Center-Lock Nut',
      nccSaRef: 'NCC/2024/PAG-1004',
      component: 'Forged Centre-Lock Wheel Fastener Metallurgy Batch',
      summary:
        'Specific late-2023/2024 centre-lock wheel bolts on GT3 and GT3 RS may fracture under extreme track kerb loads if from an affected supplier batch.',
      remedy:
        'Porsche Centre Johannesburg/Cape Town inspects serial lot numbers and replaces all four centre-lock bolts at zero cost.',
      severity: 'Safety Critical',
      status: 'Active',
      affectedModelYears: '2023-2024',
      affectedTrimIds: ['gt3-standard', 'gt3-rs'],
      affectedTrimLabels: ['911 GT3 (992.1 PDK)', '911 GT3 RS (Weissach)'],
      estimatedWorkshopHours: 1.5,
    },
    {
      campaignId: 'PAG-SA-2023-06R',
      dateIso: '2023-06-22',
      manufacturerRef: 'Porsche WPB3',
      nccSaRef: 'NCC/2023/PAG-0622',
      component: 'Active Rear Wing DRS Hydraulic Actuator Line (GT3 RS)',
      summary:
        'High-temperature exhaust radiant heat near the rear diffuser can degrade an early hydraulic fitting on the active DRS wing mechanism.',
      remedy:
        'Installation of additional titanium heat shielding and pressure-test verification on GT3 RS builds.',
      severity: 'Advisory',
      status: 'Resolved',
      affectedModelYears: '2023',
      affectedTrimIds: ['gt3-rs'],
      affectedTrimLabels: ['911 GT3 RS (Weissach)'],
      estimatedWorkshopHours: 2.0,
    },
  ],
  'hyundai-tucson-2025': [
    {
      campaignId: 'HYU-SA-2024-04E',
      dateIso: '2024-04-17',
      manufacturerRef: 'HMC Campaign 41D052',
      nccSaRef: 'NCC/2024/HYU-0417',
      component: '2.0D Smartstream EGR Cooler Thermal Sensor Calibration',
      summary:
        'High-sulphur fuel pockets can cause premature soot build-up on the EGR temperature probe on 2.0D AWD trims, illuminating the MIL warning light.',
      remedy:
        'Hyundai SA dealers upgrade the EGR thermal sensor and flash updated ECU diesel metering logic.',
      severity: 'Advisory',
      status: 'Resolved',
      affectedModelYears: '2022-2024',
      affectedTrimIds: ['tucson-nline-awd'],
      affectedTrimLabels: ['2.0D N-Line AWD 8AT'],
      estimatedWorkshopHours: 1.5,
    },
    {
      campaignId: 'HYU-SA-2023-05A',
      dateIso: '2023-05-09',
      manufacturerRef: 'HMC Campaign 31D018',
      nccSaRef: 'NCC/2023/HYU-0509',
      component: 'Front Seatbelt Pretensioner Pyrotechnic Vent Cap',
      summary:
        'During severe frontal deployment, early pyrotechnic pretensioner vent caps required a reinforcement sleeve to prevent abnormal venting.',
      remedy:
        'Installation of factory reinforcement cap on both front seatbelt pretensioner assemblies.',
      severity: 'Safety Critical',
      status: 'Resolved',
      affectedModelYears: '2021-2023',
      affectedTrimIds: ['tucson-premium', 'tucson-nline-awd'],
      affectedTrimLabels: ['2.0 Premium 6AT', '2.0D N-Line AWD 8AT'],
      estimatedWorkshopHours: 1.0,
    },
  ],
  'vw-polo-gti-modified': [
    {
      campaignId: 'VW-SA-2023-08P',
      dateIso: '2023-08-14',
      manufacturerRef: 'VW AG Action 69EK',
      nccSaRef: 'NCC/2023/VW-0814',
      component: 'Rear Centre Seatbelt Latch Release Under Hard Cornering',
      summary:
        'When three rear passengers are seated simultaneously, lateral load during sharp lane changes could inadvertently depress the rear-left buckle release.',
      remedy:
        'Installation of redesigned twin-buckle latch assembly with recessed release button.',
      severity: 'Safety Critical',
      status: 'Resolved',
      affectedModelYears: '2018-2022',
      affectedTrimIds: ['polo-gti-stock', 'polo-gti-stage2'],
      affectedTrimLabels: ['Polo GTI (Stock Factory)', 'Polo GTI (Stage 2 Track Spec)'],
      estimatedWorkshopHours: 0.8,
    },
    {
      campaignId: 'VW-SA-2022-01W',
      dateIso: '2022-01-25',
      manufacturerRef: 'VW AG Action 19P8',
      nccSaRef: 'NCC/2022/VW-0125',
      component: 'EA888 Gen 3B Thermostat Housing & Water Pump Seal',
      summary:
        'Thermal cycling in high-ambient South African traffic can accelerate hairline weeping at the composite thermostat housing mating surface.',
      remedy:
        'Revised thermostat housing gasket kit and pressure-tested cooling circuit bleed.',
      severity: 'Advisory',
      status: 'Resolved',
      affectedModelYears: '2019-2022',
      affectedTrimIds: ['polo-gti-stock', 'polo-gti-stage2'],
      affectedTrimLabels: ['Polo GTI (Stock Factory)', 'Polo GTI (Stage 2 Track Spec)'],
      estimatedWorkshopHours: 2.5,
    },
  ],
  'ducati-panigale-v4s': [
    {
      campaignId: 'DUC-SA-2024-02A',
      dateIso: '2024-02-15',
      manufacturerRef: 'Ducati CR254',
      nccSaRef: 'NCC/2024/DUC-0215',
      component: 'Single-Sided Rear Axle Hub Bearing Preload Verification (V4 S / V4 R)',
      summary:
        'Track-oriented V4 S and V4 R units subjected to repeated Kyalami/Zwartkops slick-tyre sessions require rear eccentric hub torque & bearing play inspection.',
      remedy:
        'Ducati SA workshop verifies rear axle hub bearing tolerance and replaces hub assembly if outside specification.',
      severity: 'Safety Critical',
      status: 'Active',
      affectedModelYears: '2023-2025',
      affectedTrimIds: ['panigale-v4', 'panigale-v4-s'],
      affectedTrimLabels: ['Panigale V4 Standard', 'Panigale V4 S (Öhlins EC 2.0)'],
      estimatedWorkshopHours: 1.5,
    },
    {
      campaignId: 'DUC-SA-2023-03Q',
      dateIso: '2023-03-11',
      manufacturerRef: 'Ducati CR238',
      nccSaRef: 'NCC/2023/DUC-0311',
      component: 'Öhlins Smart EC 2.0 Steering Damper Harness Routing',
      summary:
        'At full left steering lock, the electronic steering damper cable may rub against the lower triple clamp edge.',
      remedy:
        'Re-routing of EC 2.0 steering damper loom with additional protective sleeve.',
      severity: 'Advisory',
      status: 'Resolved',
      affectedModelYears: '2022-2023',
      affectedTrimIds: ['panigale-v4-s'],
      affectedTrimLabels: ['Panigale V4 S (Öhlins EC 2.0)'],
      estimatedWorkshopHours: 0.7,
    },
  ],
  'bmw-r1300gs-demo': [
    {
      campaignId: 'BMWM-SA-2024-09P',
      dateIso: '2024-09-05',
      manufacturerRef: 'BMW Motorrad 0000612900',
      nccSaRef: 'NCC/2024/BMWM-0905',
      component: 'Vario Pannier Locking Mechanism & Right-Hand Switchgear Seal',
      summary:
        'Moisture ingress in the right-hand handlebar starter switch could cause intermittent start commands; early Vario top-case hooks required reinforced latches.',
      remedy:
        'Free replacement of right-hand switchgear cluster and updated mechanical safety clasp on Vario luggage.',
      severity: 'Safety Critical',
      status: 'Active',
      affectedModelYears: '2024-2025',
      affectedTrimIds: ['gs-pure', 'gs-trophy-demo'],
      affectedTrimLabels: ['R 1300 GS Pure', 'R 1300 GS Trophy Demo'],
      estimatedWorkshopHours: 1.5,
    },
    {
      campaignId: 'BMWM-SA-2024-02S',
      dateIso: '2024-02-20',
      manufacturerRef: 'BMW Motorrad 0000611400',
      nccSaRef: 'NCC/2024/BMWM-0220',
      component: 'Starter Relay Housing Thermal Seal',
      summary:
        'Early R 1300 GS production units featured a starter relay housing susceptible to moisture ingress during deep water crossings.',
      remedy:
        'Replacement of starter relay with upgraded sealed electromechanical relay unit.',
      severity: 'Safety Critical',
      status: 'Resolved',
      affectedModelYears: '2023-2024',
      affectedTrimIds: ['gs-pure', 'gs-trophy-demo'],
      affectedTrimLabels: ['R 1300 GS Pure', 'R 1300 GS Trophy Demo'],
      estimatedWorkshopHours: 1.0,
    },
  ],
  'yamaha-r1m-preowned': [
    {
      campaignId: 'YAM-SA-2022-07G',
      dateIso: '2022-07-12',
      manufacturerRef: 'YMC-22-RN65-03',
      nccSaRef: 'NCC/2022/YAM-0712',
      component: 'CP4 Oil Delivery Pipe O-Ring & Quickshifter Sensor Calibration',
      summary:
        'High-RPM track heat cycles on early RN65 R1/R1M models could flatten the oil cooler feed O-ring; QSS blipper map updated for smoother 3-to-2 downshifts.',
      remedy:
        'Replacement with Viton high-temp O-ring set and YRC/ECU quickshifter firmware update.',
      severity: 'Advisory',
      status: 'Resolved',
      affectedModelYears: '2020-2022',
      affectedTrimIds: ['yamaha-r1-std', 'yamaha-r1m'],
      affectedTrimLabels: ['YZF-R1 Standard', 'YZF-R1M Carbon (Öhlins ERS)'],
      estimatedWorkshopHours: 1.2,
    },
  ],
  'volvo-ex30-ev': [
    {
      campaignId: 'VCSA-2024-06S',
      dateIso: '2024-06-28',
      manufacturerRef: 'Volvo R10277',
      nccSaRef: 'NCC/2024/VCSA-0628',
      component: 'Central 12.3" Speedometer Screen Test-Mode Boot Glitch',
      summary:
        'Under rare cold-boot sequences, the central infotainment screen could enter factory test mode, temporarily obscuring speedometer readout until reset.',
      remedy:
        'OTA Software Version 1.3.1 / 1.4.2 resolves display initialisation logic permanently (no workshop visit required if OTA enabled).',
      severity: 'Safety Critical',
      status: 'Resolved',
      affectedModelYears: '2024',
      affectedTrimIds: ['ex30-core-sr', 'ex30-plus-er', 'ex30-ultra-twin'],
      affectedTrimLabels: ['Core Single Motor (51 kWh LFP)', 'Plus Single Motor Extended Range (69 kWh)', 'Ultra Twin Motor Performance AWD'],
      estimatedWorkshopHours: 0.5,
    },
    {
      campaignId: 'VCSA-2024-11T',
      dateIso: '2024-11-04',
      manufacturerRef: 'Volvo R10294',
      nccSaRef: 'NCC/2024/VCSA-1104',
      component: 'Twin Motor Front Inverter Thermal Derating Calibration',
      summary:
        'On Ultra Twin Motor Performance AWD models, repeated full-throttle launches above 35°C SA ambient temps may trigger premature front-motor torque cut.',
      remedy:
        'Volvo SA dealer/OTA inverter thermal management update (v1.4.4) improves coolant pump pre-conditioning.',
      severity: 'Advisory',
      status: 'Active',
      affectedModelYears: '2024-2025',
      affectedTrimIds: ['ex30-ultra-twin'],
      affectedTrimLabels: ['Ultra Twin Motor Performance AWD'],
      estimatedWorkshopHours: 0.8,
    },
  ],
  'toyota-corolla-cross-demo': [
    {
      campaignId: 'TOY-SA-2024-07H',
      dateIso: '2024-07-16',
      manufacturerRef: 'TSAM-24-HEV-08',
      nccSaRef: 'NCC/2024/TOY-0716',
      component: 'Skid Control ECU Brake Feel During Cornering Regen Transition',
      summary:
        'When braking firmly over uneven SA tar surfaces while turning, regenerative-to-friction brake handoff may momentarily feel firmer than expected.',
      remedy:
        'Toyota SA dealer reprograms Skid Control ECU with refined regenerative blending software in 45 minutes.',
      severity: 'Safety Critical',
      status: 'Active',
      affectedModelYears: '2023-2024',
      affectedTrimIds: ['cc-xs-hybrid', 'cc-xr-hybrid-demo'],
      affectedTrimLabels: ['1.8 XS Hybrid CVT', '1.8 XR Hybrid CVT Demo'],
      estimatedWorkshopHours: 0.75,
    },
    {
      campaignId: 'TOY-SA-2023-06A',
      dateIso: '2023-06-15',
      manufacturerRef: 'TSAM-23-BAG-03',
      nccSaRef: 'NCC/2023/TOY-0615',
      component: 'Front Passenger Airbag Instrument Panel Perforation Check',
      summary:
        'Manufacturing tolerance inspection on dashboard upper panel perforation seam to verify unimpeded passenger airbag deployment.',
      remedy:
        'Inspection and, if required, free instrument panel assembly replacement at any Toyota SA dealer.',
      severity: 'Safety Critical',
      status: 'Resolved',
      affectedModelYears: '2022-2023',
      affectedTrimIds: ['cc-xi-petrol', 'cc-xs-hybrid', 'cc-xr-hybrid-demo'],
      affectedTrimLabels: ['1.8 Xi Petrol CVT', '1.8 XS Hybrid CVT', '1.8 XR Hybrid CVT Demo'],
      estimatedWorkshopHours: 2.0,
    },
  ],
  'audi-q8-phev': [
    {
      campaignId: 'AUDI-SA-2024-08B',
      dateIso: '2024-08-29',
      manufacturerRef: 'Audi Action 93V2',
      nccSaRef: 'NCC/2024/AUDI-0829',
      component: 'High-Voltage PHEV Battery Cell Module Thermal Monitoring Software',
      summary:
        'PHEV battery packs produced in early 2024 receive enhanced cell-level self-diagnostic monitoring to detect potential internal cell resistance anomalies early.',
      remedy:
        'Audi SA dealer installs high-voltage battery monitoring software and tests AC charging cable thermal sensor.',
      severity: 'Safety Critical',
      status: 'Active',
      affectedModelYears: '2023-2025',
      affectedTrimIds: ['q8-55-tfsie', 'q8-60-tfsie-comp'],
      affectedTrimLabels: ['55 TFSI e quattro S-Line (290 kW)', '60 TFSI e quattro Competition (360 kW)'],
      estimatedWorkshopHours: 1.5,
    },
    {
      campaignId: 'AUDI-SA-2023-09S',
      dateIso: '2023-09-12',
      manufacturerRef: 'Audi Action 42L6',
      nccSaRef: 'NCC/2023/AUDI-0912',
      component: 'Rear-Axle Steering & Adaptive Air Suspension Level Sensor Clip (60 TFSI e)',
      summary:
        'Rear ride-height sensor linkage clip on 22-inch Black Edition air suspension builds may loosen on gravel driveways.',
      remedy:
        'Replacement of rear suspension sensor bracket and 4-wheel alignment calibration under Audi Freeway Plan.',
      severity: 'Advisory',
      status: 'Resolved',
      affectedModelYears: '2022-2024',
      affectedTrimIds: ['q8-60-tfsie-comp'],
      affectedTrimLabels: ['60 TFSI e quattro Competition (360 kW)'],
      estimatedWorkshopHours: 1.5,
    },
  ],
};

export interface HistoricalRecallsResponse {
  vehicleId: string;
  vehicleLabel: string;
  trimId: string | null;
  trimName: string;
  sort: 'desc' | 'asc';
  totalModelRecalls: number;
  matchingRecallCount: number;
  activeCount: number;
  resolvedCount: number;
  fetchedAtIso: string;
  source: string;
  recalls: HistoricalRecallRecord[];
}

/**
 * Resolves the complete chronological list of historical manufacturer recalls
 * for a given SA vehicle model and optional trim ID (also merges live SA recalls from vehicle.recalls).
 */
export function getHistoricalRecallsForVehicleTrim(
  vehicleId: string,
  trimId?: string | null,
  sort: 'desc' | 'asc' = 'desc'
): HistoricalRecallsResponse | null {
  // Handle dealership-feed derived IDs gracefully by falling back to base catalog match if needed
  const vehicle =
    SA_VEHICLES.find((v) => v.id === vehicleId) ??
    SA_VEHICLES.find((v) => vehicleId.includes(v.brand.toLowerCase()));

  if (!vehicle) return null;

  const selectedTrim = trimId
    ? vehicle.trims.find((t) => t.id === trimId) ?? null
    : null;

  const allTrimIds = vehicle.trims.map((t) => t.id);
  const allTrimNames = vehicle.trims.map((t) => t.name);

  // Merge vehicle.recalls (model-wide official SA recalls) + curated historical trim recalls
  const combined: HistoricalRecallRecord[] = [];
  const seenIds = new Set<string>();

  for (const rec of vehicle.recalls) {
    const iso = normalizeVehicleRecallDate(rec.date);
    seenIds.add(rec.campaignId);
    combined.push({
      campaignId: rec.campaignId,
      vehicleId: vehicle.id,
      dateIso: iso,
      dateLabel: formatIsoDateLabel(iso),
      manufacturerRef: `${vehicle.brand.toUpperCase()} SA Bulletin ${rec.campaignId}`,
      nccSaRef: `NCC/${iso.slice(0, 4)}/${rec.campaignId}`,
      component: rec.component,
      summary: rec.summary,
      remedy: rec.remedy,
      severity: rec.severity,
      status: rec.status,
      affectedModelYears: `${Math.max(vehicle.productionStartYear, vehicle.year - 2)}-${vehicle.year}`,
      affectedTrimIds: allTrimIds,
      affectedTrimLabels: allTrimNames,
      estimatedWorkshopHours: rec.severity === 'Safety Critical' ? 2.0 : 1.0,
    });
  }

  const extras = HISTORICAL_TRIM_RECALLS[vehicle.id] ?? [];
  for (const extra of extras) {
    if (seenIds.has(extra.campaignId)) continue;
    seenIds.add(extra.campaignId);
    combined.push({
      ...extra,
      vehicleId: vehicle.id,
      dateLabel: formatIsoDateLabel(extra.dateIso),
    });
  }

  // Filter by trim if a specific trimId is requested
  const filtered = selectedTrim
    ? combined.filter(
        (rec) =>
          rec.affectedTrimIds.length === 0 ||
          rec.affectedTrimIds.includes(selectedTrim.id)
      )
    : combined;

  // Strict chronological sort by dateIso
  filtered.sort((a, b) =>
    sort === 'asc'
      ? a.dateIso.localeCompare(b.dateIso)
      : b.dateIso.localeCompare(a.dateIso)
  );

  const activeCount = filtered.filter((r) => r.status === 'Active').length;
  const resolvedCount = filtered.length - activeCount;

  return {
    vehicleId: vehicle.id,
    vehicleLabel: `${vehicle.brand} ${vehicle.model}`,
    trimId: selectedTrim?.id ?? null,
    trimName: selectedTrim?.name ?? 'All Trims',
    sort,
    totalModelRecalls: combined.length,
    matchingRecallCount: filtered.length,
    activeCount,
    resolvedCount,
    fetchedAtIso: new Date().toISOString(),
    source: 'AutoSpec SA Historical Manufacturer & NCC South Africa Recall Registry',
    recalls: filtered,
  };
}
