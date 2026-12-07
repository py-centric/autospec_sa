import { VehicleListing, VehicleTrim } from '../types/vehicle';

export type FeatureAvailability = 'Standard' | 'Optional' | 'Not Available';

export type BuyerFeatureCategory =
  | 'Seating & Cabin Comfort'
  | 'Infotainment & Connectivity'
  | 'Driver Assistance & Safety'
  | 'Electronics & Performance Limiters';

export interface BuyerFeatureItem {
  id: string;
  label: string;
  category: BuyerFeatureCategory;
  availability: FeatureAvailability;
  detail: string;
  highlight?: boolean;
}

export interface BuyerFeaturesSpecSheetData {
  trimId: string;
  trimName: string;
  standardCount: number;
  optionalCount: number;
  unavailableCount: number;
  items: BuyerFeatureItem[];
}

interface VehicleFeatureOverrides {
  heatedSeats?: [FeatureAvailability, string];
  ventilatedSeats?: [FeatureAvailability, string];
  massagingSeats?: [FeatureAvailability, string];
  sunroof?: [FeatureAvailability, string];
  heatedSteeringWheel?: [FeatureAvailability, string];
  climateControl?: [FeatureAvailability, string];
  ambientLighting?: [FeatureAvailability, string];
  wiredAndroidAuto?: [FeatureAvailability, string];
  wirelessCarPlayAndroid?: [FeatureAvailability, string];
  wirelessCharger?: [FeatureAvailability, string];
  headUpDisplay?: [FeatureAvailability, string];
  premiumAudio?: [FeatureAvailability, string];
  adaptiveCruiseControl?: [FeatureAvailability, string];
  centerLaneKeep?: [FeatureAvailability, string];
  blindSpotMonitor?: [FeatureAvailability, string];
  camera360?: [FeatureAvailability, string];
  matrixHeadlights?: [FeatureAvailability, string];
  keylessAndTailgate?: [FeatureAvailability, string];
}

function getTrimTierIndex(vehicle: VehicleListing, trim: VehicleTrim): number {
  const idx = vehicle.trims.findIndex((t) => t.id === trim.id);
  return idx >= 0 ? idx : 0;
}

