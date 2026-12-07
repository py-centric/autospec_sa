import { useMemo, useState } from 'react';
import {
  Car,
  Compass,
  Cpu,
  Key,
  Layers,
  Lock,
  Radio,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  ThermometerSnowflake,
  Unlock,
  Volume2,
  Wifi,
  Zap,
} from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import {
  getVehicleParkingAndAutonomousSpec,
  ParkingAndAutonomousSpec,
} from '../data/saParkingAndAutonomousSpecs';

interface ParkingAndAutonomousPanelProps {
  vehicle: VehicleListing;
  activeTrimId?: string;
}

type PanelViewSection = 'parking-autonomy' | 'key-app-controls' | 'interactive-simulator';

export function ParkingAndAutonomousPanel({
  vehicle,
  activeTrimId,
}: ParkingAndAutonomousPanelProps) {
  const spec: ParkingAndAutonomousSpec = useMemo(
    () => getVehicleParkingAndAutonomousSpec(vehicle, activeTrimId),
    [vehicle, activeTrimId]
  );

  const [activeSection, setActiveSection] =
    useState<PanelViewSection>('parking-autonomy');
  const [controlCategoryFilter, setControlCategoryFilter] = useState<string>('All');

  // Simulated Remote Vehicle State for Interactive Controller
  const [simDoorLocked, setSimDoorLocked] = useState<boolean>(true);
  const [simEngineStarted, setSimEngineStarted] = useState<boolean>(false);
  const [simClimatePreCooling, setSimClimatePreCooling] = useState<boolean>(false);
  const [simRemoteParkActive, setSimRemoteParkActive] = useState<boolean>(false);
  const [simFlashActive, setSimFlashActive] = useState<boolean>(false);
  const [simDigitalKeyShared, setSimDigitalKeyShared] = useState<boolean>(false);
  const [simFeedbackLog, setSimFeedbackLog] = useState<string>(
    'System ready. Paired via encrypted South African telematics eSIM.'
  );

  const filteredRemoteControls = useMemo(() => {
    if (controlCategoryFilter === 'All') return spec.availableRemoteControls;
    return spec.availableRemoteControls.filter(
      (c) => c.category === controlCategoryFilter
    );
  }, [spec.availableRemoteControls, controlCategoryFilter]);

  const handleSimToggleLock = () => {
    setSimDoorLocked((prev) => {
      const next = !prev;
      setSimFeedbackLog(
        next
          ? 'Doors secured · Acoustic chirp confirmation sent from vehicle'
          : 'Doors unlocked · Welcome puddle lights & exterior DRL illuminated'
      );
      return next;
    });
  };

  const handleSimToggleEngine = () => {
    if (!spec.remoteStartSupported) {
      setSimFeedbackLog('Remote engine ignition is not supported on this vehicle architecture.');
      return;
    }
    setSimEngineStarted((prev) => {
      const next = !prev;
      setSimFeedbackLog(
        next
          ? `Engine started remotely · 15-minute runtime timer initiated · Cabin HVAC engaging`
          : 'Remote engine shut down · Ignition safely switched off'
      );
      return next;
    });
  };

  const handleSimToggleClimate = () => {
    if (!spec.climatePreConditioningSupported) {
      setSimFeedbackLog('Climate pre-conditioning is not equipped on this configuration.');
      return;
    }
    setSimClimatePreCooling((prev) => {
      const next = !prev;
      setSimFeedbackLog(
        next
          ? 'Target 21°C cabin pre-conditioning active · Dual blowers & seat ventilation running'
          : 'Climate pre-conditioning stopped · Blower fans turned off'
      );
      return next;
    });
  };

  const handleSimToggleRemotePark = () => {
    if (!spec.remoteParkingSupported) {
      setSimFeedbackLog('Remote smartphone vehicle parking is not supported on this model.');
      return;
    }
    setSimRemoteParkActive((prev) => {
      const next = !prev;
      setSimFeedbackLog(
        next
          ? 'Remote Parking Active · 360° sensors scanning obstacles · Vehicle gliding into bay at 2 km/h'
          : 'Remote parking completed · Electric handbrake locked & engine turned off'
      );
      return next;
    });
  };

  const handleSimFlashLocate = () => {
    setSimFlashActive(true);
    setSimFeedbackLog('Horn honked 2x · LED Headlights & Taillights flashing for 5 seconds');
    window.setTimeout(() => setSimFlashActive(false), 3000);
  };

  const handleSimShareKey = () => {
    if (!spec.digitalKeySharingAllowed) {
      setSimFeedbackLog('Digital wallet key sharing is not certified for this key platform.');
      return;
    }
    setSimDigitalKeyShared(true);
    setSimFeedbackLog('Encrypted Apple/Google Wallet Digital Key pass generated & sent via iMessage/WhatsApp');
    window.setTimeout(() => setSimDigitalKeyShared(false), 4000);
  };

  return (
    <section
      data-testid="parking-and-autonomous-panel"
      className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4 bg-white dark:bg-[#131822]"
    >
      {/* Top Header Strip */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <span>Parking & Autonomous Systems · Key & App Telematics</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Automated park assist modes, 360° ultrasonic PDC sensor coverage, smartphone telematics app pairing, remote parking & climate pre-conditioning.
          </p>
        </div>

        {/* Section Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Parking and autonomous sections"
          className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B0E14] rounded-lg text-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'parking-autonomy'}
            data-testid="tab-parking-autonomy"
            onClick={() => setActiveSection('parking-autonomy')}
            className={`px-3 py-1.5 font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeSection === 'parking-autonomy'
                ? 'bg-white dark:bg-[#1A202C] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Park Assist & Radar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'key-app-controls'}
            data-testid="tab-key-app-controls"
            onClick={() => setActiveSection('key-app-controls')}
            className={`px-3 py-1.5 font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeSection === 'key-app-controls'
                ? 'bg-white dark:bg-[#1A202C] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Key & App Telematics
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'interactive-simulator'}
            data-testid="tab-interactive-simulator"
            onClick={() => setActiveSection('interactive-simulator')}
            className={`px-3 py-1.5 font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
              activeSection === 'interactive-simulator'
                ? 'bg-[#C93B2B] dark:bg-[#EF5340] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Interactive Controller</span>
          </button>
        </div>
      </div>

      {/* High-Level Capability Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800 rounded-lg px-3.5 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold text-slate-900 dark:text-white">
            Autonomy Tier:
          </span>
          <span
            data-testid="parking-autonomy-tier-label"
            className="font-bold text-[#C93B2B] dark:text-[#EF5340]"
          >
            {spec.autonomyLevel}
          </span>
          <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-600 dark:text-slate-300">
            {spec.pdcSensorCoverage}
          </span>
          <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-600 dark:text-slate-300 font-mono">
            {spec.sensorCountTotal > 0
              ? `${spec.sensorCountTotal} Ultrasonic Probes`
              : 'Stand Interlock Only'}
          </span>
        </div>

        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
          App: {spec.appName}
        </div>
      </div>

      {/* SECTION 1: Park Assist & Autonomous Radar */}
      {activeSection === 'parking-autonomy' && (
        <div className="space-y-4">
          {/* PDC & Camera Architecture Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0E121A] space-y-1 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-semibold block">
                Park Assist System
              </span>
              <div
                data-testid="park-assist-system-name"
                className="font-bold text-slate-900 dark:text-white text-sm"
              >
                {spec.parkAssistSystemName}
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-[11px] pt-1">
                {spec.autonomyLevelSummary}
              </p>
            </div>

            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0E121A] space-y-1 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-semibold block">
                PDC Sensor Array & Coverage
              </span>
              <div
                data-testid="pdc-coverage-value"
                className="font-bold text-slate-900 dark:text-white text-sm"
              >
                {spec.pdcSensorCoverage}
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-[11px] pt-1">
                Ultrasonic transducers scan obstacles down to 15cm with dynamic audible tone frequency.
              </p>
            </div>

            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0E121A] space-y-1 text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-semibold block">
                Camera & Surround Vision
              </span>
              <div
                data-testid="camera-system-value"
                className="font-bold text-slate-900 dark:text-white text-sm"
              >
                {spec.cameraSystem.split(' with ')[0]}
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-[11px] pt-1">
                {spec.cameraSystem}
              </p>
            </div>
          </div>

          {/* 6 Specific Autonomous Parking Capabilities */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3">
            <h4 className="font-display text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Cpu className="w-3.5 h-3.5 text-sky-500" aria-hidden="true" />
              <span>Autonomous Maneuvering & Assistance Capabilities</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
              {/* 1. Parallel Parking */}
              <div
                data-testid="feature-parallel-parking"
                className="p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Parallel Parking
                  </span>
                  <span
                    className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      spec.parallelParking.supported
                        ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {spec.parallelParking.autonomyMode}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                  {spec.parallelParking.summary}
                </p>
              </div>

              {/* 2. Perpendicular Bay Parking */}
              <div
                data-testid="feature-bay-parking"
                className="p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Bay / 90° Parking
                  </span>
                  <span
                    className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      spec.bayPerpendicularParking.supported
                        ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {spec.bayPerpendicularParking.autonomyMode}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                  {spec.bayPerpendicularParking.summary}
                </p>
              </div>

              {/* 3. Park-Out Assist */}
              <div
                data-testid="feature-park-out-assist"
                className="p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Park-Out Assist
                  </span>
                  <span
                    className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      spec.parkOutAssistance.supported
                        ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {spec.parkOutAssistance.autonomyMode}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                  {spec.parkOutAssistance.summary}
                </p>
              </div>

              {/* 4. Reverse Maneuver Memory (e.g. BMW 50m / VW Trained Parking) */}
              <div
                data-testid="feature-reverse-memory"
                className="p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Reverse Memory Replay
                  </span>
                  <span
                    className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      spec.reverseManoeuvreMemory.supported
                        ? 'bg-sky-100 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {spec.reverseManoeuvreMemory.supported
                      ? `${spec.reverseManoeuvreMemory.distanceMeters}m Automated`
                      : 'Not Equipped'}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                  {spec.reverseManoeuvreMemory.description}
                </p>
              </div>

              {/* 5. Low-Speed Maneuver Braking Collision Prevention */}
              <div
                data-testid="feature-manoeuvre-braking"
                className="p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Emergency Maneuver Auto-Brake
                  </span>
                  <span
                    className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      spec.lowSpeedManoeuvreBraking.supported
                        ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {spec.lowSpeedManoeuvreBraking.supported ? 'Active' : 'Passive'}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                  {spec.lowSpeedManoeuvreBraking.description}
                </p>
              </div>

              {/* 6. Trailer Reverse Assist */}
              <div
                data-testid="feature-trailer-assist"
                className="p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Trailer Reverse Assist
                  </span>
                  <span
                    className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      spec.trailerReverseAssist.supported
                        ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {spec.trailerReverseAssist.supported ? 'Supported' : 'Not Equipped'}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                  {spec.trailerReverseAssist.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: Key & App Telematics Suite */}
      {activeSection === 'key-app-controls' && (
        <div className="space-y-4">
          {/* Key Fob & Smartphone App Pairing Architecture */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0E121A] space-y-2 text-xs">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
                <Key className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                <span>Physical Key Hardware & Digital Key Pairing</span>
              </div>
              <div className="text-slate-700 dark:text-slate-300 space-y-1">
                <div>
                  <strong className="text-slate-900 dark:text-white">Key Hardware:</strong>{' '}
                  {spec.keyFobHardware}
                </div>
                <div>
                  <strong className="text-slate-900 dark:text-white">Pairing Protocol:</strong>{' '}
                  <span
                    data-testid="key-pairing-capability"
                    className="font-mono text-[11px] text-sky-700 dark:text-sky-300"
                  >
                    {spec.keyToAppPairingCapability}
                  </span>
                </div>
                <div>
                  <strong className="text-slate-900 dark:text-white">Digital Key Wallet Sharing:</strong>{' '}
                  {spec.digitalKeySharingAllowed ? 'Supported' : 'Not Available'} ·{' '}
                  {spec.digitalKeySharingDetail}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0E121A] space-y-2 text-xs">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
                <Smartphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Telematics App & South African Carrier Connectivity</span>
              </div>
              <div className="text-slate-700 dark:text-slate-300 space-y-1">
                <div>
                  <strong className="text-slate-900 dark:text-white">Official App:</strong>{' '}
                  <span data-testid="telematics-app-name" className="font-semibold text-slate-900 dark:text-white">
                    {spec.appName}
                  </span>
                </div>
                <div>
                  <strong className="text-slate-900 dark:text-white">Service Period:</strong>{' '}
                  {spec.appSubscriptionNote}
                </div>
                <div>
                  <strong className="text-slate-900 dark:text-white">Carrier Infrastructure:</strong>{' '}
                  {spec.saNetworkNote}
                </div>
              </div>
            </div>
          </div>

          {/* 3 Core Highlight Badges: Remote Parking, Remote Start, Climate Pre-conditioning */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
            <div
              data-testid="card-remote-parking"
              className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5 text-sky-500" aria-hidden="true" />
                  <span>Remote Parking via App</span>
                </span>
                <span
                  className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    spec.remoteParkingSupported
                      ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {spec.remoteParkingSupported ? 'Supported' : 'Not Supported'}
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                {spec.remoteParkingMechanism}
              </p>
              {spec.remoteParkingSupported && (
                <div className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400">
                  Operates outside vehicle up to {spec.remoteParkingMaxDistanceM}m line-of-sight.
                </div>
              )}
            </div>

            <div
              data-testid="card-remote-start"
              className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                  <span>Remote Engine / Power Start</span>
                </span>
                <span
                  className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    spec.remoteStartSupported
                      ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {spec.remoteStartSupported ? 'Supported' : 'Not Supported'}
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                {spec.remoteStartMechanism}
              </p>
              {spec.remoteStartSupported && (
                <div className="text-[10px] font-mono text-amber-700 dark:text-amber-400">
                  {spec.remoteStartRuntimeMinutes} min automatic shutoff timer for security.
                </div>
              )}
            </div>

            <div
              data-testid="card-climate-preconditioning"
              className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ThermometerSnowflake className="w-3.5 h-3.5 text-cyan-500" aria-hidden="true" />
                  <span>Climate Pre-Conditioning</span>
                </span>
                <span
                  className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    spec.climatePreConditioningSupported
                      ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {spec.climatePreConditioningSupported ? 'Supported' : 'Not Supported'}
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                {spec.climatePreConditioningDetail}
              </p>
            </div>
          </div>

          {/* Full Available Remote Controls Checklist */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <h4 className="font-display text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                Available Remote Controls Checklist ({spec.availableRemoteControls.length})
              </h4>

              {/* Category Filter Buttons */}
              <div className="flex flex-wrap items-center gap-1 text-[11px]">
                {[
                  'All',
                  'Access & Security',
                  'Engine & Climate',
                  'Parking & Maneuver',
                  'Vehicle Status & Range',
                ].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setControlCategoryFilter(cat)}
                    className={`px-2 py-1 rounded font-medium transition-colors cursor-pointer ${
                      controlCategoryFilter === cat
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {filteredRemoteControls.map((ctrl) => (
                <div
                  key={ctrl.id}
                  data-testid={`remote-control-${ctrl.id}`}
                  className="p-3 rounded-md border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0E121A] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {ctrl.name}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      {ctrl.accessibleVia}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                    {ctrl.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: Interactive Remote Controller Simulator */}
      {activeSection === 'interactive-simulator' && (
        <div
          data-testid="interactive-remote-simulator"
          className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 sm:p-5 bg-slate-950 text-white space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <div className="text-[11px] font-mono text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Simulated Vehicle Telematics Controller · {spec.appName}</span>
              </div>
              <h4 className="font-display text-sm sm:text-base font-bold text-white mt-0.5">
                Interact with {vehicle.brand} {vehicle.model} Remote Controls
              </h4>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
                <Radio className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                <span>eSIM LTE Online</span>
              </span>
            </div>
          </div>

          {/* Interactive Remote Key Buttons Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {/* 1. Lock / Unlock */}
            <button
              type="button"
              data-testid="sim-btn-lock"
              onClick={handleSimToggleLock}
              className={`p-3 rounded-lg border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-2 ${
                simDoorLocked
                  ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200 hover:bg-emerald-900/50'
                  : 'bg-amber-950/40 border-amber-500/50 text-amber-200 hover:bg-amber-900/50'
              }`}
            >
              {simDoorLocked ? (
                <Lock className="w-5 h-5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Unlock className="w-5 h-5 text-amber-400" aria-hidden="true" />
              )}
              <span className="text-xs font-bold leading-tight">
                {simDoorLocked ? 'Doors Locked' : 'Doors Unlocked'}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Tap to Toggle</span>
            </button>

            {/* 2. Remote Climate Pre-Cooling */}
            <button
              type="button"
              data-testid="sim-btn-climate"
              disabled={!spec.climatePreConditioningSupported}
              onClick={handleSimToggleClimate}
              className={`p-3 rounded-lg border text-center transition-all flex flex-col items-center justify-center gap-2 ${
                !spec.climatePreConditioningSupported
                  ? 'bg-slate-900/50 border-slate-800 text-slate-500 cursor-not-allowed opacity-60'
                  : simClimatePreCooling
                  ? 'bg-cyan-950/60 border-cyan-400 text-cyan-200 cursor-pointer'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer'
              }`}
            >
              <ThermometerSnowflake className="w-5 h-5 text-cyan-400" aria-hidden="true" />
              <span className="text-xs font-bold leading-tight">
                {simClimatePreCooling ? 'Pre-Cooling (21°C)' : 'Pre-Cool Cabin'}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {spec.climatePreConditioningSupported ? 'Dual AC Sync' : 'Not Supported'}
              </span>
            </button>

            {/* 3. Remote Engine / Power Start */}
            <button
              type="button"
              data-testid="sim-btn-engine"
              disabled={!spec.remoteStartSupported}
              onClick={handleSimToggleEngine}
              className={`p-3 rounded-lg border text-center transition-all flex flex-col items-center justify-center gap-2 ${
                !spec.remoteStartSupported
                  ? 'bg-slate-900/50 border-slate-800 text-slate-500 cursor-not-allowed opacity-60'
                  : simEngineStarted
                  ? 'bg-amber-950/60 border-amber-400 text-amber-200 cursor-pointer'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer'
              }`}
            >
              <Zap className="w-5 h-5 text-amber-400" aria-hidden="true" />
              <span className="text-xs font-bold leading-tight">
                {simEngineStarted ? 'Engine Running' : 'Remote Start'}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {spec.remoteStartSupported ? '15m Runtime' : 'Not Supported'}
              </span>
            </button>

            {/* 4. Remote Parking Glide */}
            <button
              type="button"
              data-testid="sim-btn-remote-park"
              disabled={!spec.remoteParkingSupported}
              onClick={handleSimToggleRemotePark}
              className={`p-3 rounded-lg border text-center transition-all flex flex-col items-center justify-center gap-2 ${
                !spec.remoteParkingSupported
                  ? 'bg-slate-900/50 border-slate-800 text-slate-500 cursor-not-allowed opacity-60'
                  : simRemoteParkActive
                  ? 'bg-sky-950/60 border-sky-400 text-sky-200 cursor-pointer'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer'
              }`}
            >
              <Car className="w-5 h-5 text-sky-400" aria-hidden="true" />
              <span className="text-xs font-bold leading-tight">
                {simRemoteParkActive ? 'Maneuver Active' : 'Remote Park In'}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {spec.remoteParkingSupported ? 'Outside Car' : 'Not Supported'}
              </span>
            </button>

            {/* 5. Horn & Headlight Flash */}
            <button
              type="button"
              data-testid="sim-btn-locate"
              onClick={handleSimFlashLocate}
              className={`p-3 rounded-lg border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-2 ${
                simFlashActive
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Volume2 className="w-5 h-5 text-amber-300" aria-hidden="true" />
              <span className="text-xs font-bold leading-tight">Horn & Lights</span>
              <span className="text-[10px] text-slate-400 font-mono">Locate Vehicle</span>
            </button>

            {/* 6. Digital Key Sharing */}
            <button
              type="button"
              data-testid="sim-btn-digital-key"
              disabled={!spec.digitalKeySharingAllowed}
              onClick={handleSimShareKey}
              className={`p-3 rounded-lg border text-center transition-all flex flex-col items-center justify-center gap-2 ${
                !spec.digitalKeySharingAllowed
                  ? 'bg-slate-900/50 border-slate-800 text-slate-500 cursor-not-allowed opacity-60'
                  : simDigitalKeyShared
                  ? 'bg-emerald-950/60 border-emerald-400 text-emerald-200 cursor-pointer'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer'
              }`}
            >
              <Key className="w-5 h-5 text-emerald-400" aria-hidden="true" />
              <span className="text-xs font-bold leading-tight">
                {simDigitalKeyShared ? 'Key Pass Sent' : 'Share Digital Key'}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {spec.digitalKeySharingAllowed ? 'Wallet UWB' : 'Key Fob Only'}
              </span>
            </button>
          </div>

          {/* Real-Time Simulated Telematics Feedback Console */}
          <div className="p-3.5 rounded-lg bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wide">
                Telematics Feedback Terminal:
              </span>
              <div
                data-testid="sim-telematics-log"
                className="font-mono text-emerald-400 font-medium"
              >
                {simFeedbackLog}
              </div>
            </div>

            <button
              type="button"
              data-testid="sim-btn-reset"
              onClick={() => {
                setSimDoorLocked(true);
                setSimEngineStarted(false);
                setSimClimatePreCooling(false);
                setSimRemoteParkActive(false);
                setSimFlashActive(false);
                setSimFeedbackLog('All simulated remote states reset to parked defaults.');
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset States</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
