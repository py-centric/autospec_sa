import { VehicleListing } from '../types/vehicle';

export type ParkAutonomyLevel =
  | 'Full Autonomous Hands-Free'
  | 'Semi-Autonomous Steering Assist'
  | 'Ultrasonic Guidance with Maneuver Braking'
  | 'Manual Visual Guidance with Trajectory'
  | 'Motorcycle Stand & Hill-Hold Sensors';

export type PdcSensorCoverageType =
  | '360° Surround Ultrasonic (12 Sensors + 4 Cameras)'
  | 'Front & Rear Ultrasonic (8 Sensors + Rear Camera)'
  | 'Rear Ultrasonic (4 Sensors + Rear Camera)'
  | 'Rear Ultrasonic Only (4 Sensors)'
  | 'Not Equipped (Motorcycle / Raw)';

export type KeyToAppPairingTech =
  | 'Digital Key Plus (Ultra-Wideband UWB & NFC via Apple/Google Wallet)'
  | 'Bluetooth Low Energy (BLE) & Telematics Cloud (In-Car QR Scan)'
  | 'Cellular Telematics Modem & VIN Pairing (In-Car Consent)'
  | 'Physical Key Fob Only (No Connected Smartphone App)';

export interface ParkingFeatureCapability {
  supported: boolean;
  title: string;
  summary: string;
  autonomyMode: 'Hands & Feet Free' | 'Automated Steering Only' | 'Driver Assisted' | 'Not Supported';
}

export interface RemoteControlAction {
  id: string;
  name: string;
  category: 'Access & Security' | 'Engine & Climate' | 'Parking & Maneuver' | 'Vehicle Status & Range';
  description: string;
  accessibleVia: 'Key & App' | 'App Only' | 'Key Only';
  isSupported: boolean;
}

export interface ParkingAndAutonomousSpec {
  vehicleId: string;
  trimId: string;
  autonomyLevel: ParkAutonomyLevel;
  autonomyLevelSummary: string;
  parkAssistSystemName: string;
  parkAssistType: 'Automated' | 'Semi-Automated' | 'Manual with Trajectory' | 'Manual Ultrasonic' | 'None';
  pdcSensorCoverage: PdcSensorCoverageType;
  sensorCountTotal: number;
  cameraSystem: string;
  
  // Specific Autonomous Parking capabilities
  parallelParking: ParkingFeatureCapability;
  bayPerpendicularParking: ParkingFeatureCapability;
  parkOutAssistance: ParkingFeatureCapability;
  reverseManoeuvreMemory: {
    supported: boolean;
    distanceMeters: number;
    systemName: string;
    description: string;
  };
  lowSpeedManoeuvreBraking: {
    supported: boolean;
    systemName: string;
    description: string;
  };
  trailerReverseAssist: {
    supported: boolean;
    title?: string;
    systemName: string;
    description: string;
  };

  // Connected Key & Smartphone App Telematics Controls
  supportsSmartphoneApp: boolean;
  appName: string;
  appSubscriptionNote: string;
  keyFobHardware: string;
  keyToAppPairingCapability: KeyToAppPairingTech;
  digitalKeySharingAllowed: boolean;
  digitalKeySharingDetail: string;

  remoteParkingSupported: boolean;
  remoteParkingMechanism: string;
  remoteParkingMaxDistanceM: number;

  remoteStartSupported: boolean;
  remoteStartMechanism: string;
  remoteStartRuntimeMinutes: number;

  climatePreConditioningSupported: boolean;
  climatePreConditioningDetail: string;

  availableRemoteControls: RemoteControlAction[];
  saNetworkNote: string;
}

