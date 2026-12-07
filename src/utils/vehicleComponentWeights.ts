import { VehicleListing, VehicleTrim } from '../types/vehicle';

export type ComponentWeightCategory =
  | 'Body & Closures'
  | 'Powertrain & Energy'
  | 'Chassis & Unsprung'
  | 'Interior & Cabin';

export type ComponentWeightZone = 'Front' | 'Center' | 'Rear' | 'Unsprung' | 'Distributed';

export interface VehicleComponentWeightItem {
  id: string;
  name: string;
  category: ComponentWeightCategory;
  zone: ComponentWeightZone;
  material: string;
  weightKg: number;
  sharePct: number;
  isUnsprung: boolean;
  lightweightUpgrade?: {
    label: string;
    material: string;
    savingsKg: number;
  };
}

export interface VehicleComponentWeightBreakdown {
  vehicleId: string;
  trimName: string;
  kerbWeightKg: number;
  totalAccountedKg: number;
  sprungMassKg: number;
  unsprungMassKg: number;
  unsprungSharePct: number;
  frontMassKg: number;
  rearMassKg: number;
  categoryTotals: Array<{
    category: ComponentWeightCategory;
    weightKg: number;
    sharePct: number;
  }>;
  items: VehicleComponentWeightItem[];
}

export interface LightweightingSimulationResult {
  baseKerbWeightKg: number;
  totalSavingsKg: number;
  unsprungSavingsKg: number;
  newKerbWeightKg: number;
  baseKwPerTonne: number;
  newKwPerTonne: number;
  kwPerTonneGain: number;
  estimatedZeroTo100DeltaSec: number;
}

interface RawComponentTemplate {
  id: string;
  name: string;
  category: ComponentWeightCategory;
  zone: ComponentWeightZone;
  material: string;
  ratio: number;
  isUnsprung: boolean;
  lightweightUpgrade?: {
    label: string;
    material: string;
    savingsRatio: number;
  };
}

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

function isTwoDoorSportsCoupe(vehicle: VehicleListing): boolean {
  const hay = `${vehicle.bodyStyle} ${vehicle.model}`.toLowerCase();
  return (
    hay.includes('coupe') ||
    hay.includes('911') ||
    hay.includes('m4') ||
    hay.includes('gt3')
  );
}

function isBakkieOrSuv(vehicle: VehicleListing): boolean {
  const hay = `${vehicle.bodyStyle} ${vehicle.model}`.toLowerCase();
  return hay.includes('bakkie') || hay.includes('suv') || hay.includes('4x4');
}

function isPerformanceAluminiumOrCarbon(vehicle: VehicleListing): boolean {
  const hay = `${vehicle.brand} ${vehicle.model}`.toLowerCase();
  return (
    hay.includes('porsche') ||
    hay.includes('bmw m') ||
    hay.includes('audi q8') ||
    hay.includes('gt3')
  );
}

