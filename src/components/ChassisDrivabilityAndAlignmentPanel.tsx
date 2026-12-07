import {
  Activity,
  Compass,
  Gauge,
  Scale,
  Sliders,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { VehicleListing, VehicleTrim, ViewPersona } from '../types/vehicle';
import {
  calculatePowerToWeight,
  computeVehicleDrivabilityScore,
  formatDimensionMmUnit,
  formatMassUnit,
  formatPowerUnit,
  formatTorqueUnit,
  getChassisAlignmentAndBalance,
  getUnitSystemFromPreset,
  resolveUnitSystemPresetId,
  UnitSystemConfig,
  UnitSystemPresetId,
} from '../data/saChassisAndDrivabilitySpecs';

const UNIT_PRESET_OPTIONS: Array<{
  id: Exclude<UnitSystemPresetId, 'custom'>;
  label: string;
  description: string;
}> = [
  {
    id: 'metric-kw',
    label: 'SA Metric (kW · Nm · km/h)',
    description: 'South African standard: Kilowatts (kW), Nm, km/h, mm, kg, L/100km, bar',
  },
  {
    id: 'hybrid-hp',
    label: 'Hybrid (HP + Metric)',
    description: 'Horsepower (hp) with Metric torque (Nm), speed (km/h), mass (kg) & economy (L/100km)',
  },
  {
    id: 'imperial-hp',
    label: 'Imperial (HP · lb-ft · mph · MPG)',
    description: 'Imperial system: Horsepower (hp), lb-ft, mph, inches, lbs, MPG, PSI',
  },
];

interface UnitSystemSwitcherProps {
  unitSystem: UnitSystemConfig;
  onChange: (next: UnitSystemConfig) => void;
  compact?: boolean;
}

export function UnitSystemSwitcher({
  unitSystem,
  onChange,
  compact = false,
}: UnitSystemSwitcherProps) {
  const activePreset = resolveUnitSystemPresetId(unitSystem);

  const handlePresetClick = (presetId: Exclude<UnitSystemPresetId, 'custom'>) => {
    onChange(getUnitSystemFromPreset(presetId));
  };

  const applyCustomChange = (partial: Partial<Omit<UnitSystemConfig, 'presetId'>>) => {
    const merged = {
      ...unitSystem,
      ...partial,
    };
    onChange({
      ...merged,
      presetId: resolveUnitSystemPresetId(merged),
    });
  };

  return (
    <div
      data-testid="unit-system-switcher"
      className={`rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] ${
        compact ? 'px-2.5 py-1.5' : 'p-3'
      } flex flex-wrap items-center justify-between gap-2`}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
          <Sliders className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
          <span>Units:</span>
        </span>
        {UNIT_PRESET_OPTIONS.map((preset) => {
          const active = activePreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              data-testid={`unit-preset-${preset.id}`}
              aria-pressed={active}
              onClick={() => handlePresetClick(preset.id)}
              title={preset.description}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#C93B2B] dark:bg-[#EF5340] text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Individual Granular Unit Toggles */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
        <button
          type="button"
          data-testid="unit-toggle-power"
          onClick={() =>
            applyCustomChange({
              powerUnit: unitSystem.powerUnit === 'kW' ? 'hp' : 'kW',
            })
          }
          className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1117] text-slate-800 dark:text-slate-200 hover:border-[#C93B2B] cursor-pointer"
          title="Toggle Kilowatts (kW) vs Horsepower (hp)"
        >
          Power:{' '}
          <strong className="text-[#C93B2B] dark:text-[#EF5340]">
            {unitSystem.powerUnit.toUpperCase()}
          </strong>
        </button>

        <button
          type="button"
          data-testid="unit-toggle-torque"
          onClick={() =>
            applyCustomChange({
              torqueUnit: unitSystem.torqueUnit === 'Nm' ? 'lb-ft' : 'Nm',
            })
          }
          className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1117] text-slate-800 dark:text-slate-200 hover:border-[#C93B2B] cursor-pointer"
          title="Toggle Newton-metres (Nm) vs pound-feet (lb-ft)"
        >
          Torque:{' '}
          <strong className="text-[#C93B2B] dark:text-[#EF5340]">
            {unitSystem.torqueUnit}
          </strong>
        </button>

        <button
          type="button"
          data-testid="unit-toggle-speed-length"
          onClick={() => {
            const nextImperial = unitSystem.speedDistanceUnit === 'metric';
            applyCustomChange({
              speedDistanceUnit: nextImperial ? 'imperial' : 'metric',
              massUnit: nextImperial ? 'lbs' : 'kg',
              fuelEconomyUnit: nextImperial ? 'mpg' : 'L/100km',
              pressureUnit: nextImperial ? 'psi' : 'bar',
            });
          }}
          className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1117] text-slate-800 dark:text-slate-200 hover:border-[#C93B2B] cursor-pointer"
          title="Toggle Metric (km/h, mm, kg, L/100km, bar) vs Imperial (mph, in, lbs, MPG, PSI)"
        >
          System:{' '}
          <strong className="text-[#C93B2B] dark:text-[#EF5340]">
            {unitSystem.speedDistanceUnit === 'metric'
              ? 'Metric (km/h · mm · kg)'
              : 'Imperial (mph · in · lbs)'}
          </strong>
        </button>
      </div>
    </div>
  );
}

interface ChassisDrivabilityAndAlignmentPanelProps {
  vehicle: VehicleListing;
  activeTrim?: VehicleTrim;
  unitSystem: UnitSystemConfig;
  onUnitSystemChange?: (next: UnitSystemConfig) => void;
  persona: ViewPersona;
}

export function ChassisDrivabilityAndAlignmentPanel({
  vehicle,
  activeTrim,
  unitSystem,
  onUnitSystemChange,
  persona,
}: ChassisDrivabilityAndAlignmentPanelProps) {
  const chassisSpec = getChassisAlignmentAndBalance(vehicle);
  const drivability = computeVehicleDrivabilityScore(vehicle, activeTrim);

  const powerKw = activeTrim?.powerKw ?? vehicle.powerKw;
  const powerHp = activeTrim?.powerHp ?? vehicle.powerHp;
  const torqueNm = activeTrim?.torqueNm ?? vehicle.torqueNm;
  const kerbWeightKg = vehicle.performance.kerbWeightKg;

  const ptw = calculatePowerToWeight(powerKw, powerHp, kerbWeightKg, unitSystem);

  const scoreBadgeColor =
    drivability.overallScore >= 88
      ? 'bg-emerald-600 text-white'
      : drivability.overallScore >= 80
      ? 'bg-sky-600 text-white'
      : 'bg-amber-600 text-white';

  return (
    <section
      data-testid="chassis-drivability-alignment-section"
      className="space-y-4"
    >
      {/* Top Header & Unit System Switcher */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Gauge className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
              <span>
                Drivability Score, Power-to-Weight, Wheelbase, Weight Distribution & Factory Alignment
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Evaluated for South African road surfaces, Highveld altitude, chassis balance, and OEM suspension geometry.
            </p>
          </div>
        </div>

        {onUnitSystemChange && (
          <UnitSystemSwitcher unitSystem={unitSystem} onChange={onUnitSystemChange} />
        )}
      </div>

      {/* Grid Row 1: Drivability Score Card (5 cols) + Power-to-Weight, Wheelbase & Weight Distribution Card (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* LEFT CARD: Drivability Score (0-100) */}
        <div
          data-testid="drivability-score-card"
          className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] p-4 flex flex-col justify-between space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#C93B2B] dark:text-[#EF5340] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>AutoSpec SA Drivability Index</span>
              </div>
              <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                {drivability.tierLabel}
              </h4>
            </div>

            <div
              data-testid="drivability-overall-score"
              className={`px-3 py-1.5 rounded-lg font-mono text-xl font-extrabold tabular-nums shadow-xs ${scoreBadgeColor}`}
            >
              {drivability.overallScore}
              <span className="text-xs font-normal opacity-85">/100</span>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {drivability.headlineVerdict}
          </p>

          {/* 5 Sub-dimension Bars */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
            {drivability.dimensions.map((dim) => (
              <div key={dim.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {dim.label}
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    {dim.score}/100
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#C93B2B] dark:bg-[#EF5340] rounded-full transition-all"
                    style={{ width: `${dim.score}%` }}
                  />
                </div>
                {persona !== 'calm' && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {dim.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT CARD: Power-to-Weight Ratio, Wheelbase Size & Weight Distribution */}
        <div
          data-testid="chassis-ptw-wheelbase-balance"
          className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] p-4 flex flex-col justify-between space-y-4"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Power-to-Weight Ratio, Wheelbase & Static Weight Distribution
                </h4>
              </div>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                {formatPowerUnit(powerKw, powerHp, unitSystem, true)} ·{' '}
                {formatTorqueUnit(torqueNm, unitSystem, true)}
              </span>
            </div>

            {/* 4 Key Chassis Metric Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
              <div className="p-2.5 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800">
                <div className="text-[10.5px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
                  Power-to-Weight
                </div>
                <div
                  data-testid="power-to-weight-primary"
                  className="font-mono text-sm sm:text-base font-bold text-[#C93B2B] dark:text-[#EF5340] mt-0.5 tabular-nums"
                >
                  {ptw.primaryLabel}
                </div>
                <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {ptw.secondaryLabel}
                </div>
              </div>

              <div className="p-2.5 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800">
                <div className="text-[10.5px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
                  Mass-to-Power
                </div>
                <div
                  data-testid="mass-to-power-readout"
                  className="font-mono text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums"
                >
                  {unitSystem.massUnit === 'lbs' || unitSystem.powerUnit === 'hp'
                    ? `${ptw.lbsPerHp} lbs/hp`
                    : `${ptw.kgPerKw} kg/kW`}
                </div>
                <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Kerb: {formatMassUnit(kerbWeightKg, unitSystem)}
                </div>
              </div>

              <div className="p-2.5 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800">
                <div className="text-[10.5px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
                  Wheelbase Size
                </div>
                <div
                  data-testid="wheelbase-size-readout"
                  className="font-mono text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums"
                >
                  {formatDimensionMmUnit(chassisSpec.wheelbaseMm, unitSystem)}
                </div>
                <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Turn: {chassisSpec.turningCircleM.toFixed(1)} m
                </div>
              </div>

              <div className="p-2.5 rounded-md bg-slate-50 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800">
                <div className="text-[10.5px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
                  Track Width (F / R)
                </div>
                <div
                  data-testid="track-width-readout"
                  className="font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-1 tabular-nums"
                >
                  {formatDimensionMmUnit(chassisSpec.frontTrackMm, unitSystem)} /{' '}
                  {formatDimensionMmUnit(chassisSpec.rearTrackMm, unitSystem)}
                </div>
                <div className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {ptw.performanceClassLabel}
                </div>
              </div>
            </div>
          </div>

          {/* Static Front / Rear Weight Distribution Visualizer */}
          <div
            data-testid="weight-distribution-card"
            className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                <span>Static Kerb Weight Distribution (Front / Rear Axle Split)</span>
              </span>
              <span
                data-testid="weight-distribution-label"
                className="font-mono font-bold text-slate-900 dark:text-white px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
              >
                {chassisSpec.weightDistributionFrontPct}% Front /{' '}
                {chassisSpec.weightDistributionRearPct}% Rear
              </span>
            </div>

            <div
              data-testid="weight-distribution-bar"
              className="w-full h-3.5 rounded-md overflow-hidden flex border border-slate-300 dark:border-slate-700 font-mono text-[10px] font-bold text-white"
            >
              <div
                style={{ width: `${chassisSpec.weightDistributionFrontPct}%` }}
                className="bg-[#C93B2B] flex items-center justify-start pl-2"
              >
                F {chassisSpec.weightDistributionFrontPct}%
              </div>
              <div
                style={{ width: `${chassisSpec.weightDistributionRearPct}%` }}
                className="bg-slate-700 dark:bg-slate-600 flex items-center justify-end pr-2"
              >
                R {chassisSpec.weightDistributionRearPct}%
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {chassisSpec.weightBalanceCharacterization}
            </p>
          </div>
        </div>
      </div>

      {/* Factory Wheel Alignment Settings (Toe, Camber & Caster) */}
      <div
        data-testid="factory-alignment-toe-camber-table"
        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <div>
              <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Factory OEM Wheel Alignment Specifications (Toe, Camber & Caster)
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Static unladen kerb ride-height geometry targets with full fuel tank.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-700 dark:text-slate-300">
            <Compass className="w-3 h-3 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <span>OEM Alignment Blueprint</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="p-2.5 rounded bg-slate-50 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Front Camber (Per Wheel)
            </div>
            <div
              data-testid="factory-front-camber"
              className="font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-1"
            >
              {chassisSpec.factoryAlignment.frontCamberLabel}
            </div>
          </div>

          <div className="p-2.5 rounded bg-slate-50 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Rear Camber (Per Wheel)
            </div>
            <div
              data-testid="factory-rear-camber"
              className="font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-1"
            >
              {chassisSpec.factoryAlignment.rearCamberLabel}
            </div>
          </div>

          <div className="p-2.5 rounded bg-slate-50 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Front Total Toe
            </div>
            <div
              data-testid="factory-front-toe"
              className="font-mono text-xs sm:text-sm font-bold text-[#C93B2B] dark:text-[#EF5340] mt-1"
            >
              {chassisSpec.factoryAlignment.frontToeLabel}
            </div>
          </div>

          <div className="p-2.5 rounded bg-slate-50 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Rear Total Toe
            </div>
            <div
              data-testid="factory-rear-toe"
              className="font-mono text-xs sm:text-sm font-bold text-[#C93B2B] dark:text-[#EF5340] mt-1"
            >
              {chassisSpec.factoryAlignment.rearToeLabel}
            </div>
          </div>

          <div className="p-2.5 rounded bg-slate-50 dark:bg-[#0E121A] border border-slate-200/80 dark:border-slate-800">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Front Caster / Rake Angle
            </div>
            <div
              data-testid="factory-front-caster"
              className="font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-1"
            >
              {chassisSpec.factoryAlignment.frontCasterLabel}
            </div>
          </div>
        </div>

        <div className="p-2.5 rounded bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 text-xs">
          <span className="font-bold text-amber-900 dark:text-amber-300">
            Fast-Road / Track Alignment Setup Note:{' '}
          </span>
          <span className="text-amber-900/90 dark:text-amber-200/90">
            {chassisSpec.factoryAlignment.fastRoadAndTrackSetupNote}
          </span>
        </div>
      </div>
    </section>
  );
}
