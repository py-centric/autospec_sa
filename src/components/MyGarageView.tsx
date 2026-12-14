import { useMemo, useState } from 'react';
import {
  CarFront,
  Check,
  Copy,
  Flag,
  Plus,
  ShieldAlert,
  Tag,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  OwnedGarageCar,
  VehicleListing,
  WillingnessToSellStatus,
} from '../types/vehicle';
import {
  buildOwnedCarSellSummary,
  calculateOwnedCarValuation,
  formatPowertrainLabel,
  formatZar,
  getEffectivePrice,
  summarizeMyGarage,
  VehicleCondition,
  ServiceHistoryType,
  WILLINGNESS_TO_SELL_META,
} from '../utils/calculations';
import { DetailTab } from './VehicleDetailModal';

interface MyGarageViewProps {
  allVehicles: VehicleListing[];
  ownedCars: OwnedGarageCar[];
  onAddCar: (car: OwnedGarageCar) => void;
  onUpdateCar: (car: OwnedGarageCar) => void;
  onRemoveCar: (id: string) => void;
  onInspectVehicle: (vehicle: VehicleListing, initialTab?: DetailTab) => void;
}

const SELL_STATUSES: WillingnessToSellStatus[] = [
  'not-for-sale',
  'open-to-offers',
  'actively-selling',
];

function formatSignedZar(amount: number): string {
  const rounded = Math.round(amount);
  if (rounded === 0) return formatZar(0);
  const absFormatted = formatZar(Math.abs(rounded));
  return rounded > 0 ? `+${absFormatted}` : `-${absFormatted}`;
}