export function getVehicleParkingAndAutonomousSpec(
  vehicle: VehicleListing,
  activeTrimId?: string
): ParkingAndAutonomousSpec {
  const vId = vehicle.id.toLowerCase();
  const trim = (activeTrimId
    ? vehicle.trims.find((t) => t.id === activeTrimId)
    : undefined) ?? vehicle.trims[0];
  const trimId = trim?.id ?? 'default';
  const trimLower = trim?.name.toLowerCase() ?? '';
  const isMoto = vehicle.category === 'motorbike';

  // --------------------------------------------------------------------------
  // 1. MOTORCYCLES (BMW R1250GS, Yamaha R1, Honda Africa Twin)
  // --------------------------------------------------------------------------
  if (isMoto) {
    const isBmwBike = vId.includes('r1250') || vId.includes('bmw');
    return {
      vehicleId: vehicle.id,
      trimId,
      autonomyLevel: 'Motorcycle Stand & Hill-Hold Sensors',
      autonomyLevelSummary:
        'Motorcycle platform without passenger-car park assist. Features side-stand engine cut-off, center-stand balance, and Hill Start Control (HSC).',
      parkAssistSystemName: isBmwBike
        ? 'BMW Motorrad Hill Start Control Pro (HSC Pro) & Side-Stand Interlock'
        : 'Side-Stand Ignition Safety Cut-Off & Hill-Hold Sensor',
      parkAssistType: 'None',
      pdcSensorCoverage: 'Not Equipped (Motorcycle / Raw)',
      sensorCountTotal: 0,
      cameraSystem: 'None (Motorcycle Cockpit)',
      parallelParking: {
        supported: false,
        title: 'Parallel Parking Assist',
        summary: 'Manual rider maneuver onto side or center stand.',
        autonomyMode: 'Not Supported',
      },
      bayPerpendicularParking: {
        supported: false,
        title: 'Perpendicular Bay Parking',
        summary: 'Manual rider parking maneuver.',
        autonomyMode: 'Not Supported',
      },
      parkOutAssistance: {
        supported: false,
        title: 'Park-Out Assist',
        summary: 'Manual rider pushback.',
        autonomyMode: 'Not Supported',
      },
      reverseManoeuvreMemory: {
        supported: false,
        distanceMeters: 0,
        systemName: 'N/A',
        description: 'No automated reverse gear or steering assist.',
      },
      lowSpeedManoeuvreBraking: {
        supported: true,
        systemName: isBmwBike ? 'BMW Dynamic Brake Control (DBC)' : 'Lean-Sensitive ABS Pro',
        description:
          'Prevents unintended forward roll and stabilizes bike during low-speed incline parking stops.',
      },
      trailerReverseAssist: {
        supported: false,
        systemName: 'N/A',
        description: 'Not applicable to motorcycles.',
      },
      supportsSmartphoneApp: true,
      appName: isBmwBike ? 'BMW Motorrad Connected' : 'MyRide / Y-Connect App',
      appSubscriptionNote: 'Free lifetime app access with Bluetooth telemetry sync',
      keyFobHardware: isBmwBike
        ? 'Keyless Ride Transponder Fob (Radio Proximity 1.5m)'
        : 'Transponder Encrypted Ignition Key',
      keyToAppPairingCapability:
        'Bluetooth Low Energy (BLE) & Telematics Cloud (In-Car QR Scan)',
      digitalKeySharingAllowed: false,
      digitalKeySharingDetail:
        'Physical smart transponder fob required for ignition and fuel cap lock release.',
      remoteParkingSupported: false,
      remoteParkingMechanism: 'Not Supported on 2-Wheel Platforms',
      remoteParkingMaxDistanceM: 0,
      remoteStartSupported: false,
      remoteStartMechanism: 'Not Supported (Clutch & Stand Safety Interlock Required)',
      remoteStartRuntimeMinutes: 0,
      climatePreConditioningSupported: false,
      climatePreConditioningDetail:
        'Heated grips and heated seat can be switched on via handlebar controls once engine is running.',
      availableRemoteControls: [
        {
          id: 'bike-telemetry',
          name: 'Ride Telemetry & Lean Angle Log',
          category: 'Vehicle Status & Range',
          description:
            'Review maximum left/right lean angles, acceleration G-forces, and fuel range from your phone.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'bike-tyre-pressures',
          name: 'Tyre Pressure Monitor (RDC/TPMS)',
          category: 'Vehicle Status & Range',
          description:
            'Check front and rear cold tyre pressures before rolling out of the garage.',
          accessibleVia: 'App Only',
          isSupported: isBmwBike,
        },
        {
          id: 'bike-gps-locate',
          name: 'Last Parked GPS Location',
          category: 'Access & Security',
          description: 'Pinpoints exact parked coordinates on Google Maps.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'bike-service-status',
          name: 'Service Interval & Battery Health',
          category: 'Vehicle Status & Range',
          description:
            'Tracks 10,000 km maintenance schedules and 12V AGM/Lithium battery charge state.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
      ],
      saNetworkNote:
        'Bluetooth BLE connection to smartphone; offline GPS map caching available for Karoo / Lesotho remote passes.',
    };
  }

  // --------------------------------------------------------------------------
  // 2. BMW M4 COMPETITION (M xDrive / Coupe / CS)
  // --------------------------------------------------------------------------
  if (vId.includes('bmw-m4') || vId.includes('m4-comp')) {
    const isCs = trimId.includes('cs');
    return {
      vehicleId: vehicle.id,
      trimId,
      autonomyLevel: isCs
        ? 'Semi-Autonomous Steering Assist'
        : 'Full Autonomous Hands-Free',
      autonomyLevelSummary:
        'BMW Parking Assistant Plus featuring 3D 360° Surround Cameras, 50-metre automated Reversing Assistant, and MyBMW App Remote Control Parking.',
      parkAssistSystemName: 'BMW Parking Assistant Plus with 3D 360° Surround View',
      parkAssistType: 'Automated',
      pdcSensorCoverage: '360° Surround Ultrasonic (12 Sensors + 4 Cameras)',
      sensorCountTotal: 12,
      cameraSystem:
        'Surround-View 360° Cameras (Front Bumper, Heated Wing Mirrors, Rear Hatch) with 3D Virtual Drone Perspective and Remote 3D View',
      parallelParking: {
        supported: true,
        title: 'Autonomous Parallel Parking',
        summary:
          'Scans parallel gaps at up to 35 km/h. Automatically steers, selects drive/reverse gears, accelerates, and brakes into space with curb distance buffer.',
        autonomyMode: 'Hands & Feet Free',
      },
      bayPerpendicularParking: {
        supported: true,
        title: 'Autonomous Bay / 90° Parking',
        summary:
          'Identifies bay parking lines and surrounding vehicles; completes entry forwards or backwards in a single fluid maneuver.',
        autonomyMode: 'Hands & Feet Free',
      },
      parkOutAssistance: {
        supported: true,
        title: 'Park-Out Assist',
        summary:
          'Automatically maneuvers out of tight parallel street spots into traffic with pedestrian and cross-traffic radar monitoring.',
        autonomyMode: 'Hands & Feet Free',
      },
      reverseManoeuvreMemory: {
        supported: true,
        distanceMeters: 50,
        systemName: 'BMW 50-Metre Reversing Assistant',
        description:
          'Stores the exact steering inputs of the last 50 metres driven forwards at under 36 km/h. Automatically reverses out of dead-end alleys, tight parking garages, or narrow driveways hands-free.',
      },
      lowSpeedManoeuvreBraking: {
        supported: true,
        systemName: 'Active PDC with Emergency Collision Braking',
        description:
          'Automatically slams mechanical brakes if an obstacle, high curb, or crossing pedestrian is detected during reverse parking up to 5 km/h.',
      },
      trailerReverseAssist: {
        supported: false,
        systemName: 'N/A',
        description: 'Towbar not certified on M4 Competition / CS high-downforce rear diffuser.',
      },
      supportsSmartphoneApp: true,
      appName: 'MyBMW App (BMW ConnectedDrive SA)',
      appSubscriptionNote:
        'Standard 3-year ConnectedPackage Professional included; renewable via BMW ConnectedDrive Portal SA',
      keyFobHardware:
        'BMW Display Key with Colour Touchscreen + Standard M Proximity Key with Carbon Spine',
      keyToAppPairingCapability:
        'Digital Key Plus (Ultra-Wideband UWB & NFC via Apple/Google Wallet)',
      digitalKeySharingAllowed: true,
      digitalKeySharingDetail:
        'Share encrypted digital car keys via Apple Wallet iMessage or WhatsApp with up to 5 friends/family, with optional speed & horsepower valet limiters.',
      remoteParkingSupported: !isCs,
      remoteParkingMechanism: isCs
        ? 'In-Cabin Automated Assistant Only (Remote Phone Drive omitted on lightweight CS)'
        : 'Remote Control Parking via MyBMW Smartphone App - guide the M4 in and out of tight garage bays from outside vehicle up to 6m away',
      remoteParkingMaxDistanceM: isCs ? 0 : 6,
      remoteStartSupported: true,
      remoteStartMechanism:
        'Remote Engine Start via Key Fob (3x press on Lock button) or via MyBMW App timer; starts twin-turbo S58 engine with exhaust valves closed to idle quietly',
      remoteStartRuntimeMinutes: 15,
      climatePreConditioningSupported: true,
      climatePreConditioningDetail:
        'Full cabin pre-conditioning: pre-cools cabin to target temperature, activates ventilated or heated M sport seats, and pre-heats steering wheel prior to departure.',
      availableRemoteControls: [
        {
          id: 'remote-start-m4',
          name: 'Remote Engine Start',
          category: 'Engine & Climate',
          description:
            'Start S58 twin-turbo engine from key fob or phone up to 15 minutes before trip to warm oil and stabilize fluids.',
          accessibleVia: 'Key & App',
          isSupported: true,
        },
        {
          id: 'remote-climate-m4',
          name: 'Cabin Climate Pre-Conditioning',
          category: 'Engine & Climate',
          description:
            'Pre-cool cabin against South African summer sun (target 21°C) with seat ventilation sync.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'remote-parking-m4',
          name: 'Remote Control Parking Maneuver',
          category: 'Parking & Maneuver',
          description:
            'Stand beside vehicle and glide car forward or backward into tight garages using finger sliders on your smartphone.',
          accessibleVia: 'App Only',
          isSupported: !isCs,
        },
        {
          id: 'remote-3d-view-m4',
          name: 'Remote 3D Camera Snapshot',
          category: 'Access & Security',
          description:
            'Captures a live 360° photo of vehicle surroundings and streams it to your phone anywhere in South Africa.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'remote-lock-m4',
          name: 'Remote Lock / Unlock & Window Vent',
          category: 'Access & Security',
          description:
            'Lock or unlock doors, crack open side windows, or unlatch powered boot lid remotely.',
          accessibleVia: 'Key & App',
          isSupported: true,
        },
        {
          id: 'remote-locate-m4',
          name: 'Horn & Headlight Locator',
          category: 'Access & Security',
          description:
            'Flash BMW Laserlights and chirp alarm horn to locate vehicle in crowded Sandton City or airport parking lots.',
          accessibleVia: 'Key & App',
          isSupported: true,
        },
        {
          id: 'remote-tyre-m4',
          name: 'Real-Time Tyre Pressure & Temp Sync',
          category: 'Vehicle Status & Range',
          description:
            'Displays individual cold and hot bar/psi tyre pressures and carcass temperatures directly in the app.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
      ],
      saNetworkNote:
        'Equipped with 4G LTE eSIM supporting Vodacom & MTN South African cellular towers with zero roaming charges.',
    };
  }

  // --------------------------------------------------------------------------
  // 3. VOLKSWAGEN GOLF 8 GTI & GOLF 8 R
  // --------------------------------------------------------------------------
  if (vId.includes('golf') || vId.includes('gti')) {
    const isR = trimId.includes('r') || trimLower.includes('golf r');
    return {
      vehicleId: vehicle.id,
      trimId,
      autonomyLevel: 'Full Autonomous Hands-Free',
      autonomyLevelSummary:
        'Volkswagen Park Assist Plus with Trained Memory Parking, 12 ultrasonic PDC sensors, and We Connect mobile telematics.',
      parkAssistSystemName:
        'VW Park Assist Plus with Trained Memory Parking & Maneuver Braking',
      parkAssistType: 'Automated',
      pdcSensorCoverage: '360° Surround Ultrasonic (12 Sensors + 4 Cameras)',
      sensorCountTotal: 12,
      cameraSystem:
        'Rear View Camera with Dynamic Steering Guide Lines, 180° Wide-Angle Cross-Traffic View, and Flank Obstacle Radar',
      parallelParking: {
        supported: true,
        title: 'Autonomous Parallel Parking',
        summary:
          'Identifies parking spaces on left or right. Controls electric power steering, DSG shifting, and braking into spaces as small as car length + 0.8m.',
        autonomyMode: 'Hands & Feet Free',
      },
      bayPerpendicularParking: {
        supported: true,
        title: 'Autonomous 90° Bay Parking',
        summary:
          'Supports both reverse and nose-first automated bay parking with automatic curb protection.',
        autonomyMode: 'Hands & Feet Free',
      },
      parkOutAssistance: {
        supported: true,
        title: 'Park-Out Assist',
        summary:
          'Automatically guides the Golf out of parallel street parking spaces into moving traffic.',
        autonomyMode: 'Hands & Feet Free',
      },
      reverseManoeuvreMemory: {
        supported: true,
        distanceMeters: 50,
        systemName: 'VW Trained Memory Parking',
        description:
          'Records and repeats up to 5 custom recurring parking maneuvers up to 50 metres each (e.g. tight carport or residential gate clearance).',
      },
      lowSpeedManoeuvreBraking: {
        supported: true,
        systemName: 'Manoeuvre Braking Function',
        description:
          'Autonomous emergency braking between 1.5 and 10 km/h prevents bumper scuffs against pillars, bollards, and low walls.',
      },
      trailerReverseAssist: {
        supported: false,
        systemName: 'Trailer Assist (Optional Towbar Only)',
        description:
          'Trailer Assist is available if factory folding towbar option is fitted; standard Golf GTI/R diffusers omit towbar.',
      },
      supportsSmartphoneApp: true,
      appName: 'Volkswagen App / We Connect ID',
      appSubscriptionNote:
        'VW We Connect Plus active for initial 3 years from South African retail delivery date',
      keyFobHardware:
        'VW High-Gloss Smart Proximity Key with Push-Button Keyless Access (Kessy Advanced)',
      keyToAppPairingCapability:
        'Cellular Telematics Modem & VIN Pairing (In-Car Consent)',
      digitalKeySharingAllowed: false,
      digitalKeySharingDetail:
        'Physical Kessy smart key fob required for drive readiness on South African specification Golf 8.',
      remoteParkingSupported: false,
      remoteParkingMechanism:
        'In-Vehicle Automated Parking Only (Remote phone movement reserved for Touareg)',
      remoteParkingMaxDistanceM: 0,
      remoteStartSupported: false,
      remoteStartMechanism:
        'Not Supported on European / SA Golf 8 specification due to immobiliser insurance regulations',
      remoteStartRuntimeMinutes: 0,
      climatePreConditioningSupported: true,
      climatePreConditioningDetail:
        'Timed ventilation pre-cooling: activates Climatronic blower fans to purge Highveld solar cabin heat before departure.',
      availableRemoteControls: [
        {
          id: 'vw-remote-lock',
          name: 'Remote Door Lock & Window Closure',
          category: 'Access & Security',
          description:
            'Lock or unlock doors and roll up forgotten open windows or sunroof from anywhere in SA.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'vw-ventilation',
          name: 'Auxiliary Pre-Ventilation Timer',
          category: 'Engine & Climate',
          description:
            'Schedules fresh air ventilation to run 15 minutes before daily afternoon commute.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'vw-honk-flash',
          name: 'Honk & Flash Car Finder',
          category: 'Access & Security',
          description:
            'Triggers headlights and dual horn to pinpoint your Golf in large parkades.',
          accessibleVia: 'Key & App',
          isSupported: true,
        },
        {
          id: 'vw-vehicle-health',
          name: 'Vehicle Health & Inspection Report',
          category: 'Vehicle Status & Range',
          description:
            'Inspects brake pad wear warnings, engine oil levels, washer fluid, and next service km.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'vw-geofence',
          name: 'Speed & Geofence Boundary Alerts',
          category: 'Access & Security',
          description:
            'Sends push notifications to your phone if valet or workshop drivers exceed speed or area limits.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'vw-tyre-pressures',
          name: 'Indirect TPMS Reset & Status',
          category: 'Vehicle Status & Range',
          description: 'Monitors ABS rolling circumference tyre pressure calibration.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
      ],
      saNetworkNote:
        'Integrated eSIM on Vodacom South Africa cellular network with real-time telematics sync.',
    };
  }

  // --------------------------------------------------------------------------
  // 4. FORD RANGER NEXT-GEN (Wildtrak V6 / Raptor / XLT)
  // --------------------------------------------------------------------------
  if (vId.includes('ranger') || vId.includes('raptor')) {
    const isWildtrakOrRaptor =
      trimId.includes('wildtrak') || trimId.includes('raptor') || trimLower.includes('v6');
    return {
      vehicleId: vehicle.id,
      trimId,
      autonomyLevel: isWildtrakOrRaptor
        ? 'Full Autonomous Hands-Free'
        : 'Semi-Autonomous Steering Assist',
      autonomyLevelSummary:
        'Ford Active Park Assist 2.0 with Full Automated Maneuvering, Pro Trailer Backup Assist, 360° Trail Camera, and FordPass Remote Engine Start.',
      parkAssistSystemName: isWildtrakOrRaptor
        ? 'Ford Active Park Assist 2.0 with Pro Trailer Backup Assist'
        : 'Park Distance Control with Rear Camera Guidance',
      parkAssistType: isWildtrakOrRaptor ? 'Automated' : 'Semi-Automated',
      pdcSensorCoverage: isWildtrakOrRaptor
        ? '360° Surround Ultrasonic (12 Sensors + 4 Cameras)'
        : 'Front & Rear Ultrasonic (8 Sensors + Rear Camera)',
      sensorCountTotal: isWildtrakOrRaptor ? 12 : 8,
      cameraSystem: isWildtrakOrRaptor
        ? '360° Split-View Cameras with Off-Road Forward Trail Camera and Wheel-Track Trajectory'
        : 'Rear View Camera with Hitch Guidance Line',
      parallelParking: {
        supported: isWildtrakOrRaptor,
        title: 'Autonomous Parallel Parking',
        summary:
          'Press and hold the Park Assist button. The truck automatically steers, selects 10-speed transmission gears, accelerates, and brakes into parallel bays.',
        autonomyMode: isWildtrakOrRaptor ? 'Hands & Feet Free' : 'Not Supported',
      },
      bayPerpendicularParking: {
        supported: isWildtrakOrRaptor,
        title: 'Autonomous 90° Bay Parking',
        summary:
          'Guides the full-size 5.36m bakkie into standard shopping mall parking bays with zero steering or pedal input required from driver.',
        autonomyMode: isWildtrakOrRaptor ? 'Hands & Feet Free' : 'Not Supported',
      },
      parkOutAssistance: {
        supported: isWildtrakOrRaptor,
        title: 'Park-Out Assist',
        summary:
          'Steers the bakkie out of tight parallel street spots into traffic with cross-traffic radar monitoring.',
        autonomyMode: isWildtrakOrRaptor ? 'Hands & Feet Free' : 'Not Supported',
      },
      reverseManoeuvreMemory: {
        supported: false,
        distanceMeters: 0,
        systemName: 'N/A',
        description: 'Reversing memory not equipped; uses 360° camera trail guide lines instead.',
      },
      lowSpeedManoeuvreBraking: {
        supported: true,
        systemName: 'Reverse Brake Assist (RBA)',
        description:
          'Senses cross-traffic vehicles, cyclists, and low obstacles when reversing out of bays and automatically applies emergency brakes.',
      },
      trailerReverseAssist: {
        supported: isWildtrakOrRaptor,
        title: 'Pro Trailer Backup Assist',
        systemName: 'Ford Pro Trailer Backup Assist with Rotary In-Cabin Dial',
        description:
          'Rotate the dash knob in the direction you want the trailer or boat to turn. The Ranger automatically calculates steering geometry and turns the front wheels autonomously!',
      },
      supportsSmartphoneApp: true,
      appName: 'FordPass App (Ford South Africa)',
      appSubscriptionNote:
        'Complimentary lifetime FordPass Connect connectivity included with Ford SA modem',
      keyFobHardware:
        'Ford Intelligent Access Smart Key Fob with Remote Start, Tailgate Drop & Panic Alarm',
      keyToAppPairingCapability:
        'Cellular Telematics Modem & VIN Pairing (In-Car Consent)',
      digitalKeySharingAllowed: false,
      digitalKeySharingDetail:
        'Physical smart key fob required to drive; FordPass mobile app supports multiple authorized family accounts.',
      remoteParkingSupported: false,
      remoteParkingMechanism:
        'In-Cabin One-Touch Autonomous Parking (Remote phone-drive not certified for heavy bakkies in SA)',
      remoteParkingMaxDistanceM: 0,
      remoteStartSupported: true,
      remoteStartMechanism:
        'FordPass Remote Engine Start via Smartphone App from anywhere in South Africa; starts 3.0L V6 / 2.0L Bi-Turbo with doors locked and hazard lights flashing',
      remoteStartRuntimeMinutes: 15,
      climatePreConditioningSupported: true,
      climatePreConditioningDetail:
        'Auto Climate Sync: in summer it runs dual-zone AC at maximum cold; in winter it turns on cabin heaters, heated front seats, and heated steering wheel.',
      availableRemoteControls: [
        {
          id: 'ford-remote-start',
          name: 'Remote Engine Start & Cancel',
          category: 'Engine & Climate',
          description:
            'Start the turbo diesel or petrol V6 engine from your smartphone to cool the cabin before climbing in.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'ford-zone-lighting',
          name: 'Zone Exterior Perimeter Lighting',
          category: 'Parking & Maneuver',
          description:
            'Turn on individual 360° exterior LED worklight zones (Front, Sides, Bed) from your phone while camping or hitching trailers at night.',
          accessibleVia: 'App Only',
          isSupported: isWildtrakOrRaptor,
        },
        {
          id: 'ford-trailer-check',
          name: 'Trailer Light Check Sequence',
          category: 'Parking & Maneuver',
          description:
            'Triggers an automated sequential brake, indicator, and reverse light test so one person can verify trailer lights without assistance.',
          accessibleVia: 'App Only',
          isSupported: isWildtrakOrRaptor,
        },
        {
          id: 'ford-remote-lock',
          name: 'Remote Lock & Unlock with Proximity Confirm',
          category: 'Access & Security',
          description: 'Lock or unlock the double-cab and secure load bin from your phone.',
          accessibleVia: 'Key & App',
          isSupported: true,
        },
        {
          id: 'ford-oil-life',
          name: 'Engine Oil Life & DPF Soot Status',
          category: 'Vehicle Status & Range',
          description:
            'Monitors engine oil degradation percentage and Diesel Particulate Filter (DPF) regeneration health.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'ford-tyre-pressures',
          name: 'Individual TPMS Pressure Readout',
          category: 'Vehicle Status & Range',
          description:
            'Live kPa / PSI readout for all four wheels plus trailer TPMS sensors if paired.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
      ],
      saNetworkNote:
        'Embedded 4G LTE telematics modem connecting via MTN / Vodacom cell towers across Southern Africa.',
    };
  }

  // --------------------------------------------------------------------------
  // 5. AUDI Q8 55/60 TFSI e (PHEV Quattro)
  // --------------------------------------------------------------------------
  if (vId.includes('q8') || vId.includes('audi')) {
    return {
      vehicleId: vehicle.id,
      trimId,
      autonomyLevel: 'Full Autonomous Hands-Free',
      autonomyLevelSummary:
        'Audi Remote Park Assist Plus with Smartphone Maneuvering, 3D 360° Cameras, and myAudi PHEV Auxiliary Climate Pre-Conditioning.',
      parkAssistSystemName:
        'Audi Park Assist Plus with Remote Parking via myAudi App',
      parkAssistType: 'Automated',
      pdcSensorCoverage: '360° Surround Ultrasonic (12 Sensors + 4 Cameras)',
      sensorCountTotal: 12,
      cameraSystem:
        '360° Surround View Cameras with Virtual 3D Top-Down Orbit, Rim Protection Zoom, and Reversing Guide Path',
      parallelParking: {
        supported: true,
        title: 'Autonomous Parallel Parking',
        summary:
          'Fully autonomous entry and exit from parallel street bays using central zFAS driver assistance controller.',
        autonomyMode: 'Hands & Feet Free',
      },
      bayPerpendicularParking: {
        supported: true,
        title: 'Autonomous 90° Bay Parking',
        summary:
          'Autonomously reverses into narrow shopping centre parking bays with automatic clearance checking on side mirrors.',
        autonomyMode: 'Hands & Feet Free',
      },
      parkOutAssistance: {
        supported: true,
        title: 'Park-Out Assist',
        summary:
          'Autonomously drives out of tight parking spots with cross-traffic radar emergency braking.',
        autonomyMode: 'Hands & Feet Free',
      },
      reverseManoeuvreMemory: {
        supported: true,
        distanceMeters: 50,
        systemName: 'Audi Maneuver Assist & Path Memory',
        description:
          'Remembers multi-point steering paths into tight residential garages and performs repeat entries automatically.',
      },
      lowSpeedManoeuvreBraking: {
        supported: true,
        systemName: 'Audi Pre Sense 360° Maneuver Emergency Braking',
        description:
          'Ultrasonic and radar fusion automatically stops the vehicle to prevent wheel rim scraping and bumper impacts below 10 km/h.',
      },
      trailerReverseAssist: {
        supported: true,
        systemName: 'Audi Trailer Maneuvering Assist',
        description:
          'Allows the driver to aim the trailer using the MMI rotary controller; Q8 automatically calculates opposite counter-steering.',
      },
      supportsSmartphoneApp: true,
      appName: 'myAudi App (Audi connect SA)',
      appSubscriptionNote:
        'Audi connect Navigation & Infotainment plus remote services active for 3 years',
      keyFobHardware:
        'Audi Advanced Key Smart Fob with Proximity Access, Gesture Tailgate & Comfort Key',
      keyToAppPairingCapability:
        'Digital Key Plus (Ultra-Wideband UWB & NFC via Apple/Google Wallet)',
      digitalKeySharingAllowed: true,
      digitalKeySharingDetail:
        'Audi connect Digital Key lets you store your car key in your smartphone wallet and share digital keys with family.',
      remoteParkingSupported: true,
      remoteParkingMechanism:
        'Remote Park Assist Plus: step out of the Q8 and hold the parking button on the myAudi smartphone app to glide the SUV into tight garages or carports autonomously',
      remoteParkingMaxDistanceM: 8,
      remoteStartSupported: true,
      remoteStartMechanism:
        'High-Voltage Electric Pre-Conditioning: boots electric climate compressor directly from the 17.9 kWh PHEV lithium battery without starting the V6 petrol engine',
      remoteStartRuntimeMinutes: 30,
      climatePreConditioningSupported: true,
      climatePreConditioningDetail:
        'Auxiliary Electric Climate Control: cools or heats the cabin quietly on battery power, defrosts windscreens, and warms front seats and steering wheel.',
      availableRemoteControls: [
        {
          id: 'audi-remote-park',
          name: 'Remote Smartphone Park Assist',
          category: 'Parking & Maneuver',
          description:
            'Maneuver the large Q8 in and out of narrow garages or tight carports using continuous touch gestures on your phone.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'audi-aux-climate',
          name: 'Auxiliary Electric Climate Pre-Conditioning',
          category: 'Engine & Climate',
          description:
            'Heats or cools cabin to 21°C on high-voltage battery power before departure with zero tailpipe emissions.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'audi-charging-timer',
          name: 'PHEV Charging Schedule & Timer',
          category: 'Vehicle Status & Range',
          description:
            'Schedule overnight home charging during off-peak electricity hours and monitor battery state of charge (SoC).',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'audi-remote-lock',
          name: 'Remote Lock & Tailgate Status',
          category: 'Access & Security',
          description:
            'Verify locked status, remotely lock/unlock doors, and check window and sunroof positions.',
          accessibleVia: 'Key & App',
          isSupported: true,
        },
        {
          id: 'audi-car-finder',
          name: 'GPS Car Finder & Route Send',
          category: 'Access & Security',
          description:
            'Pinpoints parked location and allows sending navigation destinations directly from phone to MMI Navigation Plus.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
      ],
      saNetworkNote:
        'Audi connect LTE embedded SIM roaming across Vodacom and MTN South Africa high-speed data networks.',
    };
  }

  // --------------------------------------------------------------------------
  // 6. TOYOTA HILUX 2.8 GD-6 (Legend RS / GR-Sport III / Raider)
  // --------------------------------------------------------------------------
  if (vId.includes('hilux') || vId.includes('toyota')) {
    const isLegend = trimId.includes('legend') || trimId.includes('gr-sport');
    return {
      vehicleId: vehicle.id,
      trimId,
      autonomyLevel: 'Ultrasonic Guidance with Maneuver Braking',
      autonomyLevelSummary:
        'Toyota Park Distance Control with 360° Panoramic View Monitor (PVM) and MyToyota Connected Telematics.',
      parkAssistSystemName: isLegend
        ? 'Toyota Panoramic View Monitor (360° PVM) with Front & Rear PDC Sensors'
        : 'Toyota Reverse Parking Camera & Rear PDC',
      parkAssistType: 'Manual with Trajectory',
      pdcSensorCoverage: isLegend
        ? 'Front & Rear Ultrasonic (8 Sensors + Rear Camera)'
        : 'Rear Ultrasonic Only (4 Sensors)',
      sensorCountTotal: isLegend ? 8 : 4,
      cameraSystem: isLegend
        ? '360° Panoramic View Monitor (Front Grille, Wing Mirrors, Tailgate) with Top-Down Birdseye Display'
        : 'Tailgate-Mounted High-Definition Reverse Camera with Trajectory Lines',
      parallelParking: {
        supported: false,
        title: 'Parallel Parking Assist',
        summary:
          'Manual steering by driver using audible tone pitch and PVM split-screen guidelines on the 8-inch infotainment display.',
        autonomyMode: 'Driver Assisted',
      },
      bayPerpendicularParking: {
        supported: false,
        title: 'Perpendicular Bay Parking',
        summary:
          'Manual steering aided by reversing camera guideline overlays and rear ultrasonic proximity beeps.',
        autonomyMode: 'Driver Assisted',
      },
      parkOutAssistance: {
        supported: false,
        title: 'Park-Out Assist',
        summary: 'Driver-controlled with Rear Cross-Traffic Alert (RCTA) warning chimes.',
        autonomyMode: 'Driver Assisted',
      },
      reverseManoeuvreMemory: {
        supported: false,
        distanceMeters: 0,
        systemName: 'N/A',
        description: 'No automated steering memory on hydraulic/electronic Hilux power steering.',
      },
      lowSpeedManoeuvreBraking: {
        supported: isLegend,
        systemName: 'Rear Cross-Traffic Alert with Brake Intervention (RCTA-B)',
        description:
          'Detects approaching vehicles while reversing from blind angle bays and automatically pulses brakes to prevent collisions.',
      },
      trailerReverseAssist: {
        supported: false,
        systemName: 'Towbar Guideline Overlay',
        description:
          'Reversing camera includes an exact towball alignment line to back directly onto trailer hitches.',
      },
      supportsSmartphoneApp: true,
      appName: 'MyToyota App (Toyota Connect South Africa)',
      appSubscriptionNote:
        'Complimentary 15GB in-car Wi-Fi data & tracking services active from South African delivery date',
      keyFobHardware: isLegend
        ? 'Toyota Smart Entry Proximity Key with Push-Button Start & Panic Button'
        : 'Jackknife Remote Key Fob with Central Locking',
      keyToAppPairingCapability:
        'Cellular Telematics Modem & VIN Pairing (In-Car Consent)',
      digitalKeySharingAllowed: false,
      digitalKeySharingDetail:
        'Physical encrypted transponder key required for immobiliser bypass and ignition authorization.',
      remoteParkingSupported: false,
      remoteParkingMechanism:
        'Not Supported (Rugged overland platform engineered for manual driver authority)',
      remoteParkingMaxDistanceM: 0,
      remoteStartSupported: false,
      remoteStartMechanism:
        'Not Supported on South African Hilux specification due to insurance tracking standards',
      remoteStartRuntimeMinutes: 0,
      climatePreConditioningSupported: false,
      climatePreConditioningDetail:
        'Dual-zone automatic climate control operates once the 2.8 GD-6 engine is started.',
      availableRemoteControls: [
        {
          id: 'toyota-gps-track',
          name: 'Live GPS Tracking & Stolen Vehicle Recovery',
          category: 'Access & Security',
          description:
            'Integrated telematics module with direct Netstar / Cartrack dispatch link for South African recovery.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'toyota-logbook',
          name: 'Electronic SARS Tax Logbook',
          category: 'Vehicle Status & Range',
          description:
            'Automatically logs business and private trips with mileage and date timestamps for South African tax compliance.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'toyota-battery-health',
          name: '12V Auxiliary Battery Health Monitor',
          category: 'Vehicle Status & Range',
          description:
            'Alerts your phone if the dual-battery overland fridge or spotlights drain the cranking battery below 11.8V.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'toyota-service-book',
          name: 'Service Booking & History Record',
          category: 'Vehicle Status & Range',
          description:
            'Direct online booking with certified Toyota South Africa dealership network and warranty validation.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'toyota-fuel-range',
          name: 'Fuel Level & Km-To-Empty Range',
          category: 'Vehicle Status & Range',
          description:
            'Live diesel volume monitoring in the standard 80-litre tank.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
      ],
      saNetworkNote:
        'Factory-installed telematics modem operating on Vodacom South Africa cellular network with built-in Wi-Fi hotspot.',
    };
  }

  // --------------------------------------------------------------------------
  // 7. PORSCHE 911 GT3 / TOURING
  // --------------------------------------------------------------------------
  if (vId.includes('porsche') || vId.includes('gt3')) {
    return {
      vehicleId: vehicle.id,
      trimId,
      autonomyLevel: 'Manual Visual Guidance with Trajectory',
      autonomyLevelSummary:
        'Porsche ParkAssist (rear/front) with Reversing Camera and GPS-Memorised Front Axle Lift System. Purist motorsport controls without automated steering.',
      parkAssistSystemName:
        'Porsche ParkAssist with Rear Camera & GPS Smart Front Axle Lift',
      parkAssistType: 'Manual with Trajectory',
      pdcSensorCoverage: 'Front & Rear Ultrasonic (8 Sensors + Rear Camera)',
      sensorCountTotal: 8,
      cameraSystem:
        'High-Resolution Rear Camera with Dynamic Steering Overlay & Low-Curb Approach Marker',
      parallelParking: {
        supported: false,
        title: 'Parallel Parking Assist',
        summary:
          'Manual parking by driver with millimetre-precise audible ultrasonic tones and screen distance bars.',
        autonomyMode: 'Driver Assisted',
      },
      bayPerpendicularParking: {
        supported: false,
        title: 'Perpendicular Bay Parking',
        summary:
          'Manual driver control with camera cross-trajectory guidance.',
        autonomyMode: 'Driver Assisted',
      },
      parkOutAssistance: {
        supported: false,
        title: 'Park-Out Assist',
        summary: 'Manual driver maneuver.',
        autonomyMode: 'Driver Assisted',
      },
      reverseManoeuvreMemory: {
        supported: false,
        distanceMeters: 0,
        systemName: 'N/A',
        description: 'No automated reverse steering on GT3 motorsport rack.',
      },
      lowSpeedManoeuvreBraking: {
        supported: false,
        systemName: 'Audible Distance Warning',
        description:
          'Audible warning beeps intensify as obstacles approach within 30cm; driver retains full manual braking control.',
      },
      trailerReverseAssist: {
        supported: false,
        systemName: 'N/A',
        description: 'Towbars prohibited on Porsche GT models.',
      },
      supportsSmartphoneApp: true,
      appName: 'My Porsche App & Porsche Track Precision App',
      appSubscriptionNote:
        'Porsche Connect Navigation & Infotainment Package active for 3 years',
      keyFobHardware:
        'Porsche Vehicle Silhouette Smart Key Fob with Proximity Entry & Front Trunk Release',
      keyToAppPairingCapability:
        'Cellular Telematics Modem & VIN Pairing (In-Car Consent)',
      digitalKeySharingAllowed: false,
      digitalKeySharingDetail:
        'Physical vehicle-shaped smart key fob required to operate ignition switch.',
      remoteParkingSupported: false,
      remoteParkingMechanism:
        'Not Supported on GT3 (Dedicated driver motorsport machine)',
      remoteParkingMaxDistanceM: 0,
      remoteStartSupported: false,
      remoteStartMechanism:
        'Not Supported (Manual transmission or track-focused PDK protocol requires driver seated)',
      remoteStartRuntimeMinutes: 0,
      climatePreConditioningSupported: false,
      climatePreConditioningDetail:
        'Pre-ventilation timer runs cabin fans without engine ignition to purge hot air.',
      availableRemoteControls: [
        {
          id: 'porsche-gps-lift',
          name: 'GPS Front Axle Lift Geofence Sync',
          category: 'Parking & Maneuver',
          description:
            'Memorises exact GPS coordinates of steep driveways, speedbumps, and carports in South Africa and automatically raises nose by 30mm on approach!',
          accessibleVia: 'Key & App',
          isSupported: true,
        },
        {
          id: 'porsche-track-precision',
          name: 'Track Precision Telemetry Sync',
          category: 'Vehicle Status & Range',
          description:
            'Download sector times, steering angles, brake pressure bar graphs, and G-force maps from Kyalami or Nürburgring laps to your phone.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'porsche-tyres',
          name: 'Porsche Motorsport TPMS Real-Time Pressures',
          category: 'Vehicle Status & Range',
          description:
            'Monitors circuit hot and cold bar pressures with fast-leak acoustic warning.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
        {
          id: 'porsche-security',
          name: 'Porsche Vehicle Tracking System (PVTS Plus)',
          category: 'Access & Security',
          description:
            'Driver card authorization with 24/7 security control room link across South Africa.',
          accessibleVia: 'App Only',
          isSupported: true,
        },
      ],
      saNetworkNote:
        'Porsche Connect 4G LTE cellular connectivity with seamless South African carrier roaming.',
    };
  }

  // --------------------------------------------------------------------------
  // 8. DEFAULT / GENERAL PASSENGER CAR FALLBACK
  // --------------------------------------------------------------------------
  const hasAutonomousAssist = (vehicle.basePriceZar ?? 0) > 800000;
  return {
    vehicleId: vehicle.id,
    trimId,
    autonomyLevel: hasAutonomousAssist
      ? 'Semi-Autonomous Steering Assist'
      : 'Ultrasonic Guidance with Maneuver Braking',
    autonomyLevelSummary: hasAutonomousAssist
      ? 'Semi-autonomous Park Assist with automated steering guidance and front/rear PDC sensors.'
      : 'Ultrasonic Park Distance Control with rear camera and dynamic guide lines.',
    parkAssistSystemName: hasAutonomousAssist
      ? 'Park Assist with Ultrasonic Sensor Array'
      : 'Park Distance Control with Reverse Camera',
    parkAssistType: hasAutonomousAssist ? 'Semi-Automated' : 'Manual with Trajectory',
    pdcSensorCoverage: hasAutonomousAssist
      ? 'Front & Rear Ultrasonic (8 Sensors + Rear Camera)'
      : 'Rear Ultrasonic (4 Sensors + Rear Camera)',
    sensorCountTotal: hasAutonomousAssist ? 8 : 4,
    cameraSystem: 'High-Definition Rear View Camera with Dynamic Steering Trajectory',
    parallelParking: {
      supported: hasAutonomousAssist,
      title: 'Parallel Parking Assist',
      summary: hasAutonomousAssist
        ? 'Automated steering into parallel bays with driver pedal control.'
        : 'Audible ultrasonic tones and camera overlay lines assist driver maneuver.',
      autonomyMode: hasAutonomousAssist ? 'Automated Steering Only' : 'Driver Assisted',
    },
    bayPerpendicularParking: {
      supported: hasAutonomousAssist,
      title: 'Perpendicular Bay Parking',
      summary: hasAutonomousAssist
        ? 'Guides steering into perpendicular shopping center parking bays.'
        : 'Manual driver parking with reversing trajectory lines.',
      autonomyMode: hasAutonomousAssist ? 'Automated Steering Only' : 'Driver Assisted',
    },
    parkOutAssistance: {
      supported: hasAutonomousAssist,
      title: 'Park-Out Assist',
      summary: hasAutonomousAssist
        ? 'Steers out of parallel parking spots into traffic flow.'
        : 'Driver controlled with mirror check.',
      autonomyMode: hasAutonomousAssist ? 'Automated Steering Only' : 'Driver Assisted',
    },
    reverseManoeuvreMemory: {
      supported: false,
      distanceMeters: 0,
      systemName: 'N/A',
      description: 'Standard steering system without path memory recording.',
    },
    lowSpeedManoeuvreBraking: {
      supported: true,
      systemName: 'Low-Speed Reverse Brake Assist',
      description:
        'Applies emergency braking if rear ultrasonic sensors detect an imminent collision below 8 km/h.',
    },
    trailerReverseAssist: {
      supported: false,
      systemName: 'N/A',
      description: 'Standard tow hitch guidance lines only.',
    },
    supportsSmartphoneApp: true,
    appName: `${vehicle.brand} Connected App`,
    appSubscriptionNote: 'Connected telematics services included during warranty period',
    keyFobHardware: 'Smart Proximity Key Fob with Push-Button Ignition Start',
    keyToAppPairingCapability:
      'Cellular Telematics Modem & VIN Pairing (In-Car Consent)',
    digitalKeySharingAllowed: false,
    digitalKeySharingDetail: 'Physical key fob required to drive vehicle.',
    remoteParkingSupported: false,
    remoteParkingMechanism: 'In-Vehicle Driver Parking Only',
    remoteParkingMaxDistanceM: 0,
    remoteStartSupported: false,
    remoteStartMechanism: 'Not Supported',
    remoteStartRuntimeMinutes: 0,
    climatePreConditioningSupported: vehicle.powertrainType === 'EV' || vehicle.powertrainType === 'PHEV',
    climatePreConditioningDetail:
      vehicle.powertrainType === 'EV' || vehicle.powertrainType === 'PHEV'
        ? 'Electric auxiliary AC can be scheduled via smartphone app to cool cabin while plugged into wallbox charger.'
        : 'Cabin pre-ventilation fan timer available via mobile app.',
    availableRemoteControls: [
      {
        id: 'generic-remote-lock',
        name: 'Remote Lock & Unlock Doors',
        category: 'Access & Security',
        description: 'Lock or unlock vehicle doors remotely via cellular network.',
        accessibleVia: 'Key & App',
        isSupported: true,
      },
      {
        id: 'generic-locate',
        name: 'Vehicle Locator & GPS Pinpoint',
        category: 'Access & Security',
        description: 'Locate vehicle on digital map with walking directions.',
        accessibleVia: 'App Only',
        isSupported: true,
      },
      {
        id: 'generic-status',
        name: 'Fuel / Battery Range & Odometer',
        category: 'Vehicle Status & Range',
        description: 'Live status readout of fuel level, range to empty, and tyre pressures.',
        accessibleVia: 'App Only',
        isSupported: true,
      },
      {
        id: 'generic-service',
        name: 'Service Booking & Dealership Link',
        category: 'Vehicle Status & Range',
        description: 'Schedule routine maintenance and view service history logs.',
        accessibleVia: 'App Only',
        isSupported: true,
      },
    ],
    saNetworkNote: 'Cellular network telematics connection across South Africa.',
  };
}