function resolveCarFeatureOverrides(
  vehicle: VehicleListing,
  trim: VehicleTrim
): VehicleFeatureOverrides {
  const tier = getTrimTierIndex(vehicle, trim);
  const isTopTrim = tier >= vehicle.trims.length - 1 && vehicle.trims.length > 1;
  const trimLower = trim.name.toLowerCase();

  switch (vehicle.id) {
    case 'vw-golf-8-gti-r': {
      const isR = trim.id === 'golf-8-r' || trimLower.includes(' r ');
      return {
        heatedSeats: ['Standard', 'Heated front sports seats standard (Vienna leather on GTI; Nappa leather on Golf R)'],
        ventilatedSeats: [
          isR ? 'Standard' : 'Optional',
          isR
            ? 'Active ventilated & perforated Nappa front seats included on SA Golf 8 R'
            : 'Available with Vienna Leather Power Seat Package on GTI',
        ],
        massagingSeats: [
          'Not Available',
          'Power lumbar adjustment & driver memory included; pneumatic massage reserved for Tiguan/Touareg',
        ],
        sunroof: ['Standard', 'Panoramic tilt-and-slide glass sunroof standard on SA Golf 8 GTI & R'],
        heatedSteeringWheel: ['Standard', 'Heated perforated leather sports steering wheel with shift paddles'],
        climateControl: ['Standard', '3-Zone Climatronic automatic climate control with rear controls'],
        ambientLighting: ['Standard', '30-colour customisable cabin ambient lighting'],
        wiredAndroidAuto: ['Standard', 'Dual illuminated front USB-C ports supporting wired Android Auto & CarPlay'],
        wirelessCarPlayAndroid: ['Standard', 'Wireless App-Connect (Android Auto & Apple CarPlay) standard'],
        wirelessCharger: ['Standard', 'Inductive Qi smartphone charging tray in front console'],
        headUpDisplay: [
          isR ? 'Standard' : 'Optional',
          isR
            ? 'Windscreen colour Head-Up Display with R-View shift bar standard'
            : 'Windscreen Head-Up Display optional (R 12,800 SA pack)',
        ],
        premiumAudio: [
          isR ? 'Standard' : 'Optional',
          'Harman Kardon 480W 9-speaker + subwoofer sound system',
        ],
        adaptiveCruiseControl: [
          isR ? 'Standard' : 'Optional',
          'IQ.Drive Adaptive Cruise Control (ACC) with Stop & Go up to 210 km/h',
        ],
        centerLaneKeep: [
          isR ? 'Standard' : 'Optional',
          'Travel Assist with active Center Lane Keep Assist & capacitive steering detection',
        ],
        blindSpotMonitor: [
          isR ? 'Standard' : 'Optional',
          'Side Assist Blind-Spot Monitor & Rear Traffic Alert',
        ],
        camera360: ['Not Available', 'High-definition Rear View Camera + Park Assist (no 360° surround view on Golf 8 SA)'],
        matrixHeadlights: ['Standard', 'IQ.Light Matrix LED headlights with Dynamic Light Assist'],
        keylessAndTailgate: ['Standard', 'Keyless Access & Push-Button Start (manual hatchback tailgate)'],
      };
    }

    case 'bmw-m4-comp-demo': {
      const isCs = trim.id === 'm4-cs';
      return {
        heatedSeats: ['Standard', isCs ? 'Heated M Carbon Bucket Seats standard' : 'Heated M Sport seats standard (optional M Carbon Buckets)'],
        ventilatedSeats: [
          isCs ? 'Not Available' : 'Optional',
          isCs
            ? 'Omitted on M4 CS to save weight with fixed-back M Carbon Bucket seats'
            : 'Available with standard Merino M Sport seats (excluded if M Carbon Buckets selected)',
        ],
        massagingSeats: ['Not Available', 'Electric bolster & lumbar adjustment; massage seats omitted on M-division coupes'],
        sunroof: [
          'Not Available',
          'Exposed CFRP carbon-fibre roof standard for lower centre of gravity (no sunroof cut-out)',
        ],
        heatedSteeringWheel: ['Optional', 'Available via SA Comfort Pack (Alcantara steering wheel standard on M4 CS)'],
        climateControl: ['Standard', '3-Zone Automatic Climate Control with pre-ventilation'],
        ambientLighting: ['Standard', 'BMW Curved Display sync + multi-colour ambient cabin strips'],
        wiredAndroidAuto: ['Standard', 'USB-C data port with wired Android Auto & iDrive 8.5 integration'],
        wirelessCarPlayAndroid: ['Standard', 'Wireless Android Auto & Apple CarPlay with Live Cockpit Pro'],
        wirelessCharger: ['Standard', 'Ventilated wireless Qi smartphone tray'],
        headUpDisplay: ['Standard', 'Full-colour M Head-Up Display with shift lights & lap timer'],
        premiumAudio: ['Standard', 'Harman Kardon 464W 16-speaker Surround Sound System'],
        adaptiveCruiseControl: ['Optional', 'Driving Assistant Professional (Stop & Go ACC up to 210 km/h)'],
        centerLaneKeep: ['Optional', 'Steering & Lane Control Assistant (active center lane keep via Driving Assist Pro)'],
        blindSpotMonitor: ['Standard', 'Active Blind-Spot Detection & Lane Departure Warning'],
        camera360: ['Standard', 'Parking Assistant Plus with 3D 360° Surround-View Camera'],
        matrixHeadlights: ['Standard', 'BMW Laserlight / Adaptive Matrix LED with M Yellow DRLs on CS'],
        keylessAndTailgate: ['Standard', 'Comfort Access Keyless Entry, Digital Key & Powered Boot Lid'],
      };
    }

    case 'toyota-hilux-gd6': {
      const isLegendOrGrs = trim.id !== 'hilux-raider';
      return {
        heatedSeats: ['Not Available', 'Not offered on SA Prospecton-built Hilux 2.8 GD-6 trims'],
        ventilatedSeats: ['Not Available', 'Perforated leather/suede inserts on GR-S III without active cooling fans'],
        massagingSeats: ['Not Available', 'Heavy-duty manual/electric lumbar support only'],
        sunroof: ['Not Available', 'Reinforced steel cab roof for roof-rack & overland load rating'],
        heatedSteeringWheel: ['Not Available', 'Leather-wrapped multifunction wheel (GR-S red 12-o’clock marker)'],
        climateControl: ['Standard', isLegendOrGrs ? 'Dual-Zone Auto Climate Control' : 'Single-Zone Auto Climate Control'],
        ambientLighting: [isLegendOrGrs ? 'Standard' : 'Not Available', 'Subtle blue door-card accent lighting on Legend RS & GR-S III'],
        wiredAndroidAuto: ['Standard', 'Front USB-A media port with wired Android Auto & Apple CarPlay'],
        wirelessCarPlayAndroid: [
          isLegendOrGrs ? 'Standard' : 'Not Available',
          isLegendOrGrs ? 'Wireless Apple CarPlay & Android Auto on 8" display audio' : 'Wired USB connection required on Raider',
        ],
        wirelessCharger: ['Optional', 'Dealer-fit Toyota SA Qi console charger accessory'],
        headUpDisplay: ['Not Available', '4.2" TFT multi-info instrument screen'],
        premiumAudio: [
          isLegendOrGrs ? 'Standard' : 'Not Available',
          'JBL 9-speaker premium sound system standard on Legend RS & GR-Sport III',
        ],
        adaptiveCruiseControl: [
          isLegendOrGrs ? 'Standard' : 'Not Available',
          'Toyota Safety Sense High-Speed Adaptive Cruise Control on Legend RS & GR-S III',
        ],
        centerLaneKeep: [
          'Not Available',
          'Lane Departure Alert with brake-induced yaw correction (not full continuous center lane keep)',
        ],
        blindSpotMonitor: [
          isLegendOrGrs ? 'Optional' : 'Not Available',
          'Rear Cross-Traffic & Blind-Spot alert via dealer safety pack',
        ],
        camera360: [
          isLegendOrGrs ? 'Standard' : 'Not Available',
          'Panoramic View Monitor (360° surround camera) standard on Legend RS & GR-S III',
        ],
        matrixHeadlights: ['Not Available', 'Bi-LED auto-levelling headlights (non-matrix)'],
        keylessAndTailgate: [
          isLegendOrGrs ? 'Standard' : 'Not Available',
          'Smart Entry, Push-Start & assisted-lift tailgate on Legend RS & GR-S III',
        ],
      };
    }

    case 'ford-ranger-nextgen': {
      const isRaptorOrWildtrak = trim.id !== 'ranger-xlt-20';
      return {
        heatedSeats: [
          isRaptorOrWildtrak ? 'Standard' : 'Not Available',
          'Heated front seats standard on Wildtrak V6 & Ranger Raptor',
        ],
        ventilatedSeats: ['Not Available', 'Perforated leather/suede sports bolsters without active ventilation'],
        massagingSeats: ['Not Available', '10-way power driver & passenger seats on Wildtrak & Raptor'],
        sunroof: ['Not Available', 'Fixed steel roof engineered for rooftop tent static load ratings'],
        heatedSteeringWheel: [
          trim.id === 'ranger-raptor-v6' ? 'Standard' : 'Not Available',
          'Heated magnesium-paddle Raptor steering wheel',
        ],
        climateControl: ['Standard', 'Dual-Zone Electronic Automatic Temperature Control with rear vents'],
        ambientLighting: [isRaptorOrWildtrak ? 'Standard' : 'Not Available', 'Zone exterior lighting + cabin ambient glow'],
        wiredAndroidAuto: ['Standard', 'Front USB-A & USB-C ports supporting wired Android Auto on 12" SYNC 4A'],
        wirelessCarPlayAndroid: ['Standard', 'Wireless Android Auto & Apple CarPlay across all Next-Gen trims'],
        wirelessCharger: ['Standard', 'Standard inductive wireless smartphone charging pad'],
        headUpDisplay: ['Not Available', '12.4" configurable digital instrument cluster on Wildtrak & Raptor'],
        premiumAudio: [
          trim.id === 'ranger-raptor-v6' ? 'Standard' : 'Optional',
          'B&O 10-speaker Bang & Olufsen premium sound system',
        ],
        adaptiveCruiseControl: [
          isRaptorOrWildtrak ? 'Standard' : 'Optional',
          'Intelligent Adaptive Cruise Control with Stop & Go and Traffic Sign Recognition',
        ],
        centerLaneKeep: [
          isRaptorOrWildtrak ? 'Standard' : 'Optional',
          'Active Lane Centering (Center Lane Keep Assist) paired with ACC on Wildtrak & Raptor',
        ],
        blindSpotMonitor: [
          isRaptorOrWildtrak ? 'Standard' : 'Optional',
          'BLIS Blind-Spot Information System with Trailer Coverage',
        ],
        camera360: [
          isRaptorOrWildtrak ? 'Standard' : 'Optional',
          '360° Camera with Off-Road Trail Front-Wheel Overlay',
        ],
        matrixHeadlights: [
          trim.id === 'ranger-raptor-v6' ? 'Standard' : 'Optional',
          'Matrix LED C-Clamp headlights with glare-free high beam',
        ],
        keylessAndTailgate: ['Standard', 'Keyless Entry, Push-Start & Easy-Lift damped tailgate'],
      };
    }

    case 'audi-q8-phev': {
      const is60 = trim.id === 'q8-60-tfsie-comp';
      return {
        heatedSeats: ['Standard', 'Heated front Valcona leather seats standard (heated rear optional)'],
        ventilatedSeats: [
          is60 ? 'Standard' : 'Optional',
          is60 ? 'Ventilated front contour seats included on 60 TFSI e Black Edition' : 'Optional Seat Ventilation Pack on 55 TFSI e',
        ],
        massagingSeats: [
          is60 ? 'Standard' : 'Optional',
          is60
            ? 'Pneumatic 7-programme front massaging seats standard on 60 TFSI e Black Edition'
            : 'Available via Individual Contour Seat + Massage Package (R 38,500)',
        ],
        sunroof: ['Standard', 'Full-length Panoramic Glass Sunroof with electric sunblind'],
        heatedSteeringWheel: [is60 ? 'Standard' : 'Optional', 'Heated flat-bottom S-Line multifunction steering wheel'],
        climateControl: ['Standard', '4-Zone Deluxe Automatic Climate Control with pre-entry PHEV conditioning'],
        ambientLighting: ['Standard', 'Contour & Ambient Multi-Colour LED Lighting Package Plus'],
        wiredAndroidAuto: ['Standard', 'Dual USB-C ports with wired Android Auto & MMI Touch Response'],
        wirelessCarPlayAndroid: ['Standard', 'Wireless Android Auto & Apple CarPlay via Audi Smartphone Interface'],
        wirelessCharger: ['Standard', 'Audi Phone Box with Qi wireless charging & LTE signal booster'],
        headUpDisplay: [is60 ? 'Standard' : 'Optional', 'Windscreen colour Head-Up Display with navigation & PHEV power gauge'],
        premiumAudio: ['Standard', 'Bang & Olufsen 730W 17-speaker 3D Premium Sound System'],
        adaptiveCruiseControl: ['Standard', 'Adaptive Cruise Assist with predictive efficiency & Stop & Go'],
        centerLaneKeep: ['Standard', 'Active Lane Guidance (Center Lane Keep Assist) integrated with Adaptive Cruise Assist'],
        blindSpotMonitor: ['Standard', 'Audi Side Assist Blind-Spot Warning & Exit Warning'],
        camera360: ['Standard', '360° Top-View Surround Camera with 3D kerb-protection view'],
        matrixHeadlights: ['Standard', 'HD Matrix LED Headlights with dynamic indicators & laser high-beam option'],
        keylessAndTailgate: ['Standard', 'Comfort Key, Soft-Close Doors & Gesture-Controlled Electric Tailgate'],
      };
    }

    case 'volvo-ex30-ev': {
      const isUltra = trim.id === 'ex30-ultra-twin';
      const isPlusOrUltra = trim.id !== 'ex30-core-sr';
      return {
        heatedSeats: [isPlusOrUltra ? 'Standard' : 'Optional', 'Heated front seats standard on Plus & Ultra trims'],
        ventilatedSeats: ['Not Available', 'Recycled Nordico / Wool Blend upholstery without active seat cooling'],
        massagingSeats: ['Not Available', '4-way electric lumbar support on Ultra; no massage function'],
        sunroof: [isUltra ? 'Standard' : 'Not Available', 'Fixed full-length laminated Panoramic Glass Roof on Ultra Twin Motor'],
        heatedSteeringWheel: [isPlusOrUltra ? 'Standard' : 'Optional', 'Heated squared-off sport steering wheel'],
        climateControl: ['Standard', isPlusOrUltra ? 'Dual-Zone Climate + Cabin Air Purifier & Heat Pump' : 'Single-Zone Auto Climate'],
        ambientLighting: [isPlusOrUltra ? 'Standard' : 'Not Available', '5 Nordic-inspired colour ambient lighting themes'],
        wiredAndroidAuto: ['Not Available', 'Runs native Google Built-in (Google Maps/Assistant/Play Store); wireless CarPlay supported, no wired Android Auto mirror needed'],
        wirelessCarPlayAndroid: ['Standard', 'Google Built-in native OS + Wireless Apple CarPlay'],
        wirelessCharger: [isPlusOrUltra ? 'Standard' : 'Not Available', 'Dual smartphone tray with wireless Qi charging on Plus & Ultra'],
        headUpDisplay: ['Not Available', 'Central 12.3" vertical tablet display serves as primary speedometer'],
        premiumAudio: [isPlusOrUltra ? 'Standard' : 'Not Available', 'Harman Kardon 1,040W 9-speaker full-width dashboard soundbar'],
        adaptiveCruiseControl: ['Standard', 'Adaptive Cruise Control standard across all SA EX30 trims'],
        centerLaneKeep: [
          isPlusOrUltra ? 'Standard' : 'Not Available',
          'Pilot Assist with active Center Lane Keep Assist & automatic lane-change assist',
        ],
        blindSpotMonitor: ['Standard', 'BLIS Blind-Spot Monitor + Door Opening Cyclist Alert'],
        camera360: [isUltra ? 'Standard' : 'Not Available', '360° 3D Surround Camera + Park Pilot Assist on Ultra'],
        matrixHeadlights: ['Not Available', 'Thor’s Hammer LED headlights with Active High Beam'],
        keylessAndTailgate: [
          isPlusOrUltra ? 'Standard' : 'Not Available',
          'Digital Key Plus (UWB smartphone entry) & Power Tailgate on Plus & Ultra',
        ],
      };
    }

    case 'hyundai-tucson-2025': {
      const isNLine = trim.id === 'tucson-nline-awd';
      return {
        heatedSeats: ['Standard', 'Heated front seats standard across SA Executive & N-Line trims'],
        ventilatedSeats: [
          isNLine ? 'Standard' : 'Not Available',
          'Ventilated (cooled) front N-Line leather/suede sports seats standard on AWD N-Line',
        ],
        massagingSeats: ['Not Available', 'Power lumbar support & memory; massage not offered on SA Tucson'],
        sunroof: [isNLine ? 'Standard' : 'Not Available', 'Full-length Panoramic Tilt/Slide Glass Sunroof on N-Line AWD'],
        heatedSteeringWheel: [isNLine ? 'Standard' : 'Not Available', 'Heated leather N-Line steering wheel'],
        climateControl: ['Standard', 'Dual-Zone Auto Climate with Multi-Air diffused cabin vents'],
        ambientLighting: [isNLine ? 'Standard' : 'Not Available', '64-colour ambient interior mood lighting'],
        wiredAndroidAuto: ['Standard', 'Front USB-A data port with wired Android Auto & Apple CarPlay'],
        wirelessCarPlayAndroid: ['Standard', 'Wireless Android Auto & Apple CarPlay on Executive; wired on 10.25" nav N-Line'],
        wirelessCharger: ['Standard', 'Cooling-vented Qi wireless charging pad'],
        headUpDisplay: ['Not Available', '10.25" full digital Supervision instrument cluster'],
        premiumAudio: [isNLine ? 'Standard' : 'Not Available', 'Krell 8-speaker premium sound system'],
        adaptiveCruiseControl: [isNLine ? 'Standard' : 'Not Available', 'Smart Cruise Control (SCC) with Stop & Go on N-Line AWD'],
        centerLaneKeep: [isNLine ? 'Standard' : 'Not Available', 'Lane Following Assist (LFA - active center lane keep) + Lane Keep Assist'],
        blindSpotMonitor: ['Standard', 'Blind-Spot Collision-Avoidance Assist & Rear Cross-Traffic Alert'],
        camera360: [isNLine ? 'Standard' : 'Not Available', 'Surround View Monitor (360° camera) + Blind-Spot View Monitor'],
        matrixHeadlights: ['Not Available', 'Parametric Hidden LED headlights with auto high-beam assist'],
        keylessAndTailgate: [isNLine ? 'Standard' : 'Not Available', 'Smart Keyless Entry & Hands-Free Smart Power Tailgate'],
      };
    }

    case 'porsche-911-gt3-992': {
      const isRs = trim.id === 'gt3-rs';
      return {
        heatedSeats: [isRs ? 'Not Available' : 'Standard', isRs ? 'Omitted on fixed carbon Weissach buckets' : 'Heated 4-way Sports Seats Plus (optional non-heated Carbon Buckets)'],
        ventilatedSeats: ['Not Available', 'Race-Tex perforated seat centres for high-G grip (no seat fans)'],
        massagingSeats: ['Not Available', 'Track-homologated lightweight cabin architecture'],
        sunroof: ['Not Available', 'Lightweight aluminium or optional exposed CFRP carbon roof (no sunroof)'],
        heatedSteeringWheel: ['Not Available', 'Race-Tex GT3 steering wheel with rotary drive/suspension dials'],
        climateControl: ['Standard', '2-Zone Automatic Climate Control'],
        ambientLighting: ['Optional', 'Light Design Package interior accent lighting'],
        wiredAndroidAuto: ['Standard', 'PCM 6.0 USB-C port supporting wired Android Auto & Apple CarPlay'],
        wirelessCarPlayAndroid: ['Standard', 'Wireless Apple CarPlay & wired/wireless Android Auto (PCM 6.0)'],
        wirelessCharger: ['Not Available', 'USB-C fast charge in centre console (no inductive pad)'],
        headUpDisplay: ['Not Available', 'Analogue 10,000 RPM central tachometer + dual 7" Track Screen TFTs'],
        premiumAudio: ['Optional', 'BOSE Surround Sound System (optional on GT3; standard lightweight audio on RS)'],
        adaptiveCruiseControl: ['Not Available', 'Standard cruise control only (no radar dome in GT aero nose)'],
        centerLaneKeep: ['Not Available', 'Pure hydraulic-feel electric steering without lane-centering intervention'],
        blindSpotMonitor: ['Not Available', 'Track-focused lightweight specification'],
        camera360: ['Not Available', 'Rear reversing camera + rear ParkAssist optional'],
        matrixHeadlights: ['Optional', 'Tinted LED Matrix Headlights with PDLS Plus'],
        keylessAndTailgate: ['Standard', 'Keyless Go rotary ignition switch (manual front luggage lid)'],
      };
    }

    case 'toyota-corolla-cross-demo': {
      const isXrOrGrs = trim.id === 'cc-xr-hybrid-demo';
      return {
        heatedSeats: ['Not Available', 'Not fitted on SA Prospecton-assembled Corolla Cross Hybrid'],
        ventilatedSeats: ['Not Available', 'Leather seats on XR without active cooling'],
        massagingSeats: ['Not Available', 'Power driver seat adjustment on XR'],
        sunroof: ['Not Available', 'Solid roof'],
        heatedSteeringWheel: ['Not Available', 'Leather multifunction steering wheel'],
        climateControl: ['Standard', 'Dual-Zone Automatic Climate Control with rear vents'],
        ambientLighting: ['Not Available', 'LED map & footwell illumination'],
        wiredAndroidAuto: ['Standard', 'Front USB port supporting wired Android Auto & Apple CarPlay'],
        wirelessCarPlayAndroid: ['Standard', 'Wireless Apple CarPlay & Android Auto on 2025 10.1" display'],
        wirelessCharger: ['Not Available', 'USB-C fast charging ports front & rear'],
        headUpDisplay: ['Not Available', '7" digital instrument display'],
        premiumAudio: ['Not Available', '6-speaker factory audio system'],
        adaptiveCruiseControl: [isXrOrGrs ? 'Standard' : 'Not Available', 'All-Speed Adaptive Cruise Control via Toyota Safety Sense on XR'],
        centerLaneKeep: [isXrOrGrs ? 'Standard' : 'Not Available', 'Lane Trace Assist (LTA - active center lane keep) standard on XR'],
        blindSpotMonitor: [isXrOrGrs ? 'Standard' : 'Not Available', 'Blind-Spot Monitor & Rear Cross-Traffic Alert on XR'],
        camera360: [isXrOrGrs ? 'Standard' : 'Not Available', 'Panoramic View Monitor (360° camera) on 2025 XR'],
        matrixHeadlights: ['Not Available', 'Bi-LED headlights with Auto High Beam'],
        keylessAndTailgate: [isXrOrGrs ? 'Standard' : 'Not Available', 'Smart Entry & Kick-Sensor Electric Tailgate on XR'],
      };
    }

    default: {
      // Suzuki Swift / Polo GTI and other cars
      const isPolo = vehicle.id === 'vw-polo-gti-modified';
      return {
        heatedSeats: [isPolo ? 'Optional' : 'Not Available', isPolo ? 'Optional Winter Pack heated Jacara cloth/leather seats' : 'Cloth sports seats standard'],
        ventilatedSeats: ['Not Available', 'Not offered in B-segment hatchback class'],
        massagingSeats: ['Not Available', 'Manual lumbar adjustment on front sports seats'],
        sunroof: [isPolo ? 'Optional' : 'Not Available', isPolo ? 'Optional tilt-and-slide panoramic glass sunroof' : 'Fixed steel roof'],
        heatedSteeringWheel: ['Not Available', 'Leather-wrapped sports steering wheel'],
        climateControl: [isTopTrim || isPolo ? 'Standard' : 'Not Available', isPolo ? 'Dual-Zone Climatronic Auto A/C' : 'Single-Zone Auto Climate on GLX / Sport'],
        ambientLighting: [isPolo ? 'Standard' : 'Not Available', isPolo ? 'Red/White cabin ambient strip' : 'Standard cabin lighting'],
        wiredAndroidAuto: ['Standard', 'USB port supporting wired Android Auto & Apple CarPlay'],
        wirelessCarPlayAndroid: [isPolo ? 'Standard' : isTopTrim ? 'Standard' : 'Not Available', 'Wireless smartphone mirroring on higher trims'],
        wirelessCharger: [isPolo ? 'Standard' : 'Not Available', isPolo ? 'Qi wireless charging pad in front tray' : 'USB charging ports'],
        headUpDisplay: ['Not Available', 'Digital Cockpit / twin-dial sports cluster'],
        premiumAudio: [isPolo ? 'Optional' : 'Not Available', isPolo ? 'Beats 300W 6-speaker + subwoofer system' : '6-speaker factory audio'],
        adaptiveCruiseControl: [isPolo ? 'Optional' : 'Not Available', isPolo ? 'ACC Adaptive Cruise Control optional on SA Polo GTI' : 'Standard cruise control on GLX / Sport'],
        centerLaneKeep: [isPolo ? 'Optional' : 'Not Available', isPolo ? 'IQ.Drive Travel Assist center lane keeping optional' : 'Not fitted on SA Swift'],
        blindSpotMonitor: [isPolo ? 'Optional' : 'Not Available', isPolo ? 'Blind-Spot Monitor & Rear Traffic Alert optional' : 'Not fitted'],
        camera360: ['Not Available', 'Reverse parking camera with PDC sensors'],
        matrixHeadlights: [isPolo ? 'Optional' : 'Not Available', isPolo ? 'IQ.Light Matrix LED headlights' : 'LED projector headlights on GLX/Sport'],
        keylessAndTailgate: [isTopTrim || isPolo ? 'Standard' : 'Not Available', 'Keyless Entry & Push-Button Start'],
      };
    }
  }
}