export function MyGarageView({
  allVehicles,
  ownedCars,
  onAddCar,
  onUpdateCar,
  onRemoveCar,
  onInspectVehicle,
}: MyGarageViewProps) {
  const [showAddForm, setShowAddForm] = useState(ownedCars.length === 0);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    () => allVehicles[0]?.id ?? 'vw-golf-8-gti-r'
  );
  const selectedModel =
    allVehicles.find((v) => v.id === selectedVehicleId) ?? allVehicles[0];
  const [selectedTrimId, setSelectedTrimId] = useState<string>(
    () => selectedModel?.trims[0]?.id ?? ''
  );
  const [modelYear, setModelYear] = useState<number>(2023);
  const [purchasePriceZar, setPurchasePriceZar] = useState<number>(
    () => getEffectivePrice(selectedModel)
  );
  const [currentMileageKm, setCurrentMileageKm] = useState<number>(36000);
  const [condition, setCondition] = useState<VehicleCondition>('excellent');
  const [serviceHistory, setServiceHistory] =
    useState<ServiceHistoryType>('full-agent');
  const [willingnessToSell, setWillingnessToSell] =
    useState<WillingnessToSellStatus>('not-for-sale');
  const [askingPriceZar, setAskingPriceZar] = useState<string>('');
  const [nickname, setNickname] = useState<string>('');
  const [sellNotes, setSellNotes] = useState<string>('');
  const [copiedCarId, setCopiedCarId] = useState<string | null>(null);

  const summary = useMemo(
    () => summarizeMyGarage(ownedCars, allVehicles, 2026),
    [ownedCars, allVehicles]
  );

  const handleModelChange = (nextVehicleId: string) => {
    setSelectedVehicleId(nextVehicleId);
    const v = allVehicles.find((item) => item.id === nextVehicleId);
    if (v) {
      const firstTrim = v.trims[0];
      setSelectedTrimId(firstTrim?.id ?? '');
      setPurchasePriceZar(
        firstTrim ? firstTrim.specialPriceZar ?? firstTrim.priceZar : getEffectivePrice(v)
      );
    }
  };

  const handleTrimChange = (nextTrimId: string) => {
    setSelectedTrimId(nextTrimId);
    const trim = selectedModel?.trims.find((t) => t.id === nextTrimId);
    if (trim) {
      setPurchasePriceZar(trim.specialPriceZar ?? trim.priceZar);
    }
  };

  const handleSubmitNewCar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedModel) return;
    const parsedAsking = Number(askingPriceZar);
    const newEntry: OwnedGarageCar = {
      id: `own-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      vehicleId: selectedModel.id,
      trimId: selectedTrimId || selectedModel.trims[0]?.id,
      nickname: nickname.trim() || undefined,
      modelYear,
      purchasePriceZar: Math.max(20000, Math.round(purchasePriceZar)),
      currentMileageKm: Math.max(0, Math.round(currentMileageKm)),
      condition,
      serviceHistory,
      willingnessToSell,
      askingPriceZar:
        willingnessToSell !== 'not-for-sale' && parsedAsking > 0
          ? Math.round(parsedAsking)
          : undefined,
      sellNotes: sellNotes.trim() || undefined,
      addedAtIso: new Date().toISOString(),
    };
    onAddCar(newEntry);
    setNickname('');
    setSellNotes('');
    setAskingPriceZar('');
    setShowAddForm(false);
  };

  const handleCopySellCard = async (
    owned: OwnedGarageCar,
    vehicle: VehicleListing,
    valuation: ReturnType<typeof calculateOwnedCarValuation>
  ) => {
    const text = buildOwnedCarSellSummary(owned, vehicle, valuation);
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedCarId(owned.id);
      window.setTimeout(() => setCopiedCarId(null), 2400);
    } catch {
      setCopiedCarId(owned.id);
      window.setTimeout(() => setCopiedCarId(null), 2400);
    }
  };

  const sellReadyCount =
    summary.openToOffersCount + summary.activelySellingCount;

  return (
    <section className="space-y-6" data-testid="my-garage-section">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="max-w-3xl flex-1 min-w-[260px]">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CarFront
              className="w-6 h-6 text-[#C93B2B] dark:text-[#EF5340]"
              aria-hidden="true"
            />
            <span>My Garage & Live SA Resale Tracker</span>
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Add cars or motorbikes you currently own, monitor live South African resale valuations as odometer and condition change, and signal whether you are open to offers or actively selling.
          </p>
        </div>

        <button
          type="button"
          data-testid="my-garage-toggle-add"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white hover:opacity-95 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{showAddForm ? 'Hide Add Form' : 'Add Vehicle I Own'}</span>
        </button>
      </div>

      {/* Live Portfolio KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-[#131822]">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Owned Fleet
          </div>
          <div
            data-testid="my-garage-count"
            className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1"
          >
            {summary.totalVehicles}{' '}
            {summary.totalVehicles === 1 ? 'Vehicle' : 'Vehicles'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Original cost: {formatZar(summary.totalPurchaseCostZar)}
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-[#131822]">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Live Total Resale Value (SA)
          </div>
          <div
            data-testid="my-garage-live-total"
            className="font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1"
          >
            {formatZar(summary.totalLiveResaleValueZar)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Updated live from mileage, age & history
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-[#131822]">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Net Value vs Purchase
          </div>
          <div
            className={`font-mono text-2xl font-bold tabular-nums mt-1 ${
              summary.totalEquityDeltaZar >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-[#C93B2B] dark:text-[#EF5340]'
            }`}
          >
            {formatSignedZar(summary.totalEquityDeltaZar)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time equity delta across fleet
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-[#131822]">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Willingness to Sell
          </div>
          <div
            data-testid="my-garage-sell-count"
            className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1"
          >
            {sellReadyCount} Listed / Open
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {summary.activelySellingCount} actively selling ·{' '}
            {summary.openToOffersCount} open to offers
          </div>
        </div>
      </div>

      {/* Add Owned Vehicle Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmitNewCar}
          data-testid="my-garage-add-form"
          className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-white dark:bg-[#131822] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Register a Vehicle You Own
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Pick any SA car or motorbike, enter your model year, purchase price, and current odometer to compute live market value.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <label
                htmlFor="own-model"
                className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Model
              </label>
              <select
                id="own-model"
                data-testid="own-model-select"
                value={selectedVehicleId}
                onChange={(e) => handleModelChange(e.target.value)}
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              >
                {allVehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.brand} {v.model}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="own-trim"
                className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Trim Level
              </label>
              <select
                id="own-trim"
                value={selectedTrimId}
                onChange={(e) => handleTrimChange(e.target.value)}
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              >
                {selectedModel?.trims.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="own-year"
                className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Model Year
              </label>
              <input
                id="own-year"
                data-testid="own-year-input"
                type="number"
                min={2010}
                max={2026}
                value={modelYear}
                onChange={(e) => setModelYear(Number(e.target.value) || 2023)}
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="own-odometer"
                className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Current Odometer (km)
              </label>
              <input
                id="own-odometer"
                data-testid="own-odometer-input"
                type="number"
                min={0}
                max={450000}
                step={1}
                value={currentMileageKm}
                onChange={(e) => setCurrentMileageKm(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="own-purchase-price"
                className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Purchase Price Paid (ZAR)
              </label>
              <input
                id="own-purchase-price"
                data-testid="own-purchase-input"
                type="number"
                min={20000}
                step="any"
                value={purchasePriceZar}
                onChange={(e) => setPurchasePriceZar(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white font-mono tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="own-condition"
                className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Condition Grade
              </label>
              <select
                id="own-condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value as VehicleCondition)}
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              >
                <option value="concours">Concours / Garage Queen</option>
                <option value="excellent">Excellent</option>
                <option value="good">Good Daily</option>
                <option value="fair">Fair / Wear & Tear</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="own-service-history"
                className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Service History
              </label>
              <select
                id="own-service-history"
                value={serviceHistory}
                onChange={(e) =>
                  setServiceHistory(e.target.value as ServiceHistoryType)
                }
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              >
                <option value="full-agent">Full Franchise Agent History</option>
                <option value="specialist">Independent Specialist History</option>
                <option value="partial">Partial / Missing Books</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="own-sell-status"
                className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Willingness to Sell
              </label>
              <select
                id="own-sell-status"
                data-testid="own-sell-status-select"
                value={willingnessToSell}
                onChange={(e) =>
                  setWillingnessToSell(e.target.value as WillingnessToSellStatus)
                }
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              >
                <option value="not-for-sale">Keeper - Not For Sale</option>
                <option value="open-to-offers">Open to Offers</option>
                <option value="actively-selling">Actively Selling</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="own-nickname"
                className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Nickname / Reg (Optional)
              </label>
              <input
                id="own-nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="e.g. Weekend Track Toy"
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              />
            </div>

            {willingnessToSell !== 'not-for-sale' && (
              <div>
                <label
                  htmlFor="own-asking-price"
                  className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                >
                  Target Asking Price (ZAR)
                </label>
                <input
                  id="own-asking-price"
                  type="number"
                  min={20000}
                  step="any"
                  value={askingPriceZar}
                  onChange={(e) => setAskingPriceZar(e.target.value)}
                  placeholder="Auto-suggested if blank"
                  className="w-full px-2.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white font-mono tabular-nums"
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <label
                htmlFor="own-notes"
                className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Garage / Buyer Notes (Optional)
              </label>
              <input
                id="own-notes"
                type="text"
                value={sellNotes}
                onChange={(e) => setSellNotes(e.target.value)}
                placeholder="e.g. Full PPF front, Michelin PS4S fitted at 30k km, balance of Motorplan"
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="own-submit-btn"
              className="px-4 py-2 text-xs font-semibold rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 cursor-pointer"
            >
              Add to My Garage
            </button>
          </div>
        </form>
      )}

      {/* Owned Garage Entries */}
      {summary.entries.length === 0 ? (
        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-12 text-center bg-white dark:bg-[#131822] space-y-3">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            Your Garage is currently empty.
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Add cars or motorbikes you own to track live South African resale values, monitor active recalls, and toggle your willingness to sell.
          </p>
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Your First Vehicle</span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {summary.entries.map(({ owned, vehicle, trimName, valuation }) => {
            const sellMeta = WILLINGNESS_TO_SELL_META[owned.willingnessToSell];
            const effectiveAsking =
              owned.askingPriceZar ?? valuation.suggestedAskingZar;
            const isCopied = copiedCarId === owned.id;

            return (
              <article
                key={owned.id}
                data-testid={`owned-car-${owned.id}`}
                className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#131822] overflow-hidden"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* Image & Core Identity */}
                  <div className="lg:col-span-4 relative min-h-[200px] bg-slate-100 dark:bg-[#0E121A]">
                    <img
                      loading="lazy"
                      decoding="async"
                      src={vehicle.imageUrl}
                      alt={`${owned.modelYear} ${vehicle.brand} ${vehicle.model}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                      <span
                        data-testid={`owned-sell-badge-${owned.id}`}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold ${
                          owned.willingnessToSell === 'actively-selling'
                            ? 'bg-emerald-600 text-white'
                            : owned.willingnessToSell === 'open-to-offers'
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-900/85 text-slate-100'
                        }`}
                      >
                        <Tag className="w-3 h-3" aria-hidden="true" />
                        <span>{sellMeta.shortLabel}</span>
                      </span>

                      {valuation.activeRecallCount > 0 && (
                        <button
                          type="button"
                          onClick={() => onInspectVehicle(vehicle, 'safety')}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#C93B2B] text-white text-[11px] font-bold cursor-pointer hover:opacity-95"
                        >
                          <Flag className="w-3 h-3 fill-current" aria-hidden="true" />
                          <span>
                            {valuation.activeRecallCount} Active Recall
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <div className="text-[11px] font-mono text-slate-200">
                        {owned.modelYear} · {formatPowertrainLabel(vehicle)} ·{' '}
                        {owned.nickname ? `"${owned.nickname}"` : vehicle.generation}
                      </div>
                      <h3 className="font-display text-lg font-bold leading-snug">
                        {vehicle.brand} {vehicle.model}
                      </h3>
                      <div className="text-xs text-slate-200 truncate">
                        {trimName}
                      </div>
                    </div>
                  </div>

                  {/* Live Valuation + Inline Controls */}
                  <div className="lg:col-span-8 p-5 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Live SA Resale Value
                        </div>
                        <div
                          data-testid={`owned-live-value-${owned.id}`}
                          className="font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5"
                        >
                          {formatZar(valuation.liveResaleValueZar)}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                          {valuation.retentionVsNewPct}% of current new ({formatZar(valuation.referenceNewPriceZar)})
                        </div>
                      </div>

                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Equity vs Purchase ({formatZar(owned.purchasePriceZar)})
                        </div>
                        <div
                          className={`font-mono text-lg font-bold tabular-nums mt-0.5 inline-flex items-center gap-1 ${
                            valuation.equityDeltaZar >= 0
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-[#C93B2B] dark:text-[#EF5340]'
                          }`}
                        >
                          {valuation.equityDeltaZar >= 0 ? (
                            <TrendingUp className="w-4 h-4" />
                          ) : (
                            <TrendingDown className="w-4 h-4" />
                          )}
                          <span>
                            {formatSignedZar(valuation.equityDeltaZar)} (
                            {valuation.equityDeltaPct >= 0 ? '+' : ''}
                            {valuation.equityDeltaPct}%)
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {valuation.mileageAssessment} (~{valuation.avgAnnualKm.toLocaleString()} km/yr)
                        </div>
                      </div>

                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Suggested Private / Trade Range
                        </div>
                        <div className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                          {formatZar(Math.round(valuation.liveResaleValueZar * 0.93))} -{' '}
                          {formatZar(valuation.suggestedAskingZar)}
                        </div>
                        {valuation.activeRecallCount > 0 && (
                          <button
                            type="button"
                            onClick={() => onInspectVehicle(vehicle, 'safety')}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline mt-0.5 cursor-pointer"
                          >
                            <ShieldAlert className="w-3 h-3" />
                            <span>Check open SA safety recall notice</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Inline Live Valuation Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <label
                          htmlFor={`edit-odo-${owned.id}`}
                          className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                        >
                          Live Odometer (km)
                        </label>
                        <input
                          id={`edit-odo-${owned.id}`}
                          data-testid={`owned-odo-input-${owned.id}`}
                          type="number"
                          min={0}
                          max={450000}
                          step={1}
                          value={owned.currentMileageKm}
                          onChange={(e) =>
                            onUpdateCar({
                              ...owned,
                              currentMileageKm: Math.max(
                                0,
                                Number(e.target.value) || 0
                              ),
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white font-mono tabular-nums"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-cond-${owned.id}`}
                          className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                        >
                          Condition Grade
                        </label>
                        <select
                          id={`edit-cond-${owned.id}`}
                          data-testid={`owned-condition-select-${owned.id}`}
                          value={owned.condition}
                          onChange={(e) =>
                            onUpdateCar({
                              ...owned,
                              condition: e.target.value as VehicleCondition,
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
                        >
                          <option value="concours">Concours (+5%)</option>
                          <option value="excellent">Excellent (+2%)</option>
                          <option value="good">Good Daily (Base)</option>
                          <option value="fair">Fair (-12%)</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-hist-${owned.id}`}
                          className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                        >
                          Service History
                        </label>
                        <select
                          id={`edit-hist-${owned.id}`}
                          value={owned.serviceHistory}
                          onChange={(e) =>
                            onUpdateCar({
                              ...owned,
                              serviceHistory: e.target.value as ServiceHistoryType,
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white"
                        >
                          <option value="full-agent">Full Franchise Agent (+3%)</option>
                          <option value="specialist">Specialist (Base)</option>
                          <option value="partial">Partial Books (-12%)</option>
                        </select>
                      </div>
                    </div>

                    {/* Willingness to Sell Control Panel */}
                    <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">
                            Willingness to Sell Status
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {sellMeta.description}
                          </div>
                        </div>

                        <div
                          role="group"
                          aria-label="Willingness to sell status"
                          className="inline-flex items-center p-1 rounded-md bg-white dark:bg-[#131822] border border-slate-200 dark:border-slate-700"
                        >
                          {SELL_STATUSES.map((status) => {
                            const active = owned.willingnessToSell === status;
                            return (
                              <button
                                key={status}
                                type="button"
                                data-testid={`owned-sell-btn-${owned.id}-${status}`}
                                onClick={() =>
                                  onUpdateCar({
                                    ...owned,
                                    willingnessToSell: status,
                                    askingPriceZar:
                                      status !== 'not-for-sale'
                                        ? owned.askingPriceZar ??
                                          valuation.suggestedAskingZar
                                        : owned.askingPriceZar,
                                  })
                                }
                                className={`px-2.5 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                                  active
                                    ? status === 'actively-selling'
                                      ? 'bg-emerald-600 text-white'
                                      : status === 'open-to-offers'
                                      ? 'bg-amber-500 text-slate-950'
                                      : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                }`}
                              >
                                {WILLINGNESS_TO_SELL_META[status].shortLabel}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {owned.willingnessToSell !== 'not-for-sale' && (
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-800 text-xs items-end">
                          <div className="sm:col-span-4">
                            <label
                              htmlFor={`asking-${owned.id}`}
                              className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                            >
                              Target Asking Price (ZAR)
                            </label>
                            <input
                              id={`asking-${owned.id}`}
                              data-testid={`owned-asking-input-${owned.id}`}
                              type="number"
                              min={20000}
                              step="any"
                              value={effectiveAsking}
                              onChange={(e) =>
                                onUpdateCar({
                                  ...owned,
                                  askingPriceZar: Math.max(
                                    0,
                                    Number(e.target.value) || 0
                                  ),
                                })
                              }
                              className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white font-mono font-bold tabular-nums"
                            />
                          </div>

                          <div className="sm:col-span-5">
                            <label
                              htmlFor={`sell-note-${owned.id}`}
                              className="block font-semibold text-slate-600 dark:text-slate-400 mb-1"
                            >
                              Buyer / Condition Note
                            </label>
                            <input
                              id={`sell-note-${owned.id}`}
                              type="text"
                              value={owned.sellNotes ?? ''}
                              onChange={(e) =>
                                onUpdateCar({
                                  ...owned,
                                  sellNotes: e.target.value,
                                })
                              }
                              placeholder="Optional spec highlights or viewing city..."
                              className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <button
                              type="button"
                              data-testid={`owned-copy-listing-${owned.id}`}
                              onClick={() =>
                                handleCopySellCard(owned, vehicle, valuation)
                              }
                              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer whitespace-nowrap"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Copied Summary</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy Listing Card</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Footer Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onInspectVehicle(vehicle, 'overview')}
                        className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Inspect Full SA Specs & Service Plan
                      </button>

                      <button
                        type="button"
                        data-testid={`owned-remove-${owned.id}`}
                        onClick={() => onRemoveCar(owned.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md text-[#C93B2B] dark:text-[#EF5340] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Remove from Garage</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
