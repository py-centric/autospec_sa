import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Building2,
  CheckCircle2,
  Gavel,
  Mail,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { VehicleListing, VehicleTrim } from '../types/vehicle';
import { formatZar, getEffectivePrice } from '../utils/calculations';
import {
  appendCustomDealerBid,
  computeDealerBidSummaryStats,
  createDealerReverseAuction,
  CustomDealerBidInput,
  DealerAuctionSpecRequest,
  DirectDealerEnquiryDraft,
  DirectDealerEnquiryRecord,
  getBestOfferedBid,
  getParticipatingDealershipsForVehicle,
  PaymentPreference,
  SaDealRegion,
  triggerDealerCounterBidRound,
  validateCustomDealerBid,
  validateDirectDealerEnquiry,
} from '../utils/dealerBiddingEngine';

interface DealerEnquiryAndBidsPanelProps {
  vehicle: VehicleListing;
  activeTrim?: VehicleTrim;
  initialMode?: 'enquiry' | 'bids';
  suggestedDealershipName?: string;
  onClose: () => void;
}

const DIRECT_ENQUIRY_STORAGE_KEY = 'autospec-dealer-enquiries-v1';
const DEALER_AUCTIONS_STORAGE_KEY = 'autospec-dealer-auctions-v1';

function loadEnquiries(): DirectDealerEnquiryRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DIRECT_ENQUIRY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadAuctionsMap(): Record<string, DealerAuctionSpecRequest> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(DEALER_AUCTIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function DealerEnquiryAndBidsPanel({
  vehicle,
  activeTrim,
  initialMode = 'enquiry',
  suggestedDealershipName,
  onClose,
}: DealerEnquiryAndBidsPanelProps) {
  const [mode, setMode] = useState<'enquiry' | 'bids'>(initialMode);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const defaultTrim = activeTrim ?? vehicle.trims[0];
  const defaultListPrice = defaultTrim?.priceZar ?? getEffectivePrice(vehicle);

  const participatingDealerships = useMemo(
    () => getParticipatingDealershipsForVehicle(vehicle, suggestedDealershipName),
    [vehicle, suggestedDealershipName]
  );

  // Mode 1: Dealer Enquiry Form (with embedded Simultaneous Multi-Dealer Bidding)
  const [enquiryDraft, setEnquiryDraft] = useState<DirectDealerEnquiryDraft>(() => ({
    dealershipName: suggestedDealershipName || vehicle.dealerLocation,
    trimId: defaultTrim?.id ?? '',
    paymentType: 'Instalment Finance',
    hasTradeIn: false,
    tradeInSummary: '',
    fullName: '',
    phone: '',
    email: '',
    message: `Hi, I would like a formal SA showroom quote and stock availability for the ${vehicle.year} ${vehicle.brand} ${vehicle.model} (${defaultTrim?.name ?? 'Standard'}).`,
    enableDealerBidding: true,
    selectedDealerKeys: participatingDealerships.slice(0, 4).map((d) => d.key),
  }));
  const [enquiryErrors, setEnquiryErrors] = useState<string[]>([]);
  const [savedEnquiries, setSavedEnquiries] = useState<DirectDealerEnquiryRecord[]>(() =>
    loadEnquiries()
  );
  const [lastEnquiryRef, setLastEnquiryRef] = useState<string | null>(null);
  const [lastEnquiryBroadcastCount, setLastEnquiryBroadcastCount] = useState<number>(0);

  useEffect(() => {
    if (suggestedDealershipName) {
      setEnquiryDraft((prev) => ({
        ...prev,
        dealershipName: suggestedDealershipName,
        selectedDealerKeys: prev.selectedDealerKeys?.includes('nearest-detected')
          ? prev.selectedDealerKeys
          : ['nearest-detected', ...(prev.selectedDealerKeys ?? []).slice(0, 3)],
      }));
    }
  }, [suggestedDealershipName]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        DIRECT_ENQUIRY_STORAGE_KEY,
        JSON.stringify(savedEnquiries)
      );
    } catch {
      // Ignore quota errors
    }
  }, [savedEnquiries]);

  // Mode 2: Multi-Dealer Reverse-Bid Auction state
  const [auctionsByVehicle, setAuctionsByVehicle] = useState<
    Record<string, DealerAuctionSpecRequest>
  >(() => loadAuctionsMap());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        DEALER_AUCTIONS_STORAGE_KEY,
        JSON.stringify(auctionsByVehicle)
      );
    } catch {
      // Ignore quota errors
    }
  }, [auctionsByVehicle]);

  const activeAuction = auctionsByVehicle[vehicle.id] ?? null;

  const [bidTrimId, setBidTrimId] = useState<string>(defaultTrim?.id ?? '');
  const [bidRegion, setBidRegion] = useState<SaDealRegion>('Gauteng');
  const [bidPayment, setBidPayment] = useState<PaymentPreference>('Cash');
  const [bidTargetBudget, setBidTargetBudget] = useState<number>(
    Math.round((defaultListPrice * 0.94) / 1000) * 1000
  );
  const [bidSpecNotes, setBidSpecNotes] = useState<string>(
    'Factory warranty + Smash & Grab; open to demo or new showroom stock'
  );
  const [bidBuyerName, setBidBuyerName] = useState<string>('');
  const [bidBuyerContact, setBidBuyerContact] = useState<string>('');
  const [auctionFormError, setAuctionFormError] = useState<string | null>(null);

  // Dealer Desk Portal: Submit a live competing bid
  const [showDealerDeskForm, setShowDealerDeskForm] = useState<boolean>(false);
  const [customBidDraft, setCustomBidDraft] = useState<CustomDealerBidInput>({
    dealerName: '',
    city: 'Sandton',
    province: 'Gauteng',
    vehiclePriceZar: Math.round((defaultListPrice * 0.92) / 500) * 500,
    onTheRoadFeesZar: 4500,
    includedExtrasText: 'Free Smash & Grab, Free 1st Service Voucher',
    stockEta: 'In Stock · Immediate Delivery',
  });
  const [customBidErrors, setCustomBidErrors] = useState<string[]>([]);

  const selectedBidTrim = useMemo(
    () => vehicle.trims.find((t) => t.id === bidTrimId) ?? vehicle.trims[0],
    [vehicle.trims, bidTrimId]
  );

  const toggleSelectedDealerKey = (key: string) => {
    setEnquiryDraft((prev) => {
      const current = prev.selectedDealerKeys ?? [];
      const exists = current.includes(key);
      return {
        ...prev,
        selectedDealerKeys: exists
          ? current.filter((item) => item !== key)
          : [...current, key],
      };
    });
  };

  const handleDirectEnquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateDirectDealerEnquiry(enquiryDraft);
    if (errs.length > 0) {
      setEnquiryErrors(errs);
      setLastEnquiryRef(null);
      return;
    }
    setEnquiryErrors([]);
    const trimObj =
      vehicle.trims.find((t) => t.id === enquiryDraft.trimId) ?? vehicle.trims[0];
    const ref = `ENQ-${String(Math.floor(1000 + Math.random() * 9000))}`;

    let bestOfferPrice: number | undefined;
    let bestOfferDealer: string | undefined;
    let broadcastCount = 1;

    if (enquiryDraft.enableDealerBidding && trimObj) {
      const selectedKeys = enquiryDraft.selectedDealerKeys ?? [];
      const createdAuction = createDealerReverseAuction({
        vehicle,
        trim: trimObj,
        region: 'National (All SA)',
        paymentType: enquiryDraft.paymentType,
        targetBudgetZar: bidTargetBudget,
        paintOrSpecNotes: enquiryDraft.message,
        buyerName: enquiryDraft.fullName,
        buyerContact: `${enquiryDraft.phone} · ${enquiryDraft.email}`,
        selectedDealerKeys: selectedKeys,
        suggestedDealershipName,
      });
      setAuctionsByVehicle((prev) => ({
        ...prev,
        [vehicle.id]: createdAuction,
      }));
      const bestSummary = getBestOfferedBid(createdAuction);
      bestOfferPrice = bestSummary?.bestBid.effectiveTotalZar;
      bestOfferDealer = bestSummary?.bestBid.dealerName;
      broadcastCount = createdAuction.bids.length;
      const currentLowest = createdAuction.bids[0]?.vehiclePriceZar ?? trimObj.priceZar;
      setCustomBidDraft((prev) => ({
        ...prev,
        vehiclePriceZar: Math.max(
          Math.round(trimObj.priceZar * 0.8),
          currentLowest - 7500
        ),
      }));
    }

    const record: DirectDealerEnquiryRecord = {
      ...enquiryDraft,
      dealershipName: enquiryDraft.enableDealerBidding
        ? `${broadcastCount} Competing SA Dealerships`
        : enquiryDraft.dealershipName,
      enquiryRef: ref,
      vehicleId: vehicle.id,
      vehicleLabel: `${vehicle.year} ${vehicle.brand} ${vehicle.model}`,
      trimName: trimObj?.name ?? vehicle.model,
      listPriceZar: trimObj?.priceZar ?? getEffectivePrice(vehicle),
      submittedAtIso: new Date().toISOString(),
      status: enquiryDraft.enableDealerBidding
        ? 'Broadcast to Multiple Dealerships'
        : 'Sent to Dealer Desk',
      quotedDealershipCount: broadcastCount,
      bestOfferedPriceZar: bestOfferPrice,
      bestDealerName: bestOfferDealer,
    };
    setSavedEnquiries((prev) => [record, ...prev]);
    setLastEnquiryRef(ref);
    setLastEnquiryBroadcastCount(broadcastCount);
  };

  const handleLaunchReverseAuction = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedBidTrim) return;
    if (bidTargetBudget < Math.round(selectedBidTrim.priceZar * 0.65)) {
      setAuctionFormError(
        `Enter a realistic target budget (at least ${formatZar(
          Math.round(selectedBidTrim.priceZar * 0.65)
        )}).`
      );
      return;
    }
    setAuctionFormError(null);
    const created = createDealerReverseAuction({
      vehicle,
      trim: selectedBidTrim,
      region: bidRegion,
      paymentType: bidPayment,
      targetBudgetZar: bidTargetBudget,
      paintOrSpecNotes: bidSpecNotes,
      buyerName: bidBuyerName || 'AutoSpec SA Buyer',
      buyerContact: bidBuyerContact || 'Verified App Enquiry',
    });
    setAuctionsByVehicle((prev) => ({
      ...prev,
      [vehicle.id]: created,
    }));
    const currentLowest = created.bids[0]?.vehiclePriceZar ?? selectedBidTrim.priceZar;
    setCustomBidDraft((prev) => ({
      ...prev,
      vehiclePriceZar: Math.max(
        Math.round(selectedBidTrim.priceZar * 0.8),
        currentLowest - 7500
      ),
    }));
  };

  const handleCounterBidRound = () => {
    if (!activeAuction) return;
    const next = triggerDealerCounterBidRound(activeAuction);
    setAuctionsByVehicle((prev) => ({
      ...prev,
      [vehicle.id]: next,
    }));
  };

  const handleAcceptBid = (bidId: string) => {
    if (!activeAuction) return;
    setAuctionsByVehicle((prev) => ({
      ...prev,
      [vehicle.id]: {
        ...activeAuction,
        acceptedBidId: bidId,
      },
    }));
  };

  const handleResetAuction = () => {
    setAuctionsByVehicle((prev) => {
      const next = { ...prev };
      delete next[vehicle.id];
      return next;
    });
    setShowDealerDeskForm(false);
  };

  const handleSubmitCustomDealerBid = (e: FormEvent) => {
    e.preventDefault();
    if (!activeAuction) return;
    const errs = validateCustomDealerBid(customBidDraft, activeAuction.listPriceZar);
    if (errs.length > 0) {
      setCustomBidErrors(errs);
      return;
    }
    setCustomBidErrors([]);
    const updated = appendCustomDealerBid(activeAuction, customBidDraft);
    setAuctionsByVehicle((prev) => ({
      ...prev,
      [vehicle.id]: updated,
    }));
    setShowDealerDeskForm(false);
    setCustomBidDraft((prev) => ({
      ...prev,
      dealerName: '',
    }));
  };

  const vehicleEnquiries = useMemo(
    () => savedEnquiries.filter((e) => e.vehicleId === vehicle.id),
    [savedEnquiries, vehicle.id]
  );

  const acceptedBid = activeAuction?.bids.find(
    (b) => b.id === activeAuction.acceptedBidId
  );

  const bestOfferSummary = useMemo(
    () => getBestOfferedBid(activeAuction),
    [activeAuction]
  );

  const selectedDealerCount = enquiryDraft.selectedDealerKeys?.length ?? 0;

  const selectedEnquiryTrim = useMemo(
    () => vehicle.trims.find((t) => t.id === enquiryDraft.trimId) ?? vehicle.trims[0],
    [vehicle.trims, enquiryDraft.trimId]
  );

  // Live summary dashboard stats for the selected vehicle spec (uses submitted active auction when matching trim, otherwise live participating dealer quotes for selected dealerships)
  const enquiryDashboardContext = useMemo(() => {
    const activeMatchesTrim =
      activeAuction &&
      selectedEnquiryTrim &&
      activeAuction.trimId === selectedEnquiryTrim.id &&
      activeAuction.bids.length > 0;

    if (activeMatchesTrim && activeAuction) {
      return {
        isLiveSubmittedAuction: true,
        roundNumber: activeAuction.roundNumber,
        listPriceZar: activeAuction.listPriceZar,
        trimName: activeAuction.trimName,
        stats: computeDealerBidSummaryStats(
          activeAuction.bids,
          activeAuction.listPriceZar
        ),
      };
    }

    if (!selectedEnquiryTrim) {
      return {
        isLiveSubmittedAuction: false,
        roundNumber: 1,
        listPriceZar: defaultListPrice,
        trimName: vehicle.model,
        stats: null,
      };
    }

    const activeKeys =
      enquiryDraft.selectedDealerKeys && enquiryDraft.selectedDealerKeys.length >= 2
        ? enquiryDraft.selectedDealerKeys
        : participatingDealerships.slice(0, 4).map((d) => d.key);

    const previewAuction = createDealerReverseAuction({
      vehicle,
      trim: selectedEnquiryTrim,
      region: 'National (All SA)',
      paymentType: enquiryDraft.paymentType,
      targetBudgetZar: Math.round((selectedEnquiryTrim.priceZar * 0.94) / 1000) * 1000,
      paintOrSpecNotes: enquiryDraft.message,
      buyerName: enquiryDraft.fullName || 'Prospective Buyer',
      buyerContact: enquiryDraft.phone || 'Preview',
      selectedDealerKeys: activeKeys,
      suggestedDealershipName,
    });

    return {
      isLiveSubmittedAuction: false,
      roundNumber: 1,
      listPriceZar: previewAuction.listPriceZar,
      trimName: previewAuction.trimName,
      stats: computeDealerBidSummaryStats(
        previewAuction.bids,
        previewAuction.listPriceZar
      ),
    };
  }, [
    activeAuction,
    selectedEnquiryTrim,
    defaultListPrice,
    vehicle,
    enquiryDraft.selectedDealerKeys,
    enquiryDraft.paymentType,
    enquiryDraft.message,
    enquiryDraft.fullName,
    enquiryDraft.phone,
    participatingDealerships,
    suggestedDealershipName,
  ]);

  return (
    <section
      data-testid="dealer-enquiry-and-bids-panel"
      aria-label="Enquire with dealer and reverse-bid dealer marketplace"
      className="no-print border border-[#C93B2B]/40 dark:border-[#EF5340]/40 rounded-lg p-4 sm:p-5 bg-white dark:bg-[#131822] shadow-sm space-y-4"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>South African Franchise Dealer Desk</span>
            <span aria-hidden="true">·</span>
            <span>{vehicle.year} {vehicle.brand} {vehicle.model}</span>
          </div>
          <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
            <span>Enquire with Dealer &amp; Competing Lowest-Deal Bids</span>
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="tablist"
            aria-label="Dealer enquiry mode"
            className="inline-flex items-center p-1 rounded-md bg-slate-100 dark:bg-[#0E121A] border border-slate-200 dark:border-slate-800 text-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'enquiry'}
              data-testid="dealer-mode-direct-enquiry"
              onClick={() => setMode('enquiry')}
              className={`min-h-[34px] px-3 py-1 rounded font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'enquiry'
                  ? 'bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Enquire with Dealer
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'bids'}
              data-testid="dealer-mode-reverse-bids"
              onClick={() => setMode('bids')}
              className={`min-h-[34px] px-3 py-1 rounded font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'bids'
                  ? 'bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Let Dealers Bid ({activeAuction ? activeAuction.bids.length : 'Lowest Deal'})
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dealer enquiry panel"
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-md border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* MODE 1: Direct Dealer Enquiry */}
      {mode === 'enquiry' && (
        <div className="space-y-4">
          <form
            onSubmit={handleDirectEnquirySubmit}
            noValidate
            data-testid="direct-dealer-enquiry-form"
            className="space-y-3.5 text-xs"
          >
            {enquiryErrors.length > 0 && (
              <div
                role="alert"
                data-testid="direct-enquiry-errors"
                className="rounded-md border border-[#C93B2B]/50 bg-[#C93B2B]/10 p-3 text-[#A0291C] dark:text-red-300 space-y-1"
              >
                <div className="font-semibold">Fix the following fields:</div>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                  {enquiryErrors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {lastEnquiryRef && (
              <div
                role="status"
                data-testid="direct-enquiry-success"
                className="rounded-md border border-emerald-500/50 bg-emerald-50 dark:bg-emerald-950/30 p-3 flex items-start gap-2 text-emerald-900 dark:text-emerald-200"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold">
                    {lastEnquiryBroadcastCount > 1
                      ? `Simultaneous quote request sent to ${lastEnquiryBroadcastCount} dealerships (${lastEnquiryRef})`
                      : `Enquiry dispatched to ${enquiryDraft.dealershipName} (${lastEnquiryRef})`}
                  </div>
                  <p className="text-[11px] mt-0.5">
                    {lastEnquiryBroadcastCount > 1 && bestOfferSummary
                      ? `Best offered price surfaced below: ${formatZar(bestOfferSummary.bestBid.effectiveTotalZar)} from ${bestOfferSummary.bestBid.dealerName}.`
                      : 'Want to benchmark their price? Enable Dealer Bidding below to request simultaneous quotes from multiple SA dealerships.'}
                  </p>
                </div>
              </div>
            )}

            {/* Embedded Dealer Bidding Toggle & Simultaneous Multi-Dealership Selector */}
            <div
              data-testid="enquiry-dealer-bidding-box"
              className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0E121A] p-3.5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    data-testid="enq-enable-dealer-bidding"
                    checked={Boolean(enquiryDraft.enableDealerBidding)}
                    onChange={(e) =>
                      setEnquiryDraft((prev) => ({
                        ...prev,
                        enableDealerBidding: e.target.checked,
                      }))
                    }
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#C93B2B] focus:ring-[#C93B2B]"
                  />
                  <span>
                    <span className="block font-display text-sm font-bold text-slate-900 dark:text-white">
                      Dealer Bidding - Request Simultaneous Quotes from Multiple Dealerships
                    </span>
                    <span className="block text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                      Send this enquiry to multiple official SA dealerships at once and automatically compare offers to display the best offered price.
                    </span>
                  </span>
                </label>

                {enquiryDraft.enableDealerBidding && (
                  <div className="flex items-center gap-2 text-[11px] shrink-0">
                    <span
                      data-testid="enq-selected-dealer-count"
                      className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums"
                    >
                      {selectedDealerCount} of {participatingDealerships.length} selected
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setEnquiryDraft((prev) => ({
                          ...prev,
                          selectedDealerKeys: participatingDealerships.map((d) => d.key),
                        }))
                      }
                      className="font-semibold text-[#C93B2B] dark:text-[#EF5340] hover:underline cursor-pointer"
                    >
                      Select All
                    </button>
                  </div>
                )}
              </div>

              {enquiryDraft.enableDealerBidding && (
                <div className="space-y-3 pt-1">
                  <div
                    data-testid="enq-multi-dealer-checklist"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2"
                  >
                    {participatingDealerships.map((dealer) => {
                      const isChecked = (enquiryDraft.selectedDealerKeys ?? []).includes(dealer.key);
                      return (
                        <label
                          key={dealer.key}
                          data-testid={`enq-dealer-option-${dealer.key}`}
                          className={`flex items-start gap-2 p-2.5 rounded-md border transition-colors cursor-pointer ${
                            isChecked
                              ? 'border-[#C93B2B] dark:border-[#EF5340] bg-white dark:bg-[#131822]'
                              : 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-[#131822]/50 opacity-75 hover:opacity-100'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectedDealerKey(dealer.key)}
                            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#C93B2B] focus:ring-[#C93B2B]"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold text-slate-900 dark:text-white leading-snug truncate">
                              {dealer.dealerName}
                            </span>
                            <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                              {dealer.city}, {dealer.province} · {dealer.rating.toFixed(1)}★
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <label
                        htmlFor={`enq-target-budget-${vehicle.id}`}
                        className="block font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Target Out-the-Door Price (ZAR, Optional)
                      </label>
                      <input
                        id={`enq-target-budget-${vehicle.id}`}
                        type="number"
                        step={5000}
                        value={bidTargetBudget}
                        onChange={(e) => setBidTargetBudget(Number(e.target.value) || 0)}
                        className="w-full min-h-[38px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white font-mono tabular-nums"
                      />
                    </div>
                    <div className="flex items-end text-[11px] text-slate-500 dark:text-slate-400 pb-1">
                      Your contact details stay private until you choose to accept the best offered price.
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Dealer Bid Summary Dashboard (Average, Lowest & Highest Bid Prices for Selected Spec) */}
            {enquiryDashboardContext.stats && (
              <div
                data-testid="dealer-bid-summary-dashboard"
                aria-label="Participating dealership bid price summary dashboard"
                className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] p-3.5 sm:p-4 space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {enquiryDashboardContext.isLiveSubmittedAuction
                        ? `Active Quotes Received · Round ${enquiryDashboardContext.roundNumber}`
                        : 'Participating SA Dealership Quote Benchmark'}{' '}
                      · {enquiryDashboardContext.stats.bidCount} Dealerships
                    </div>
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      Dealer Bid Price Summary - {enquiryDashboardContext.trimName}
                    </h4>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    SA Retail List: {formatZar(enquiryDashboardContext.listPriceZar)}
                  </div>
                </div>

                {/* 3 KPI Cards: Lowest, Average, Highest */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="rounded-md border border-emerald-500/40 bg-emerald-50/60 dark:bg-emerald-950/20 p-3">
                    <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                      Lowest Bid (Best Local Deal)
                    </div>
                    <div
                      data-testid="bid-summary-lowest"
                      className="font-mono text-lg font-bold text-emerald-900 dark:text-emerald-200 tabular-nums mt-0.5"
                    >
                      {formatZar(enquiryDashboardContext.stats.lowestPriceZar)}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate mt-0.5">
                      {enquiryDashboardContext.stats.lowestDealerName} (
                      {enquiryDashboardContext.stats.lowestDealerCity})
                    </div>
                    <div className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                      Saves {formatZar(enquiryDashboardContext.stats.savingsBelowAverageZar)} below avg
                    </div>
                  </div>

                  <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Average Dealer Bid
                    </div>
                    <div
                      data-testid="bid-summary-average"
                      className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
                    >
                      {formatZar(enquiryDashboardContext.stats.averagePriceZar)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Mean out-the-door across {enquiryDashboardContext.stats.bidCount} bids
                    </div>
                    <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                      {formatZar(enquiryDashboardContext.stats.savingsBelowListZar)} max off list
                    </div>
                  </div>

                  <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-3">
                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Highest Dealer Bid
                    </div>
                    <div
                      data-testid="bid-summary-highest"
                      className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5"
                    >
                      {formatZar(enquiryDashboardContext.stats.highestPriceZar)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {enquiryDashboardContext.stats.highestDealerName} (
                      {enquiryDashboardContext.stats.highestDealerCity})
                    </div>
                    <div className="font-mono text-[10px] text-[#C93B2B] dark:text-[#EF5340] tabular-nums mt-0.5">
                      {formatZar(enquiryDashboardContext.stats.spreadZar)} high-low bid spread
                    </div>
                  </div>
                </div>

                {/* Visual Bid Spread Spectrum Bar */}
                <div className="space-y-1 pt-0.5">
                  <div className="relative h-2.5 rounded-sm bg-slate-200 dark:bg-slate-800 overflow-visible">
                    <div
                      className="absolute inset-y-0 left-0 rounded-l-sm bg-emerald-600/80 dark:bg-emerald-500/80"
                      style={{
                        width: `${enquiryDashboardContext.stats.averagePositionPct}%`,
                      }}
                    />
                    <div
                      title={`Average Bid: ${formatZar(enquiryDashboardContext.stats.averagePriceZar)}`}
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-4 rounded-xs bg-slate-900 dark:bg-white border border-white dark:border-slate-900"
                      style={{
                        left: `${enquiryDashboardContext.stats.averagePositionPct}%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>
                      Lowest: {formatZar(enquiryDashboardContext.stats.lowestPriceZar)}
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      Avg: {formatZar(enquiryDashboardContext.stats.averagePriceZar)}
                    </span>
                    <span>
                      Highest: {formatZar(enquiryDashboardContext.stats.highestPriceZar)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {!enquiryDraft.enableDealerBidding && (
                <div className="space-y-1">
                  <label
                    htmlFor={`enq-dealer-${vehicle.id}`}
                    className="block font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Target Dealership *
                  </label>
                  <input
                    id={`enq-dealer-${vehicle.id}`}
                    data-testid="enq-dealership-input"
                    type="text"
                    value={enquiryDraft.dealershipName}
                    onChange={(e) =>
                      setEnquiryDraft((prev) => ({ ...prev, dealershipName: e.target.value }))
                    }
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label
                  htmlFor={`enq-trim-${vehicle.id}`}
                  className="block font-semibold text-slate-700 dark:text-slate-200"
                >
                  Trim Level *
                </label>
                <select
                  id={`enq-trim-${vehicle.id}`}
                  value={enquiryDraft.trimId}
                  onChange={(e) =>
                    setEnquiryDraft((prev) => ({ ...prev, trimId: e.target.value }))
                  }
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white"
                >
                  {vehicle.trims.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({formatZar(t.priceZar)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`enq-payment-${vehicle.id}`}
                  className="block font-semibold text-slate-700 dark:text-slate-200"
                >
                  Purchase Method
                </label>
                <select
                  id={`enq-payment-${vehicle.id}`}
                  value={enquiryDraft.paymentType}
                  onChange={(e) =>
                    setEnquiryDraft((prev) => ({
                      ...prev,
                      paymentType: e.target.value as PaymentPreference,
                    }))
                  }
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white"
                >
                  <option value="Instalment Finance">Instalment Finance</option>
                  <option value="Cash">Cash Buyer</option>
                  <option value="Balloon / Residual">Balloon / Residual</option>
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`enq-name-${vehicle.id}`}
                  className="block font-semibold text-slate-700 dark:text-slate-200"
                >
                  Your Full Name *
                </label>
                <input
                  id={`enq-name-${vehicle.id}`}
                  data-testid="enq-name-input"
                  type="text"
                  value={enquiryDraft.fullName}
                  onChange={(e) =>
                    setEnquiryDraft((prev) => ({ ...prev, fullName: e.target.value }))
                  }
                  placeholder="e.g. Lerato Khumalo"
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`enq-phone-${vehicle.id}`}
                  className="block font-semibold text-slate-700 dark:text-slate-200"
                >
                  Phone / WhatsApp *
                </label>
                <input
                  id={`enq-phone-${vehicle.id}`}
                  data-testid="enq-phone-input"
                  type="tel"
                  value={enquiryDraft.phone}
                  onChange={(e) =>
                    setEnquiryDraft((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="e.g. 083 555 0144"
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`enq-email-${vehicle.id}`}
                  className="block font-semibold text-slate-700 dark:text-slate-200"
                >
                  Email Address *
                </label>
                <input
                  id={`enq-email-${vehicle.id}`}
                  data-testid="enq-email-input"
                  type="email"
                  value={enquiryDraft.email}
                  onChange={(e) =>
                    setEnquiryDraft((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="buyer@example.co.za"
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enquiryDraft.hasTradeIn}
                  onChange={(e) =>
                    setEnquiryDraft((prev) => ({ ...prev, hasTradeIn: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-[#C93B2B] focus:ring-[#C93B2B]"
                />
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  I have a current vehicle to trade in
                </span>
              </label>

              {enquiryDraft.hasTradeIn && (
                <input
                  type="text"
                  value={enquiryDraft.tradeInSummary}
                  onChange={(e) =>
                    setEnquiryDraft((prev) => ({
                      ...prev,
                      tradeInSummary: e.target.value,
                    }))
                  }
                  placeholder="e.g. 2021 VW Polo GTI · 54,000 km · Full VW service history"
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white"
                />
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`enq-msg-${vehicle.id}`}
                className="block font-semibold text-slate-700 dark:text-slate-200"
              >
                Message to Sales Desk *
              </label>
              <textarea
                id={`enq-msg-${vehicle.id}`}
                rows={2}
                value={enquiryDraft.message}
                onChange={(e) =>
                  setEnquiryDraft((prev) => ({ ...prev, message: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E121A] text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="submit"
                data-testid="direct-enquiry-submit-btn"
                className="inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2 rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white font-semibold hover:opacity-95 cursor-pointer"
              >
                {enquiryDraft.enableDealerBidding ? (
                  <>
                    <Gavel className="w-4 h-4" aria-hidden="true" />
                    <span>
                      Request Simultaneous Quotes ({selectedDealerCount} Dealerships)
                    </span>
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>Send Dealer Enquiry</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setMode('bids')}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Gavel className="w-3.5 h-3.5 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                <span>
                  {activeAuction
                    ? `Open Full Bidding Board (${activeAuction.bids.length} Quotes) →`
                    : 'Configure Reverse-Bid Tender →'}
                </span>
              </button>
            </div>
          </form>

          {/* Best Offered Price & Simultaneous Multi-Dealer Quotes Displayed Directly Inside Enquiry Flow */}
          {activeAuction && bestOfferSummary && (
            <div
              data-testid="enquiry-inline-bidding-results"
              className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3 text-xs"
            >
              <div
                data-testid="best-offered-price-banner"
                className="rounded-md border border-[#C93B2B]/50 dark:border-[#EF5340]/50 bg-[#C93B2B]/5 dark:bg-[#EF5340]/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#C93B2B] dark:text-[#EF5340]">
                    Best Offered Price · {bestOfferSummary.quoteCount} Simultaneous Dealership Quotes · Round {activeAuction.roundNumber}
                  </div>
                  <div className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    {bestOfferSummary.bestBid.dealerName}{' '}
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      ({bestOfferSummary.bestBid.city}, {bestOfferSummary.bestBid.province})
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300">
                    Includes {bestOfferSummary.bestBid.includedExtras.join(' · ')} ·{' '}
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {bestOfferSummary.bestBid.stockEta}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
                  <div className="text-left sm:text-right">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Best Out-the-Door Price
                    </div>
                    <div
                      data-testid="best-offered-price-amount"
                      className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums"
                    >
                      {formatZar(bestOfferSummary.bestBid.effectiveTotalZar)}
                    </div>
                    <div className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 tabular-nums">
                      Save {formatZar(bestOfferSummary.savingsVsListZar)} ({bestOfferSummary.savingsPct}% off list)
                      {bestOfferSummary.priceSpreadZar > 0
                        ? ` · ${formatZar(bestOfferSummary.priceSpreadZar)} spread`
                        : ''}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      data-testid="inline-accept-best-price-btn"
                      disabled={Boolean(activeAuction.acceptedBidId)}
                      onClick={() => handleAcceptBid(bestOfferSummary.bestBid.id)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white font-semibold hover:opacity-95 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                    >
                      {activeAuction.acceptedBidId === bestOfferSummary.bestBid.id
                        ? 'Best Price Locked In'
                        : 'Accept Best Price'}
                    </button>
                    <button
                      type="button"
                      data-testid="inline-counter-bid-btn"
                      disabled={Boolean(activeAuction.acceptedBidId)}
                      onClick={handleCounterBidRound}
                      className="min-h-[34px] px-3 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                    >
                      Request Lower Counter-Bid
                    </button>
                  </div>
                </div>
              </div>

              {acceptedBid && (
                <div
                  role="status"
                  data-testid="inline-accepted-bid-banner"
                  className="rounded-md border border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/30 p-3 flex items-center gap-2 text-emerald-950 dark:text-emerald-200"
                >
                  <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>
                    <strong>Deal Locked In:</strong> {acceptedBid.dealerName} at{' '}
                    <span className="font-mono font-bold tabular-nums">
                      {formatZar(acceptedBid.effectiveTotalZar)}
                    </span>{' '}
                    (Ref {activeAuction.tenderRef}).
                  </span>
                </div>
              )}

              {/* Compact Side-by-Side Table of All Simultaneous Dealership Quotes */}
              <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left border-collapse text-xs min-w-[540px]">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-[#0E121A] border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 px-3 font-semibold">Rank &amp; Dealership</th>
                      <th className="py-2 px-3 font-semibold">Location &amp; Stock</th>
                      <th className="py-2 px-3 font-semibold text-right">Offered Price</th>
                      <th className="py-2 px-3 font-semibold text-right">Savings vs List</th>
                      <th className="py-2 px-3 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {activeAuction.bids.map((bid, idx) => {
                      const isBest = idx === 0;
                      const isAccepted = activeAuction.acceptedBidId === bid.id;
                      return (
                        <tr
                          key={bid.id}
                          data-testid={`inline-quote-row-${idx}`}
                          className={
                            isBest
                              ? 'bg-[#C93B2B]/5 dark:bg-[#EF5340]/10'
                              : 'bg-white dark:bg-[#131822]'
                          }
                        >
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-slate-900 dark:text-white">
                              #{idx + 1} {bid.dealerName}
                              {isBest ? ' · Best Price' : ''}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {bid.includedExtras.join(' · ')}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                            <div>
                              {bid.city}, {bid.province}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {bid.stockEta}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                            {formatZar(bid.effectiveTotalZar)}
                            <div className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
                              incl. {formatZar(bid.onTheRoadFeesZar)} OTR
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                            -{formatZar(bid.savingsVsListZar)}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              type="button"
                              disabled={Boolean(activeAuction.acceptedBidId) && !isAccepted}
                              onClick={() => handleAcceptBid(bid.id)}
                              className={`min-h-[32px] px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                                isAccepted
                                  ? 'bg-emerald-600 text-white'
                                  : isBest
                                  ? 'bg-[#C93B2B] dark:bg-[#EF5340] text-white'
                                  : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#C93B2B]'
                              } disabled:opacity-40`}
                            >
                              {isAccepted ? 'Accepted' : 'Select'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {vehicleEnquiries.length > 0 && (
            <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2 text-xs">
              <div className="font-semibold text-slate-700 dark:text-slate-200">
                Sent Enquiries for {vehicle.model} ({vehicleEnquiries.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {vehicleEnquiries.slice(0, 4).map((enq) => (
                  <div
                    key={enq.enquiryRef}
                    className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] p-3 space-y-0.5"
                  >
                    <div className="font-bold text-slate-900 dark:text-white">
                      {enq.dealershipName}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {enq.enquiryRef} · {enq.trimName} · {enq.paymentType}
                    </div>
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                      {enq.status}
                      {enq.bestOfferedPriceZar
                        ? ` · Best Offered: ${formatZar(enq.bestOfferedPriceZar)}`
                        : ''}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: Multi-Dealer Reverse Auction ("Let Dealers Bid for Lowest Deal") */}
      {mode === 'bids' && (
        <div data-testid="dealer-reverse-bid-workspace" className="space-y-4 text-xs">
          {!activeAuction ? (
            <form
              onSubmit={handleLaunchReverseAuction}
              className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E121A] p-4 space-y-4"
            >
              <div className="space-y-1">
                <h4 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Gavel className="w-4 h-4 text-[#C93B2B] dark:text-[#EF5340]" aria-hidden="true" />
                  <span>Open Your Exact Spec to Competing South African Dealers</span>
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Publish your desired trim, region, and payment method so multiple franchise dealerships compete head-to-head to offer the lowest out-the-door ZAR price - including transparent on-the-road fees and bonus extras.
                </p>
              </div>

              {auctionFormError && (
                <div
                  role="alert"
                  className="rounded-md border border-[#C93B2B]/50 bg-[#C93B2B]/10 p-2.5 text-[#A0291C] dark:text-red-300"
                >
                  {auctionFormError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor={`bid-trim-${vehicle.id}`}
                    className="block font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Spec / Trim Level
                  </label>
                  <select
                    id={`bid-trim-${vehicle.id}`}
                    data-testid="bid-spec-trim-select"
                    value={bidTrimId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setBidTrimId(nextId);
                      const matched = vehicle.trims.find((t) => t.id === nextId);
                      if (matched) {
                        setBidTargetBudget(
                          Math.round((matched.priceZar * 0.94) / 1000) * 1000
                        );
                      }
                    }}
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                  >
                    {vehicle.trims.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} (List {formatZar(t.priceZar)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`bid-region-${vehicle.id}`}
                    className="block font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Preferred SA Dealer Region
                  </label>
                  <select
                    id={`bid-region-${vehicle.id}`}
                    data-testid="bid-region-select"
                    value={bidRegion}
                    onChange={(e) => setBidRegion(e.target.value as SaDealRegion)}
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                  >
                    <option value="Gauteng">Gauteng</option>
                    <option value="Western Cape">Western Cape</option>
                    <option value="KwaZulu-Natal">KwaZulu-Natal</option>
                    <option value="Eastern Cape">Eastern Cape</option>
                    <option value="National (All SA)">National (All SA Dealers)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`bid-payment-${vehicle.id}`}
                    className="block font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Payment Type
                  </label>
                  <select
                    id={`bid-payment-${vehicle.id}`}
                    value={bidPayment}
                    onChange={(e) => setBidPayment(e.target.value as PaymentPreference)}
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                  >
                    <option value="Cash">Cash Buyer</option>
                    <option value="Instalment Finance">Instalment Finance</option>
                    <option value="Balloon / Residual">Balloon / Residual</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`bid-target-${vehicle.id}`}
                    className="block font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Target Out-the-Door Budget (ZAR)
                  </label>
                  <input
                    id={`bid-target-${vehicle.id}`}
                    data-testid="bid-target-budget-input"
                    type="number"
                    step={5000}
                    value={bidTargetBudget}
                    onChange={(e) => setBidTargetBudget(Number(e.target.value) || 0)}
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white font-mono tabular-nums"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`bid-buyer-name-${vehicle.id}`}
                    className="block font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Your Name (Anonymous Until Accepted)
                  </label>
                  <input
                    id={`bid-buyer-name-${vehicle.id}`}
                    type="text"
                    value={bidBuyerName}
                    onChange={(e) => setBidBuyerName(e.target.value)}
                    placeholder="e.g. Kabelo M."
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`bid-buyer-contact-${vehicle.id}`}
                    className="block font-semibold text-slate-700 dark:text-slate-200"
                  >
                    WhatsApp / Email for Winning Quote
                  </label>
                  <input
                    id={`bid-buyer-contact-${vehicle.id}`}
                    type="text"
                    value={bidBuyerContact}
                    onChange={(e) => setBidBuyerContact(e.target.value)}
                    placeholder="e.g. 082 555 9012"
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-3 space-y-1">
                  <label
                    htmlFor={`bid-notes-${vehicle.id}`}
                    className="block font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Colour, Options &amp; Delivery Notes
                  </label>
                  <input
                    id={`bid-notes-${vehicle.id}`}
                    type="text"
                    value={bidSpecNotes}
                    onChange={(e) => setBidSpecNotes(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  data-testid="launch-dealer-auction-btn"
                  className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white font-semibold hover:opacity-95 cursor-pointer"
                >
                  <Gavel className="w-4 h-4" aria-hidden="true" />
                  <span>Open Spec to Dealer Bids</span>
                </button>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Your contact info stays hidden until you accept a winning dealer offer</span>
                </span>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {/* Active Tender Summary Header */}
              <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E121A] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-bold text-slate-900 dark:text-white">
                      Tender {activeAuction.tenderRef}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Round {activeAuction.roundNumber}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeAuction.region}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeAuction.paymentType}</span>
                  </div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white">
                    {activeAuction.trimName} - SA List Price{' '}
                    <span className="font-mono tabular-nums">
                      {formatZar(activeAuction.listPriceZar)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="request-counter-bid-btn"
                    disabled={Boolean(activeAuction.acceptedBidId)}
                    onClick={handleCounterBidRound}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold hover:opacity-90 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Request Counter-Bid Round</span>
                  </button>

                  <button
                    type="button"
                    data-testid="toggle-dealer-desk-bid-form"
                    disabled={Boolean(activeAuction.acceptedBidId)}
                    onClick={() => setShowDealerDeskForm((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-800 dark:text-slate-100 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Dealer Desk: Submit Bid</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetAuction}
                    className="text-xs font-medium text-slate-500 hover:text-[#C93B2B] cursor-pointer px-2"
                  >
                    New Tender
                  </button>
                </div>
              </div>

              {/* Accepted Deal Banner */}
              {acceptedBid && (
                <div
                  role="status"
                  data-testid="accepted-dealer-bid-banner"
                  className="rounded-md border border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-3 text-emerald-950 dark:text-emerald-200"
                >
                  <div className="flex items-start gap-2.5">
                    <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="font-bold text-sm">
                        Lowest Deal Locked In: {acceptedBid.dealerName} ({acceptedBid.city})
                      </div>
                      <div className="text-xs mt-0.5 font-mono tabular-nums">
                        Out-the-Door Total: {formatZar(acceptedBid.effectiveTotalZar)} (Saves{' '}
                        {formatZar(acceptedBid.savingsVsListZar)} off vehicle list) · Ref{' '}
                        {activeAuction.tenderRef}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    Dealer Desk Notified
                  </span>
                </div>
              )}

              {/* Dealer Desk Portal Form (Submit Custom Competing Offer) */}
              {showDealerDeskForm && !activeAuction.acceptedBidId && (
                <form
                  onSubmit={handleSubmitCustomDealerBid}
                  data-testid="custom-dealer-bid-form"
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E121A] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-slate-900 dark:text-white">
                      Dealer Desk Portal - Enter Competing Offer on {activeAuction.tenderRef}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowDealerDeskForm(false)}
                      className="text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      Close
                    </button>
                  </div>

                  {customBidErrors.length > 0 && (
                    <div role="alert" className="text-[11px] text-[#C93B2B] dark:text-red-400 space-y-0.5">
                      {customBidErrors.map((err) => (
                        <div key={err}>• {err}</div>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      data-testid="custom-bid-dealer-name"
                      aria-label="Dealership name"
                      placeholder="Dealership Name (e.g. Hatfield VW Rivonia)"
                      value={customBidDraft.dealerName}
                      onChange={(e) =>
                        setCustomBidDraft((p) => ({ ...p, dealerName: e.target.value }))
                      }
                      className="min-h-[38px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      data-testid="custom-bid-city"
                      aria-label="Dealership city"
                      placeholder="City (e.g. Sandton)"
                      value={customBidDraft.city}
                      onChange={(e) =>
                        setCustomBidDraft((p) => ({ ...p, city: e.target.value }))
                      }
                      className="min-h-[38px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                    />
                    <select
                      aria-label="Dealership province"
                      value={customBidDraft.province}
                      onChange={(e) =>
                        setCustomBidDraft((p) => ({
                          ...p,
                          province: e.target.value as CustomDealerBidInput['province'],
                        }))
                      }
                      className="min-h-[38px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                    >
                      <option value="Gauteng">Gauteng</option>
                      <option value="Western Cape">Western Cape</option>
                      <option value="KwaZulu-Natal">KwaZulu-Natal</option>
                      <option value="Eastern Cape">Eastern Cape</option>
                    </select>
                    <input
                      type="number"
                      data-testid="custom-bid-price"
                      aria-label="Vehicle offer price in ZAR"
                      placeholder="Vehicle Price (ZAR)"
                      value={customBidDraft.vehiclePriceZar}
                      onChange={(e) =>
                        setCustomBidDraft((p) => ({
                          ...p,
                          vehiclePriceZar: Number(e.target.value) || 0,
                        }))
                      }
                      className="min-h-[38px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white font-mono"
                    />
                    <input
                      type="number"
                      data-testid="custom-bid-otr"
                      aria-label="On-the-road fees in ZAR"
                      placeholder="On-the-Road Fees (ZAR)"
                      value={customBidDraft.onTheRoadFeesZar}
                      onChange={(e) =>
                        setCustomBidDraft((p) => ({
                          ...p,
                          onTheRoadFeesZar: Number(e.target.value) || 0,
                        }))
                      }
                      className="min-h-[38px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white font-mono"
                    />
                    <input
                      type="text"
                      aria-label="Included extras comma separated"
                      placeholder="Extras (comma-separated)"
                      value={customBidDraft.includedExtrasText}
                      onChange={(e) =>
                        setCustomBidDraft((p) => ({
                          ...p,
                          includedExtrasText: e.target.value,
                        }))
                      }
                      className="min-h-[38px] px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-900 dark:text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    data-testid="submit-custom-dealer-bid-btn"
                    className="min-h-[38px] px-4 py-1.5 rounded-md bg-[#C93B2B] dark:bg-[#EF5340] text-white font-semibold hover:opacity-95 cursor-pointer"
                  >
                    Post Competing Bid to Leaderboard
                  </button>
                </form>
              )}

              {/* Competing Dealer Bids Leaderboard (Sorted Lowest Out-the-Door First) */}
              <div data-testid="dealer-bids-leaderboard" className="space-y-2.5">
                {activeAuction.bids.map((bid, idx) => {
                  const isLowest = idx === 0;
                  const isAccepted = activeAuction.acceptedBidId === bid.id;
                  return (
                    <div
                      key={bid.id}
                      data-testid={`dealer-bid-row-${idx}`}
                      className={`rounded-md border p-4 transition-colors ${
                        isAccepted
                          ? 'border-emerald-600 dark:border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20'
                          : isLowest
                          ? 'border-[#C93B2B] dark:border-[#EF5340] bg-[#C93B2B]/5 dark:bg-[#EF5340]/10'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E121A]'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span
                              className={`font-bold ${
                                isLowest
                                  ? 'text-[#C93B2B] dark:text-[#EF5340]'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {isLowest ? '#1 Lowest Out-the-Door Deal' : `#${idx + 1} Competing Offer`}
                            </span>
                            <span aria-hidden="true" className="text-slate-400">·</span>
                            <span className="text-slate-500 dark:text-slate-400">
                              {bid.city}, {bid.province}
                            </span>
                            <span aria-hidden="true" className="text-slate-400">·</span>
                            <span className="inline-flex items-center gap-0.5 font-mono text-slate-700 dark:text-slate-300">
                              <Star className="w-3 h-3 text-amber-500 fill-amber-500" aria-hidden="true" />
                              {bid.dealerRating.toFixed(1)}
                            </span>
                            <span aria-hidden="true" className="text-slate-400">·</span>
                            <span className="font-mono text-slate-500 dark:text-slate-400">
                              Round {bid.bidRound}
                            </span>
                          </div>

                          <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                            {bid.dealerName}
                          </div>

                          <div className="text-[11px] text-slate-600 dark:text-slate-300">
                            Includes: {bid.includedExtras.join(' · ')} ·{' '}
                            <span className="font-medium text-slate-800 dark:text-slate-200">
                              {bid.stockEta}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between md:justify-end gap-4 shrink-0 border-t md:border-t-0 border-slate-200 dark:border-slate-800 pt-2.5 md:pt-0">
                          <div className="text-left md:text-right">
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              Out-the-Door Total
                            </div>
                            <div
                              data-testid={`dealer-bid-total-${idx}`}
                              className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums"
                            >
                              {formatZar(bid.effectiveTotalZar)}
                            </div>
                            <div className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 tabular-nums">
                              Save {formatZar(bid.savingsVsListZar)} · OTR {formatZar(bid.onTheRoadFeesZar)}
                            </div>
                          </div>

                          <button
                            type="button"
                            data-testid={`accept-dealer-bid-${idx}`}
                            disabled={Boolean(activeAuction.acceptedBidId) && !isAccepted}
                            onClick={() => handleAcceptBid(bid.id)}
                            className={`min-h-[40px] px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              isAccepted
                                ? 'bg-emerald-600 text-white'
                                : isLowest
                                ? 'bg-[#C93B2B] dark:bg-[#EF5340] text-white hover:opacity-95'
                                : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131822] text-slate-800 dark:text-slate-100 hover:border-[#C93B2B]'
                            } disabled:opacity-40`}
                          >
                            {isAccepted ? 'Deal Accepted' : isLowest ? 'Accept Lowest Deal' : 'Accept Offer'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