export function getBuyerFeaturesSpecSheet(
  vehicle: VehicleListing,
  trimId?: string
): BuyerFeaturesSpecSheetData {
  const trim =
    (trimId ? vehicle.trims.find((t) => t.id === trimId) : undefined) ??
    vehicle.trims[0];

  const redlineRpm = getTrimRedlineRpm(vehicle, trim);
  const softLimiterRpm = vehicle.governorAndLimiter?.softLimiterRpm ?? null;
  const hasGovernor = vehicle.governorAndLimiter?.hasSpeedGovernor ?? false;
  const governorKmh = vehicle.governorAndLimiter?.governorLimitKmh ?? null;

  if (vehicle.category === 'motorbike') {
    const isGs = vehicle.id === 'bmw-r1300gs-demo';
    const items: BuyerFeatureItem[] = [
      {
        id: 'heated-seats',
        label: 'Heated Seats (Rider & Pillion)',
        category: 'Seating & Cabin Comfort',
        availability: isGs ? 'Standard' : 'Not Available',
        detail: isGs
          ? '5-stage heated rider & pillion comfort seats standard on Trophy / Triple Black'
          : 'Track-sculpted lightweight single/split saddle (no seat heating)',
        highlight: true,
      },
      {
        id: 'ventilated-seats',
        label: 'Ventilated Seats',
        category: 'Seating & Cabin Comfort',
        availability: 'Not Available',
        detail: 'Not applicable on open-air motorcycles',
      },
      {
        id: 'massaging-seats',
        label: 'Massaging Seats',
        category: 'Seating & Cabin Comfort',
        availability: 'Not Available',
        detail: 'Not applicable on motorcycles',
      },
      {
        id: 'heated-grips',
        label: 'Heated Grips & Electric Windscreen',
        category: 'Seating & Cabin Comfort',
        availability: isGs ? 'Standard' : 'Optional',
        detail: isGs
          ? '5-stage heated grips + electrically adjustable touring windscreen'
          : 'OEM heated grips available as dealer touring accessory',
      },
      {
        id: 'sunroof',
        label: 'Sunroof / Panoramic Roof',
        category: 'Seating & Cabin Comfort',
        availability: 'Not Available',
        detail: 'Open-cockpit motorcycle architecture',
      },
      {
        id: 'wired-android-auto',
        label: 'Wired Android Auto / Smartphone Link',
        category: 'Infotainment & Connectivity',
        availability: 'Not Available',
        detail: 'Bluetooth TFT turn-by-turn navigation & helmet intercom pairing (no wired Android Auto)',
        highlight: true,
      },
      {
        id: 'wireless-connect',
        label: 'TFT Bluetooth Telemetry & App Connect',
        category: 'Infotainment & Connectivity',
        availability: 'Standard',
        detail: isGs
          ? '6.5" BMW Connectivity TFT + USB-C phone charging compartment'
          : 'Full-colour TFT dash with lap telemetry & Bluetooth smartphone app sync',
      },
      {
        id: 'acc',
        label: 'Adaptive Cruise Control (Radar ACC)',
        category: 'Driver Assistance & Safety',
        availability: isGs ? 'Standard' : 'Not Available',
        detail: isGs
          ? 'Active Cruise Control (ACC) front radar with distance control & Front Collision Warning'
          : 'Pit-lane speed limiter & electronic throttle ride-by-wire (no radar ACC)',
        highlight: true,
      },
      {
        id: 'center-lane-keep',
        label: 'Center Lane Keep Assist',
        category: 'Driver Assistance & Safety',
        availability: 'Not Available',
        detail: 'Motorcycles rely on rider lean steering; 6-axis IMU cornering ABS & traction control equipped',
        highlight: true,
      },
      {
        id: 'blind-spot',
        label: 'Rear Radar Blind-Spot Warning',
        category: 'Driver Assistance & Safety',
        availability: isGs ? 'Standard' : 'Not Available',
        detail: isGs
          ? 'BMW Riding Assistant rear radar with mirror blind-spot warnings'
          : 'Not equipped on superbike specification',
      },
      {
        id: 'electronic-soft-limiter',
        label: 'Electronic Soft Limiter (Neutral / Pit)',
        category: 'Electronics & Performance Limiters',
        availability: softLimiterRpm ? 'Standard' : 'Not Available',
        detail: softLimiterRpm
          ? `Electronic soft limiter active at ${softLimiterRpm.toLocaleString()} RPM (${vehicle.governorAndLimiter?.limiterNote ?? 'ECU rev protection'})`
          : 'Direct free-revving race throttle calibration',
        highlight: true,
      },
      {
        id: 'redline-rpm',
        label: 'Engine Redline RPM & Hard Fuel Cut',
        category: 'Electronics & Performance Limiters',
        availability: 'Standard',
        detail: redlineRpm
          ? `${redlineRpm.toLocaleString()} RPM factory redline${vehicle.governorAndLimiter?.hardCutRpm ? ` (Hard cut @ ${vehicle.governorAndLimiter.hardCutRpm.toLocaleString()} RPM)` : ''}`
          : 'N/A',
        highlight: true,
      },
      {
        id: 'speed-governor',
        label: 'Electronic Top-Speed Governor',
        category: 'Electronics & Performance Limiters',
        availability: hasGovernor ? 'Standard' : 'Not Available',
        detail: hasGovernor
          ? `Electronically limited to ${governorKmh} km/h (${vehicle.governorAndLimiter?.governorNote ?? ''})`
          : `Ungoverned (${vehicle.performance.topSpeedKmh} km/h drag-limited)`,
      },
      {
        id: 'quickshifter',
        label: 'Bi-Directional Quickshifter & Launch Control',
        category: 'Electronics & Performance Limiters',
        availability: 'Standard',
        detail: 'Clutchless up/down auto-blipper quickshifter + 6-axis IMU wheelie & slide control',
      },
    ];

    return {
      trimId: trim.id,
      trimName: trim.name,
      standardCount: items.filter((i) => i.availability === 'Standard').length,
      optionalCount: items.filter((i) => i.availability === 'Optional').length,
      unavailableCount: items.filter((i) => i.availability === 'Not Available').length,
      items,
    };
  }

  const ov = resolveCarFeatureOverrides(vehicle, trim);

  const items: BuyerFeatureItem[] = [
    // Seating & Cabin Comfort
    {
      id: 'heated-seats',
      label: 'Heated Seats',
      category: 'Seating & Cabin Comfort',
      availability: ov.heatedSeats?.[0] ?? 'Not Available',
      detail: ov.heatedSeats?.[1] ?? 'Not equipped',
      highlight: true,
    },
    {
      id: 'ventilated-seats',
      label: 'Ventilated (Cooled) Seats',
      category: 'Seating & Cabin Comfort',
      availability: ov.ventilatedSeats?.[0] ?? 'Not Available',
      detail: ov.ventilatedSeats?.[1] ?? 'Not equipped',
      highlight: true,
    },
    {
      id: 'massaging-seats',
      label: 'Massaging Seats',
      category: 'Seating & Cabin Comfort',
      availability: ov.massagingSeats?.[0] ?? 'Not Available',
      detail: ov.massagingSeats?.[1] ?? 'Not equipped',
      highlight: true,
    },
    {
      id: 'sunroof',
      label: 'Sunroof / Panoramic Glass Roof',
      category: 'Seating & Cabin Comfort',
      availability: ov.sunroof?.[0] ?? 'Not Available',
      detail: ov.sunroof?.[1] ?? 'Fixed roof',
      highlight: true,
    },
    {
      id: 'heated-steering-wheel',
      label: 'Heated Steering Wheel',
      category: 'Seating & Cabin Comfort',
      availability: ov.heatedSteeringWheel?.[0] ?? 'Not Available',
      detail: ov.heatedSteeringWheel?.[1] ?? 'Not equipped',
    },
    {
      id: 'climate-control',
      label: 'Multi-Zone Automatic Climate Control',
      category: 'Seating & Cabin Comfort',
      availability: ov.climateControl?.[0] ?? 'Standard',
      detail: ov.climateControl?.[1] ?? 'Automatic cabin climate control',
    },
    {
      id: 'ambient-lighting',
      label: 'Multi-Colour Ambient Lighting',
      category: 'Seating & Cabin Comfort',
      availability: ov.ambientLighting?.[0] ?? 'Not Available',
      detail: ov.ambientLighting?.[1] ?? 'Standard interior lighting',
    },

    // Infotainment & Connectivity
    {
      id: 'wired-android-auto',
      label: 'Wired Android Auto (USB)',
      category: 'Infotainment & Connectivity',
      availability: ov.wiredAndroidAuto?.[0] ?? 'Standard',
      detail: ov.wiredAndroidAuto?.[1] ?? 'USB smartphone link',
      highlight: true,
    },
    {
      id: 'wireless-carplay-android',
      label: 'Wireless Android Auto & Apple CarPlay',
      category: 'Infotainment & Connectivity',
      availability: ov.wirelessCarPlayAndroid?.[0] ?? 'Optional',
      detail: ov.wirelessCarPlayAndroid?.[1] ?? 'Wireless smartphone mirroring',
    },
    {
      id: 'wireless-charger',
      label: 'Wireless Qi Phone Charging Pad',
      category: 'Infotainment & Connectivity',
      availability: ov.wirelessCharger?.[0] ?? 'Optional',
      detail: ov.wirelessCharger?.[1] ?? 'Inductive phone pad',
    },
    {
      id: 'head-up-display',
      label: 'Head-Up Display (HUD)',
      category: 'Infotainment & Connectivity',
      availability: ov.headUpDisplay?.[0] ?? 'Not Available',
      detail: ov.headUpDisplay?.[1] ?? 'Not equipped',
    },
    {
      id: 'premium-audio',
      label: 'Premium Branded Audio System',
      category: 'Infotainment & Connectivity',
      availability: ov.premiumAudio?.[0] ?? 'Optional',
      detail: ov.premiumAudio?.[1] ?? 'Standard factory audio',
    },

    // Driver Assistance & Safety
    {
      id: 'adaptive-cruise-control',
      label: 'Adaptive Cruise Control (ACC)',
      category: 'Driver Assistance & Safety',
      availability: ov.adaptiveCruiseControl?.[0] ?? 'Optional',
      detail: ov.adaptiveCruiseControl?.[1] ?? 'Radar distance cruise control',
      highlight: true,
    },
    {
      id: 'center-lane-keep',
      label: 'Center Lane Keep Assist (Lane Centering)',
      category: 'Driver Assistance & Safety',
      availability: ov.centerLaneKeep?.[0] ?? 'Not Available',
      detail: ov.centerLaneKeep?.[1] ?? 'Active steering lane centering',
      highlight: true,
    },
    {
      id: 'blind-spot-monitor',
      label: 'Blind-Spot Monitoring & Rear Cross-Traffic',
      category: 'Driver Assistance & Safety',
      availability: ov.blindSpotMonitor?.[0] ?? 'Optional',
      detail: ov.blindSpotMonitor?.[1] ?? 'Side radar blind-spot detection',
    },
    {
      id: 'camera-360',
      label: '360° Surround-View Camera',
      category: 'Driver Assistance & Safety',
      availability: ov.camera360?.[0] ?? 'Optional',
      detail: ov.camera360?.[1] ?? 'Top-down surround parking view',
    },
    {
      id: 'matrix-headlights',
      label: 'Matrix / Adaptive Glare-Free LED Headlights',
      category: 'Driver Assistance & Safety',
      availability: ov.matrixHeadlights?.[0] ?? 'Optional',
      detail: ov.matrixHeadlights?.[1] ?? 'LED lighting architecture',
    },
    {
      id: 'keyless-tailgate',
      label: 'Keyless Entry, Push-Start & Power Tailgate',
      category: 'Driver Assistance & Safety',
      availability: ov.keylessAndTailgate?.[0] ?? 'Standard',
      detail: ov.keylessAndTailgate?.[1] ?? 'Keyless convenience access',
    },

    // Electronics & Performance Limiters
    {
      id: 'electronic-soft-limiter',
      label: 'Electronic Soft Limiter (Neutral / Stationary)',
      category: 'Electronics & Performance Limiters',
      availability: softLimiterRpm ? 'Standard' : 'Not Available',
      detail: softLimiterRpm
        ? `Capped at ${softLimiterRpm.toLocaleString()} RPM stationary (${vehicle.governorAndLimiter?.limiterNote ?? 'ECU protection'})`
        : 'None (Single-speed EV motor control - no neutral revving)',
      highlight: true,
    },
    {
      id: 'redline-rpm',
      label: 'Engine Redline RPM & Hard Cut',
      category: 'Electronics & Performance Limiters',
      availability: 'Standard',
      detail: redlineRpm
        ? `${redlineRpm.toLocaleString()} RPM redline${vehicle.governorAndLimiter?.hardCutRpm ? ` · Hard cut @ ${vehicle.governorAndLimiter.hardCutRpm.toLocaleString()} RPM` : ''}`
        : `Single-Speed Electric Motor (max rotor speed ~18,000 RPM)`,
      highlight: true,
    },
    {
      id: 'electronic-speed-governor',
      label: 'Electronic Top-Speed Governor',
      category: 'Electronics & Performance Limiters',
      availability: hasGovernor ? 'Standard' : 'Not Available',
      detail: hasGovernor
        ? `Governed at ${governorKmh} km/h (${vehicle.governorAndLimiter?.governorNote ?? 'Factory speed cap'})`
        : `Ungoverned (${vehicle.performance.topSpeedKmh} km/h aero/gear limited)`,
    },
  ];

  return {
    trimId: trim.id,
    trimName: trim.name,
    standardCount: items.filter((i) => i.availability === 'Standard').length,
    optionalCount: items.filter((i) => i.availability === 'Optional').length,
    unavailableCount: items.filter((i) => i.availability === 'Not Available').length,
    items,
  };
}