function buildTemplatesForVehicle(vehicle: VehicleListing): RawComponentTemplate[] {
  if (vehicle.category === 'motorbike') {
    const isAdv = vehicle.bodyStyle.toLowerCase().includes('adventure');
    const isSuperbike = vehicle.bodyStyle.toLowerCase().includes('superbike');
    return [
      {
        id: 'engine-gearbox',
        name: 'Engine & 6-Speed Gearbox Assembly',
        category: 'Powertrain & Energy',
        zone: 'Center',
        material: isSuperbike ? 'Die-Cast Magnesium & Aluminium' : 'Cast Aluminium Alloy',
        ratio: 0.285,
        isUnsprung: false,
      },
      {
        id: 'main-frame-swingarm',
        name: 'Main Frame & Rear Swingarm',
        category: 'Chassis & Unsprung',
        zone: 'Center',
        material: isSuperbike ? 'Front Frame Monocoque Aluminium' : 'Sheet-Metal / Tubular Frame',
        ratio: 0.135,
        isUnsprung: false,
      },
      {
        id: 'wheels-tyres',
        name: 'Wheels & Tyres (Front & Rear Pair)',
        category: 'Chassis & Unsprung',
        zone: 'Unsprung',
        material: isSuperbike ? 'Forged Marchesini Aluminium' : 'Cross-Spoke / Cast Alloy',
        ratio: 0.105,
        isUnsprung: true,
        lightweightUpgrade: {
          label: 'BST Carbon-Fibre Wheelset',
          material: 'Autoclave Carbon Fibre',
          savingsRatio: 0.34,
        },
      },
      {
        id: 'front-forks-rear-shock',
        name: 'Front Forks, Triple Clamps & Rear Shock',
        category: 'Chassis & Unsprung',
        zone: 'Unsprung',
        material: 'Anodised Alloy & Electronic Damper',
        ratio: 0.088,
        isUnsprung: true,
      },
      {
        id: 'brakes-rotors',
        name: 'Brake Calipers, Master Cylinder & Discs',
        category: 'Chassis & Unsprung',
        zone: 'Unsprung',
        material: 'Brembo Monobloc Alloy & Stainless Rotors',
        ratio: 0.044,
        isUnsprung: true,
      },
      {
        id: 'fuel-tank-full',
        name: 'Fuel Tank (90% Wet Fill & Pump)',
        category: 'Powertrain & Energy',
        zone: 'Center',
        material: isAdv ? 'Brushed Aluminium Tank + Fuel' : 'Formed Alloy Tank + Fuel',
        ratio: 0.092,
        isUnsprung: false,
      },
      {
        id: 'exhaust-system',
        name: 'Exhaust Headers, Catalytic Converter & Silencer',
        category: 'Powertrain & Energy',
        zone: 'Rear',
        material: 'Stainless Steel & Titanium End-Can',
        ratio: 0.056,
        isUnsprung: false,
        lightweightUpgrade: {
          label: 'Akrapovič Full Titanium System',
          material: 'Grade-5 Titanium',
          savingsRatio: 0.45,
        },
      },
      {
        id: 'fairings-windscreen',
        name: isAdv ? 'Front Beak, Screen & Side Panels' : 'Full Aerodynamic Fairings & Winglets',
        category: 'Body & Closures',
        zone: 'Front',
        material: isSuperbike ? 'ABS Composite & Carbon Winglets' : 'Impact-Resistant Polymer',
        ratio: 0.046,
        isUnsprung: false,
        lightweightUpgrade: {
          label: 'Full Dry-Carbon Bodywork Kit',
          material: 'Pre-Preg Carbon Fibre',
          savingsRatio: 0.38,
        },
      },
      {
        id: 'subframe-seat',
        name: 'Rear Subframe, Rider & Pillion Seat',
        category: 'Interior & Cabin',
        zone: 'Rear',
        material: 'Cast Aluminium Subframe & Foam Saddle',
        ratio: 0.048,
        isUnsprung: false,
      },
      {
        id: 'electronics-battery-fluids',
        name: 'Battery, Wiring Loom, TFT Dash, Coolant & Oil',
        category: 'Interior & Cabin',
        zone: 'Distributed',
        material: 'Lithium/AGM Battery, Copper Loom & Fluids',
        ratio: 0.101,
        isUnsprung: false,
        lightweightUpgrade: {
          label: 'LiFePO4 Race Battery',
          material: 'Lithium Iron Phosphate',
          savingsRatio: 0.18,
        },
      },
    ];
  }

  const isEv = vehicle.powertrainType === 'EV';
  const isPhev = vehicle.powertrainType === 'PHEV';
  const isHev = vehicle.powertrainType === 'HEV';
  const isCoupe = isTwoDoorSportsCoupe(vehicle);
  const isBakkie = vehicle.bodyStyle.toLowerCase().includes('bakkie');
  const isSuvOrBakkie = isBakkieOrSuv(vehicle);
  const isPremiumAlloy = isPerformanceAluminiumOrCarbon(vehicle);
  const isPorscheGt3 = vehicle.model.toLowerCase().includes('gt3');

  const hoodMaterial = isPorscheGt3
    ? 'CFRP Carbon-Fibre Reinforced Polymer'
    : isPremiumAlloy || isEv
    ? 'Stamped Aluminium Alloy'
    : 'Galvanised High-Strength Steel';

  const doorMaterial = isPremiumAlloy
    ? 'Aluminium Skin & Impact Beam'
    : 'Dual-Phase Steel & Side-Impact Beam';

  const roofMaterial = isPorscheGt3
    ? 'Exposed CFRP Carbon Roof'
    : isPremiumAlloy
    ? 'Carbon / Aluminium Roof Panel'
    : 'Laser-Welded Steel Roof Skin';

  if (isEv) {
    return [
      {
        id: 'hv-battery-pack',
        name: 'High-Voltage Traction Battery Pack & Enclosure',
        category: 'Powertrain & Energy',
        zone: 'Center',
        material: 'NMC/LFP Cells in Extruded Aluminium Tray',
        ratio: 0.255,
        isUnsprung: false,
      },
      {
        id: 'biw-chassis',
        name: 'Body-in-White (BIW) Monocoque Safety Cell',
        category: 'Chassis & Unsprung',
        zone: 'Distributed',
        material: 'Boron Hot-Stamped & High-Strength Steel',
        ratio: 0.21,
        isUnsprung: false,
      },
      {
        id: 'electric-drive-units',
        name: 'Electric Drive Motor(s), Inverter & Single-Speed Transmission',
        category: 'Powertrain & Energy',
        zone: 'Rear',
        material: 'Permanent-Magnet Synchronous Unit & SiC Inverter',
        ratio: 0.068,
        isUnsprung: false,
      },
      {
        id: 'hood-frunk',
        name: 'Hood / Bonnet (Front Lid)',
        category: 'Body & Closures',
        zone: 'Front',
        material: hoodMaterial,
        ratio: 0.011,
        isUnsprung: false,
        lightweightUpgrade: {
          label: 'Dry-Carbon Aero Bonnet',
          material: 'Autoclave Carbon Fibre',
          savingsRatio: 0.36,
        },
      },
      {
        id: 'front-doors',
        name: 'Front Doors (Left & Right Pair, Complete)',
        category: 'Body & Closures',
        zone: 'Center',
        material: doorMaterial,
        ratio: 0.044,
        isUnsprung: false,
      },
      {
        id: 'rear-doors',
        name: 'Rear Doors (Left & Right Pair, Complete)',
        category: 'Body & Closures',
        zone: 'Rear',
        material: doorMaterial,
        ratio: 0.036,
        isUnsprung: false,
      },
      {
        id: 'tailgate-boot',
        name: 'Rear Tailgate / Hatch Lid & Motor',
        category: 'Body & Closures',
        zone: 'Rear',
        material: 'Composite / Stamped Steel Hatch',
        ratio: 0.022,
        isUnsprung: false,
      },
      {
        id: 'bumpers-fenders',
        name: 'Front & Rear Bumpers, Crash Beams & Fenders',
        category: 'Body & Closures',
        zone: 'Distributed',
        material: 'Polypropylene Fascia & Extruded Alloy Beams',
        ratio: 0.029,
        isUnsprung: false,
      },
      {
        id: 'roof-glass',
        name: 'Panoramic Glass Roof, Windscreen & Glazing',
        category: 'Body & Closures',
        zone: 'Center',
        material: 'Acoustic Laminated & Tempered Safety Glass',
        ratio: 0.033,
        isUnsprung: false,
      },
      {
        id: 'wheels-tyres',
        name: 'Wheels & Tyres (Set of 4, Unsprung)',
        category: 'Chassis & Unsprung',
        zone: 'Unsprung',
        material: 'Aero-Spec Cast Alloy & Low-RR EV Tyres',
        ratio: 0.056,
        isUnsprung: true,
        lightweightUpgrade: {
          label: 'Forged Monoblock Alloy Wheelset',
          material: '6061-T6 Forged Aluminium',
          savingsRatio: 0.22,
        },
      },
      {
        id: 'brakes-hubs',
        name: 'Brake Discs, Calipers & Knuckle Hubs (Set of 4)',
        category: 'Chassis & Unsprung',
        zone: 'Unsprung',
        material: 'Ventilated Cast-Iron Rotors & Alloy Calipers',
        ratio: 0.034,
        isUnsprung: true,
      },
      {
        id: 'suspension-subframes',
        name: 'Front & Rear Subframes, Control Arms & Dampers',
        category: 'Chassis & Unsprung',
        zone: 'Distributed',
        material: 'Cast Aluminium Subframes & Coil Struts',
        ratio: 0.072,
        isUnsprung: false,
      },
      {
        id: 'seats-assembly',
        name: 'Front & Rear Seats (Frames, Foam & Motors)',
        category: 'Interior & Cabin',
        zone: 'Center',
        material: 'High-Tensile Seat Frames & Recycled Nordic Trim',
        ratio: 0.052,
        isUnsprung: false,
      },
      {
        id: 'dashboard-hvac-wiring',
        name: 'Dashboard, Heat-Pump HVAC, Wiring & Trim',
        category: 'Interior & Cabin',
        zone: 'Front',
        material: 'Cross-Car Beam, Heat Pump, HV/12V Looms & Trim',
        ratio: 0.078,
        isUnsprung: false,
      },
    ];
  }

  // ICE, Hybrid (HEV), and Plug-In Hybrid (PHEV) passenger cars, coupes, SUVs & bakkies
  const hasHybridBattery = isPhev || isHev;
  const biwName = isBakkie
    ? 'Ladder-Frame Chassis & Double-Cab Body-in-White'
    : 'Body-in-White (BIW) Monocoque Safety Shell';
  const biwMaterial = isBakkie
    ? 'Box-Section High-Tensile Steel Ladder Frame'
    : isPremiumAlloy
    ? 'Hybrid Aluminium-Steel Spaceframe Monocoque'
    : 'Hot-Stamped Boron & Dual-Phase Steel';

  const tailgateName = isBakkie
    ? 'Load-Bed Tailgate & Damped Drop Latch'
    : isCoupe
    ? 'Rear Boot / Engine Decklid & Spoiler'
    : 'Rear Tailgate / Hatchback Lid';

  const rearDoorsOrQuarters: RawComponentTemplate = isCoupe
    ? {
        id: 'rear-quarters',
        name: 'Rear Quarter Panels & Inner Wheelhouses (Pair)',
        category: 'Body & Closures',
        zone: 'Rear',
        material: isPremiumAlloy ? 'Formed Aluminium Alloy' : 'Stamped Steel',
        ratio: 0.026,
        isUnsprung: false,
      }
    : {
        id: 'rear-doors',
        name: 'Rear Doors (Left & Right Pair, Complete)',
        category: 'Body & Closures',
        zone: 'Rear',
        material: doorMaterial,
        ratio: isBakkie ? 0.033 : 0.039,
        isUnsprung: false,
      };

  const hybridRatio = isPhev ? 0.088 : isHev ? 0.032 : 0;
  const biwRatio = isBakkie ? 0.285 : isPhev ? 0.215 : 0.245;
  const engineRatio = isBakkie ? 0.145 : isPhev ? 0.12 : 0.142;
  const gearboxRatio = isBakkie ? 0.072 : isCoupe ? 0.068 : 0.064;
  const fuelExhaustRatio = isPhev ? 0.048 : 0.06;

  const baseList: RawComponentTemplate[] = [
    {
      id: 'biw-chassis',
      name: biwName,
      category: 'Chassis & Unsprung',
      zone: 'Distributed',
      material: biwMaterial,
      ratio: biwRatio,
      isUnsprung: false,
    },
    {
      id: 'engine-assembly',
      name: 'Engine Block, Cylinder Head, Turbo & Ancillaries',
      category: 'Powertrain & Energy',
      zone: isPorscheGt3 ? 'Rear' : 'Front',
      material: isBakkie ? 'Compacted Graphite Iron / Alloy Head' : 'Die-Cast Aluminium Block & Head',
      ratio: engineRatio,
      isUnsprung: false,
    },
    {
      id: 'gearbox-drivetrain',
      name: isBakkie
        ? 'Transmission, 4x4 Transfer Case, Propshafts & Diffs'
        : 'Transmission, Clutch/Torque Converter & Axles',
      category: 'Powertrain & Energy',
      zone: 'Center',
      material: 'Die-Cast Alloy Housing & Hardened Steel Gears',
      ratio: gearboxRatio,
      isUnsprung: false,
    },
    ...(hasHybridBattery
      ? [
          {
            id: 'hybrid-battery-pack',
            name: isPhev
              ? 'PHEV High-Voltage Battery Pack & On-Board Charger'
              : 'Self-Charging Hybrid Battery Pack & Inverter',
            category: 'Powertrain & Energy' as ComponentWeightCategory,
            zone: 'Rear' as ComponentWeightZone,
            material: isPhev ? 'Lithium-Ion Pack in Steel Shield' : 'Compact NiMH / Li-Ion Pack',
            ratio: hybridRatio,
            isUnsprung: false,
          },
        ]
      : []),
    {
      id: 'fuel-tank-exhaust',
      name: 'Fuel Tank (90% Fill) & Full Exhaust System',
      category: 'Powertrain & Energy',
      zone: 'Rear',
      material: 'HDPE Fuel Tank + Stainless Steel Exhaust',
      ratio: fuelExhaustRatio,
      isUnsprung: false,
      lightweightUpgrade: {
        label: 'Titanium Cat-Back Exhaust System',
        material: 'Grade-5 Titanium Tubing',
        savingsRatio: 0.16,
      },
    },
    {
      id: 'hood-bonnet',
      name: 'Hood / Bonnet (With Hinges & Insulation)',
      category: 'Body & Closures',
      zone: 'Front',
      material: hoodMaterial,
      ratio: isBakkie ? 0.015 : isPorscheGt3 ? 0.008 : 0.013,
      isUnsprung: false,
      lightweightUpgrade: isPorscheGt3
        ? undefined
        : {
            label: 'Dry-Carbon Vented Bonnet',
            material: 'Pre-Preg Carbon Fibre',
            savingsRatio: 0.44,
          },
    },
    {
      id: 'front-doors',
      name: 'Front Doors (Left & Right Pair, Glass & Regulators)',
      category: 'Body & Closures',
      zone: 'Center',
      material: doorMaterial,
      ratio: isCoupe ? 0.052 : 0.047,
      isUnsprung: false,
    },
    rearDoorsOrQuarters,
    {
      id: 'tailgate-boot',
      name: tailgateName,
      category: 'Body & Closures',
      zone: 'Rear',
      material: isBakkie ? 'Reinforced Stamped Steel' : isPremiumAlloy ? 'Aluminium / Composite Lid' : 'Stamped Steel & Trim',
      ratio: isBakkie ? 0.019 : isCoupe ? 0.014 : 0.023,
      isUnsprung: false,
    },
    {
      id: 'bumpers-fenders',
      name: 'Front & Rear Bumpers, Crash Beams & Front Fenders',
      category: 'Body & Closures',
      zone: 'Distributed',
      material: isBakkie ? 'Steel/Polymer Bumpers & Wide Arch Fenders' : 'Polymer Fascias, Alloy Beams & Fenders',
      ratio: 0.032,
      isUnsprung: false,
    },
    {
      id: 'roof-glass',
      name: 'Roof Panel, Windscreen & Cabin Glazing',
      category: 'Body & Closures',
      zone: 'Center',
      material: `${roofMaterial} + Laminated Glass`,
      ratio: 0.034,
      isUnsprung: false,
      lightweightUpgrade: isPorscheGt3
        ? undefined
        : {
            label: 'Carbon Roof Skin Panel',
            material: 'Autoclave CFRP',
            savingsRatio: 0.24,
          },
    },
    {
      id: 'wheels-tyres',
      name: 'Wheels & Tyres (Set of 4, Unsprung)',
      category: 'Chassis & Unsprung',
      zone: 'Unsprung',
      material: isBakkie ? 'Heavy-Duty Alloy & All-Terrain Tyres' : isPremiumAlloy ? 'Forged/Flow-Formed Alloy & UHP Tyres' : 'Cast Aluminium Alloy & OEM Tyres',
      ratio: isBakkie ? 0.068 : 0.058,
      isUnsprung: true,
      lightweightUpgrade: {
        label: 'Forged Motorsport Alloy Wheelset (Set of 4)',
        material: 'Forged 6061-T6 Aluminium',
        savingsRatio: 0.24,
      },
    },
    {
      id: 'brakes-hubs',
      name: 'Brake Rotors, Calipers & Wheel Hubs (Set of 4)',
      category: 'Chassis & Unsprung',
      zone: 'Unsprung',
      material: isPorscheGt3 ? 'Two-Piece Floating Iron/Alloy Discs & 6-Pot Calipers' : 'Ventilated Iron Discs & Calipers',
      ratio: isSuvOrBakkie ? 0.036 : 0.038,
      isUnsprung: true,
      lightweightUpgrade: {
        label: 'Carbon-Ceramic Brake Rotor Kit',
        material: 'Carbon-Silicon Carbide (CCB)',
        savingsRatio: 0.3,
      },
    },
    {
      id: 'suspension-subframes',
      name: 'Subframes, Suspension Arms, Springs & Dampers',
      category: 'Chassis & Unsprung',
      zone: 'Distributed',
      material: isBakkie ? 'Double-Wishbone Front & Leaf/Coil Rear Axle' : 'Alloy/Steel Subframes & Multi-Link Struts',
      ratio: isBakkie ? 0.088 : 0.078,
      isUnsprung: false,
    },
    {
      id: 'seats-assembly',
      name: isCoupe ? 'Front Sports / Bucket Seats & Rear Trim' : 'Front & Rear Seats (Frames, Foam & Runners)',
      category: 'Interior & Cabin',
      zone: 'Center',
      material: isPorscheGt3 ? 'Carbon-Backed Bucket Seats' : 'Steel Frames, Bolstered Foam & Upholstery',
      ratio: isCoupe ? 0.038 : 0.054,
      isUnsprung: false,
      lightweightUpgrade: isPorscheGt3
        ? undefined
        : {
            label: 'Carbon-Shell Front Bucket Seats (Pair)',
            material: 'CFRP Monocoque Shells',
            savingsRatio: 0.34,
          },
    },
    {
      id: 'dashboard-hvac-wiring',
      name: 'Dashboard, HVAC, Audio, 12V Battery & Wiring Loom',
      category: 'Interior & Cabin',
      zone: 'Front',
      material: 'Magnesium/Steel Beam, Copper Harness, HVAC & Trim',
      ratio: 0.082,
      isUnsprung: false,
      lightweightUpgrade: {
        label: 'Lithium-Ion 12V Starter Battery',
        material: 'LiFePO4 Lightweight Cell',
        savingsRatio: 0.11,
      },
    },
  ];

  return baseList;
}

