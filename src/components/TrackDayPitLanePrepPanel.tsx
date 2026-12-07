import { useMemo, useState } from 'react';
import { Flame, Gauge, Mountain, Thermometer, Wrench } from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import {
  calculateBrakingThermalAnalysis,
  calculateHighveldAltitudeCorrection,
  calculatePitLaneTyreTargets,
  SA_TRACK_CIRCUIT_PRESETS,
  SaTrackCircuitPresetId,
} from '../utils/trackDayPrepCalculators';
import {
  DEFAULT_UNIT_SYSTEM,
  formatPowerUnit,
  formatTorqueUnit,
  getChassisAlignmentAndBalance,
  UnitSystemConfig,
} from '../data/saChassisAndDrivabilitySpecs';

interface TrackDayPitLanePrepPanelProps {
  vehicle: VehicleListing;
  unitSystem?: UnitSystemConfig;
}

type TyreCompoundChoice =
  | 'Factory OEM Road'
  | 'UUHP Street / Sport'
  | 'Semi-Slick R-Compound';

export function TrackDayPitLanePrepPanel({
  vehicle,
  unitSystem = DEFAULT_UNIT_SYSTEM,
}: TrackDayPitLanePrepPanelProps) {
  const [selectedCircuitId, setSelectedCircuitId] =
    useState<SaTrackCircuitPresetId>('kyalami-gp');
  const [ambientTempC, setAmbientTempC] = useState<number>(25);
  const [tarmacTempC, setTarmacTempC] = useState<number>(38);
  const [compoundType, setCompoundType] =
    useState<TyreCompoundChoice>('UUHP Street / Sport');

  const activeCircuit = useMemo(
    () =>
      SA_TRACK_CIRCUIT_PRESETS.find((c) => c.id === selectedCircuitId) ??
      SA_TRACK_CIRCUIT_PRESETS[0],
    [selectedCircuitId]
  );

  const chassisBalance = useMemo(
    () => getChassisAlignmentAndBalance(vehicle),
    [vehicle]
  );

  const altitudeAnalysis = useMemo(
    () => calculateHighveldAltitudeCorrection(vehicle, activeCircuit, ambientTempC),
    [vehicle, activeCircuit, ambientTempC]
  );

  const brakingAnalysis = useMemo(
    () => calculateBrakingThermalAnalysis(vehicle, activeCircuit, ambientTempC),
    [vehicle, activeCircuit, ambientTempC]
  );

  const tyreTargetAnalysis = useMemo(
    () =>
      calculatePitLaneTyreTargets({
        compoundType,
        tarmacTempC,
        weightDistributionFrontPct: chassisBalance.weightDistributionFrontPct,
      }),
    [compoundType, tarmacTempC, chassisBalance.weightDistributionFrontPct]
  );

  const handleSelectCircuit = (id: SaTrackCircuitPresetId) => {
    setSelectedCircuitId(id);
    const preset = SA_TRACK_CIRCUIT_PRESETS.find((c) => c.id === id);
    if (preset) {
      setAmbientTempC(preset.defaultAmbientTempC);
      setTarmacTempC(preset.defaultTarmacTempC);
    }
  };

  return (
    <section
      data-testid="sa-track-day-prep-hub"
      className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-slate-50/70 dark:bg-[#0E121A] space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3.5">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Wrench
              className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]"
              aria-hidden="true"
            />
            <span>SA Track-Day & Highveld Pit-Lane Engineering Prep Hub</span>
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Compare Highveld (Kyalami 1,550m / Zwartkops 1,460m) vs. coastal (Killarney 18m) barometric power loss, DOT 4 brake fluid boil margin, and pit-out tyre bleed targets.
          </p>
        </div>

        <div className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
          {activeCircuit.altitudeMetersAsl}m ASL · {activeCircuit.barometricPressureKpa} kPa
        </div>
      </div>

      {/* Circuit Preset & Session Ambient / Tarmac Controls */}
      <div className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-3.5 space-y-3">
        <div
          role="group"
          aria-label="Select South African track-day circuit"
          className="flex flex-wrap items-center gap-1.5"
        >
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 mr-1">
            SA Circuit:
          </span>
          {SA_TRACK_CIRCUIT_PRESETS.map((circuit) => {
            const active = circuit.id === activeCircuit.id;
            return (
              <button
                key={circuit.id}
                type="button"
                data-testid={`prep-circuit-${circuit.id}`}
                aria-pressed={active}
                onClick={() => handleSelectCircuit(circuit.id)}
                className={`px-2.5 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#C93B2B] dark:bg-[#EF5340] text-white border-[#C93B2B] dark:border-[#EF5340]'
                    : 'bg-slate-50 dark:bg-[#0E121A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                }`}
              >
                {circuit.name} ({circuit.altitudeMetersAsl}m)
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div>
            <label
              htmlFor="prep-ambient-temp"
              className="flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1"
            >
              <span>Ambient Air Temp</span>
              <span className="font-mono font-bold tabular-nums">{ambientTempC}°C</span>
            </label>
            <input
              id="prep-ambient-temp"
              data-testid="prep-ambient-temp-slider"
              type="range"
              min={10}
              max={40}
              step={1}
              value={ambientTempC}
              onChange={(e) => setAmbientTempC(Number(e.target.value))}
              className="w-full accent-[#C93B2B] cursor-pointer"
            />
          </div>

          <div>
            <label
              htmlFor="prep-tarmac-temp"
              className="flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1"
            >
              <span>Track Tarmac Temp</span>
              <span className="font-mono font-bold tabular-nums">{tarmacTempC}°C</span>
            </label>
            <input
              id="prep-tarmac-temp"
              data-testid="prep-tarmac-temp-slider"
              type="range"
              min={15}
              max={58}
              step={1}
              value={tarmacTempC}
              onChange={(e) => setTarmacTempC(Number(e.target.value))}
              className="w-full accent-[#C93B2B] cursor-pointer"
            />
          </div>

          <div>
            <label
              htmlFor="prep-tyre-compound"
              className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1"
            >
              Track Tyre Compound
            </label>
            <select
              id="prep-tyre-compound"
              data-testid="prep-tyre-compound-select"
              value={compoundType}
              onChange={(e) => setCompoundType(e.target.value as TyreCompoundChoice)}
              className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] text-xs font-semibold text-slate-900 dark:text-white cursor-pointer"
            >
              <option value="Factory OEM Road">Factory OEM Road</option>
              <option value="UUHP Street / Sport">UUHP Street / Sport</option>
              <option value="Semi-Slick R-Compound">Semi-Slick R-Compound</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3 Engineering Calculation Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1: Highveld Altitude Power & 0-100 Correction */}
        <div
          data-testid="prep-card-altitude"
          className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-3 flex flex-col justify-between"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Mountain
                  className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]"
                  aria-hidden="true"
                />
                <span>Altitude Power & Sprint</span>
              </span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                {altitudeAnalysis.inductionCategory}
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-2.5 text-xs pt-1">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Track Output</dt>
                <dd
                  data-testid="prep-corrected-power"
                  className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
                >
                  {formatPowerUnit(
                    altitudeAnalysis.correctedTrackPowerKw,
                    undefined,
                    unitSystem
                  )}
                </dd>
                <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {altitudeAnalysis.powerLossPct > 0
                    ? `−${altitudeAnalysis.powerLossPct}% vs Coastal`
                    : '0% Density Loss'}
                </div>
              </div>

              <div>
                <dt className="text-slate-500 dark:text-slate-400">Track Torque</dt>
                <dd className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {formatTorqueUnit(altitudeAnalysis.correctedTrackTorqueNm, unitSystem)}
                </dd>
                <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                  Est. Lap: {altitudeAnalysis.estimatedCircuitLapTime}
                </div>
              </div>

              <div className="col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400">
                  Altitude-Corrected 0-100 km/h
                </dt>
                <dd
                  data-testid="prep-corrected-sprint"
                  className="font-mono text-sm font-bold text-[#C93B2B] dark:text-[#EF5340] tabular-nums"
                >
                  {altitudeAnalysis.correctedZeroTo100Sec.toFixed(2)} s (vs{' '}
                  {altitudeAnalysis.seaLevelZeroTo100Sec.toFixed(2)} s)
                </dd>
              </div>
            </dl>
          </div>

          <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
            {altitudeAnalysis.engineeringSummary}
          </p>
        </div>

        {/* Card 2: Braking Kinetic Energy & DOT 4 Fluid Boil Margin */}
        <div
          data-testid="prep-card-brakes"
          className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-3 flex flex-col justify-between"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Flame
                  className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]"
                  aria-hidden="true"
                />
                <span>Braking Thermal & Boil Margin</span>
              </span>
              <span
                data-testid="prep-brake-risk-label"
                className={`text-[11px] font-bold ${
                  brakingAnalysis.fadeRiskRating.startsWith('Low')
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : brakingAnalysis.fadeRiskRating.startsWith('Moderate')
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-[#C93B2B] dark:text-[#EF5340]'
                }`}
              >
                {brakingAnalysis.fadeRiskRating.split(' - ')[0]}
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-2.5 text-xs pt-1">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Stop Energy</dt>
                <dd
                  data-testid="prep-brake-energy-kj"
                  className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
                >
                  {brakingAnalysis.kineticEnergyDissipatedKj} kJ
                </dd>
                <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {brakingAnalysis.peakEntrySpeedKmh} → {brakingAnalysis.apexSpeedKmh} km/h
                </div>
              </div>

              <div>
                <dt className="text-slate-500 dark:text-slate-400">Peak Rotor / Fluid</dt>
                <dd className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {brakingAnalysis.estimatedRotorPeakTempC}°C /{' '}
                  {brakingAnalysis.estimatedCaliperFluidTempC}°C
                </dd>
                <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {vehicle.brakes ? `${vehicle.brakes.frontDiscMm} mm Front Discs` : 'Front Discs: Not stated by OEM'}
                </div>
              </div>

              <div className="col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400">
                  DOT 4 / Racing SRF Margin
                </dt>
                <dd className="font-mono text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                  {brakingAnalysis.oemFluidSafetyMarginC >= 0 ? '+' : ''}
                  {brakingAnalysis.oemFluidSafetyMarginC}°C OEM · +
                  {brakingAnalysis.racingFluidSafetyMarginC}°C SRF
                </dd>
              </div>
            </dl>
          </div>

          <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
            {brakingAnalysis.padAndFluidRecommendation}
          </p>
        </div>

        {/* Card 3: Pit-Lane Cold Starting vs Hot Target Tyre Pressures */}
        <div
          data-testid="prep-card-tyres"
          className="bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-3 flex flex-col justify-between"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Gauge
                  className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span>Pit-Lane Tyre Bleed Targets</span>
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                <Thermometer className="w-3 h-3" aria-hidden="true" />
                <span>+Δ {tyreTargetAnalysis.expectedThermalRiseBar.toFixed(2)} bar</span>
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-2.5 text-xs pt-1">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Pit-Out Cold (F / R)</dt>
                <dd
                  data-testid="prep-tyre-cold-bar"
                  className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
                >
                  {tyreTargetAnalysis.recommendedColdFrontBar.toFixed(2)} /{' '}
                  {tyreTargetAnalysis.recommendedColdRearBar.toFixed(2)} bar
                </dd>
                <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {tyreTargetAnalysis.recommendedColdFrontPsi} /{' '}
                  {tyreTargetAnalysis.recommendedColdRearPsi} PSI
                </div>
              </div>

              <div>
                <dt className="text-slate-500 dark:text-slate-400">Hot Target (F / R)</dt>
                <dd
                  data-testid="prep-tyre-hot-bar"
                  className="font-mono text-base font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5"
                >
                  {tyreTargetAnalysis.optimalHotFrontBar.toFixed(2)} /{' '}
                  {tyreTargetAnalysis.optimalHotRearBar.toFixed(2)} bar
                </dd>
                <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {tyreTargetAnalysis.optimalHotFrontPsi} /{' '}
                  {tyreTargetAnalysis.optimalHotRearPsi} PSI
                </div>
              </div>

              <div className="col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Axle Weight Bias</dt>
                <dd className="font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                  {chassisBalance.weightDistributionLabel}
                </dd>
              </div>
            </dl>
          </div>

          <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
            {tyreTargetAnalysis.pitLaneBleedNote}
          </p>
        </div>
      </div>
    </section>
  );
}