/**
 * Returns the exact Redline RPM for a specific vehicle trim (accounting for high-revving special trims
 * like Panigale V4 R 16,500 RPM, Swift Sport 6,200 RPM vs 1.2L 6,000 RPM, Golf R 7,000 RPM, M4 CS 7,200 RPM).
 */
export function getTrimRedlineRpm(
  vehicle: VehicleListing,
  trim?: VehicleTrim | null
): number | null {
  if (vehicle.powertrainType === 'EV') {
    return null;
  }

  const trimRedlineOverrides: Record<string, number> = {
    'golf-8-gti': 6800,
    'golf-8-r': 7000,
    'hilux-raider': 4600,
    'hilux-legend-rs': 4600,
    'hilux-grs-3': 4600,
    'ranger-xlt-20': 4500,
    'ranger-wildtrak-v6': 4600,
    'ranger-raptor-v6': 6500,
    'm4-manual': 7200,
    'm4-comp-xdrive': 7200,
    'm4-cs': 7200,
    'swift-gl': 6000,
    'swift-glx': 6000,
    'swift-sport': 6200,
    'gt3-standard': 9000,
    'gt3-rs': 9000,
    'tucson-premium': 6500,
    'tucson-nline-awd': 4500,
    'polo-gti-stock': 6600,
    'polo-gti-stage2': 7000,
    'panigale-v4': 14500,
    'panigale-v4-s': 15000,
    'gs-pure': 9000,
    'gs-trophy-demo': 9000,
    'yamaha-r1-std': 14500,
    'yamaha-r1m': 14500,
    'cc-xi-petrol': 6000,
    'cc-xs-hybrid': 6000,
    'cc-xr-hybrid-demo': 6000,
    'q8-55-tfsie': 6500,
    'q8-60-tfsie-comp': 6500,
  };

  if (trim && trimRedlineOverrides[trim.id] !== undefined) {
    return trimRedlineOverrides[trim.id];
  }

  if (trim && trim.torquePowerCurve.length > 0) {
    const curveMax = Math.max(...trim.torquePowerCurve.map((p) => p.rpm));
    if (curveMax > 0) return curveMax;
  }

  return (
    vehicle.engineSpec?.redlineRpm ??
    vehicle.governorAndLimiter?.hardCutRpm ??
    (vehicle.torquePowerCurve.length > 0
      ? Math.max(...vehicle.torquePowerCurve.map((p) => p.rpm))
      : null)
  );
}