export function buildVehicleComponentWeightBreakdown(
  vehicle: VehicleListing,
  activeTrim?: VehicleTrim
): VehicleComponentWeightBreakdown {
  // Adjust kerb weight slightly if a heavier AWD/Performance trim is selected
  const trimName = activeTrim?.name ?? vehicle.trims[0]?.name ?? vehicle.model;
  const trimDeltaKg =
    activeTrim && vehicle.trims[0] && activeTrim.id !== vehicle.trims[0].id
      ? Math.round((activeTrim.powerKw - vehicle.trims[0].powerKw) * 0.45)
      : 0;
  const baseKerbKg = vehicle.performance.kerbWeightKg ?? 1450;
  const kerbWeightKg = Math.max(120, Math.round(baseKerbKg + trimDeltaKg));

  const templates = buildTemplatesForVehicle(vehicle);
  const ratioSum = templates.reduce((acc, item) => acc + item.ratio, 0);

  // Normalize weights to sum cleanly to kerbWeightKg (absorbing rounding remainder into BIW / largest structural item)
  const rawItems: VehicleComponentWeightItem[] = templates.map((tpl) => {
    const normalizedRatio = tpl.ratio / ratioSum;
    const weightKg = Math.max(1, roundOneDecimal(kerbWeightKg * normalizedRatio));
    const lightweightUpgrade = tpl.lightweightUpgrade
      ? {
          label: tpl.lightweightUpgrade.label,
          material: tpl.lightweightUpgrade.material,
          savingsKg: Math.max(
            1,
            roundOneDecimal(weightKg * tpl.lightweightUpgrade.savingsRatio)
          ),
        }
      : undefined;

    return {
      id: tpl.id,
      name: tpl.name,
      category: tpl.category,
      zone: tpl.zone,
      material: tpl.material,
      weightKg,
      sharePct: roundOneDecimal((weightKg / kerbWeightKg) * 100),
      isUnsprung: tpl.isUnsprung,
      lightweightUpgrade,
    };
  });

  const currentTotal = roundOneDecimal(
    rawItems.reduce((acc, item) => acc + item.weightKg, 0)
  );
  const residual = roundOneDecimal(kerbWeightKg - currentTotal);
  if (Math.abs(residual) > 0 && rawItems.length > 0) {
    // Adjust heaviest structural item so total strictly equals kerbWeightKg
    let heaviestIdx = 0;
    for (let i = 1; i < rawItems.length; i += 1) {
      if (rawItems[i].weightKg > rawItems[heaviestIdx].weightKg) {
        heaviestIdx = i;
      }
    }
    rawItems[heaviestIdx] = {
      ...rawItems[heaviestIdx],
      weightKg: roundOneDecimal(rawItems[heaviestIdx].weightKg + residual),
    };
    rawItems[heaviestIdx].sharePct = roundOneDecimal(
      (rawItems[heaviestIdx].weightKg / kerbWeightKg) * 100
    );
  }

  const totalAccountedKg = roundOneDecimal(
    rawItems.reduce((acc, item) => acc + item.weightKg, 0)
  );

  const unsprungMassKg = roundOneDecimal(
    rawItems
      .filter((item) => item.isUnsprung)
      .reduce((acc, item) => acc + item.weightKg, 0)
  );
  const sprungMassKg = roundOneDecimal(totalAccountedKg - unsprungMassKg);
  const unsprungSharePct = roundOneDecimal((unsprungMassKg / kerbWeightKg) * 100);

  const frontPct = vehicle.category === 'motorbike' ? 51 : isTwoDoorSportsCoupe(vehicle) && vehicle.model.toLowerCase().includes('911') ? 39 : 54;
  const frontMassKg = Math.round((kerbWeightKg * frontPct) / 100);
  const rearMassKg = kerbWeightKg - frontMassKg;

  const categories: ComponentWeightCategory[] = [
    'Body & Closures',
    'Powertrain & Energy',
    'Chassis & Unsprung',
    'Interior & Cabin',
  ];

  const categoryTotals = categories.map((category) => {
    const sumKg = roundOneDecimal(
      rawItems
        .filter((item) => item.category === category)
        .reduce((acc, item) => acc + item.weightKg, 0)
    );
    return {
      category,
      weightKg: sumKg,
      sharePct: roundOneDecimal((sumKg / kerbWeightKg) * 100),
    };
  });

  return {
    vehicleId: vehicle.id,
    trimName,
    kerbWeightKg,
    totalAccountedKg,
    sprungMassKg,
    unsprungMassKg,
    unsprungSharePct,
    frontMassKg,
    rearMassKg,
    categoryTotals,
    items: rawItems,
  };
}

export function simulateLightweightingPackage(
  breakdown: VehicleComponentWeightBreakdown,
  powerKw: number,
  selectedUpgradeItemIds: string[]
): LightweightingSimulationResult {
  const selectedSet = new Set(selectedUpgradeItemIds);
  let totalSavingsKg = 0;
  let unsprungSavingsKg = 0;

  for (const item of breakdown.items) {
    if (selectedSet.has(item.id) && item.lightweightUpgrade) {
      totalSavingsKg += item.lightweightUpgrade.savingsKg;
      if (item.isUnsprung) {
        unsprungSavingsKg += item.lightweightUpgrade.savingsKg;
      }
    }
  }

  totalSavingsKg = roundOneDecimal(totalSavingsKg);
  unsprungSavingsKg = roundOneDecimal(unsprungSavingsKg);
  const newKerbWeightKg = Math.max(
    100,
    roundOneDecimal(breakdown.kerbWeightKg - totalSavingsKg)
  );

  const baseKwPerTonne = roundOneDecimal((powerKw / breakdown.kerbWeightKg) * 1000);
  const newKwPerTonne = roundOneDecimal((powerKw / newKerbWeightKg) * 1000);
  const kwPerTonneGain = roundOneDecimal(newKwPerTonne - baseKwPerTonne);

  // Rotational unsprung savings count ~1.6x for straight-line acceleration sensitivity
  const effectiveWeightDropRatio =
    (totalSavingsKg + unsprungSavingsKg * 0.6) / breakdown.kerbWeightKg;
  const estimatedZeroTo100DeltaSec = roundOneDecimal(
    -Math.min(0.6, effectiveWeightDropRatio * 3.2)
  );

  return {
    baseKerbWeightKg: breakdown.kerbWeightKg,
    totalSavingsKg,
    unsprungSavingsKg,
    newKerbWeightKg,
    baseKwPerTonne,
    newKwPerTonne,
    kwPerTonneGain,
    estimatedZeroTo100DeltaSec,
  };
}

export function formatWeightValue(weightKg: number, isImperial: boolean): string {
  if (isImperial) {
    const lbs = Math.round(weightKg * 2.20462 * 10) / 10;
    return `${lbs.toLocaleString()} lbs`;
  }
  return `${weightKg.toLocaleString()} kg`;
}
