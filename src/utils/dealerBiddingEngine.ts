import { VehicleListing, VehicleTrim, ViewPersona } from '../types/vehicle';
import { getEffectivePrice } from './calculations';

export type PaymentPreference = 'Cash' | 'Instalment Finance' | 'Balloon / Residual';

export type SaDealRegion =
  | 'Gauteng'
  | 'Western Cape'
  | 'KwaZulu-Natal'
  | 'Eastern Cape'
  | 'National (All SA)';

export interface TestDriveInquiryDraft {
  dealershipName: string;
  dealershipAddress: string;
  trimId: string;
  preferredDateIso: string;
  preferredSlot: 'Morning (09:00-11:30)' | 'Midday (12:00-14:30)' | 'Afternoon (15:00-17:00)';
  fullName: string;
  phone: string;
  email: string;
  hasValidLicence: boolean;
  notes: string;
}

export interface TestDriveBookingRecord extends TestDriveInquiryDraft {
  bookingRef: string;
  vehicleId: string;
  vehicleLabel: string;
  trimName: string;
  submittedAtIso: string;
  status: 'Confirmed Request';
}

export interface DirectDealerEnquiryDraft {
  dealershipName: string;
  trimId: string;
  paymentType: PaymentPreference;
  hasTradeIn: boolean;
  tradeInSummary: string;
  fullName: string;
  phone: string;
  email: string;
  message: string;
  enableDealerBidding?: boolean;
  selectedDealerKeys?: string[];
}

export interface DirectDealerEnquiryRecord extends DirectDealerEnquiryDraft {
  enquiryRef: string;
  vehicleId: string;
  vehicleLabel: string;
  trimName: string;
  listPriceZar: number;
  submittedAtIso: string;
  status: 'Sent to Dealer Desk' | 'Broadcast to Multiple Dealerships';
  quotedDealershipCount?: number;
  bestOfferedPriceZar?: number;
  bestDealerName?: string;
}

export interface ParticipatingDealershipOption {
  key: string;
  dealerName: string;
  city: string;
  province: Exclude<SaDealRegion, 'National (All SA)'>;
  rating: number;
  eta: string;
  isNearestDetected?: boolean;
}

export interface BestOfferedPriceSummary {
  bestBid: DealerBidOffer;
  savingsVsListZar: number;
  savingsPct: number;
  quoteCount: number;
  priceSpreadZar: number;
}

export interface DealerBidSummaryStats {
  bidCount: number;
  lowestPriceZar: number;
  averagePriceZar: number;
  highestPriceZar: number;
  spreadZar: number;
  savingsBelowAverageZar: number;
  savingsBelowListZar: number;
  lowestDealerName: string;
  lowestDealerCity: string;
  highestDealerName: string;
  highestDealerCity: string;
  averagePositionPct: number;
}

export interface DealerBidOffer {
  id: string;
  dealerName: string;
  city: string;
  province: Exclude<SaDealRegion, 'National (All SA)'>;
  dealerRating: number;
  vehiclePriceZar: number;
  onTheRoadFeesZar: number;
  effectiveTotalZar: number;
  savingsVsListZar: number;
  includedExtras: string[];
  stockEta: string;
  bidRound: number;
  submittedBy: 'Participating SA Dealer Network' | 'Live Dealer Desk Entry';
  submittedAtIso: string;
  validHours: number;
}

export interface DealerAuctionSpecRequest {
  tenderRef: string;
  vehicleId: string;
  trimId: string;
  trimName: string;
  listPriceZar: number;
  region: SaDealRegion;
  paymentType: PaymentPreference;
  targetBudgetZar: number;
  paintOrSpecNotes: string;
  buyerName: string;
  buyerContact: string;
  createdAtIso: string;
  roundNumber: number;
  bids: DealerBidOffer[];
  acceptedBidId: string | null;
}

export interface CustomDealerBidInput {
  dealerName: string;
  city: string;
  province: Exclude<SaDealRegion, 'National (All SA)'>;
  vehiclePriceZar: number;
  onTheRoadFeesZar: number;
  includedExtrasText: string;
  stockEta: string;
}

export function buildVehicleShareQrUrl(options: {
  origin: string;
  vehicleId: string;
  persona: ViewPersona;
  trimId?: string;
  tab?: string;
  includeContext: boolean;
}): string {
  const base = options.origin.replace(/\/$/, '');
  const params = new URLSearchParams();
  params.set('vehicle', options.vehicleId);
  if (options.includeContext) {
    params.set('persona', options.persona);
    if (options.trimId) {
      params.set('trim', options.trimId);
    }
    if (options.tab && options.tab !== 'overview') {
      params.set('tab', options.tab);
    }
  }
  return `${base}/?${params.toString()}`;
}

export function validateTestDriveInquiry(
  draft: TestDriveInquiryDraft
): string[] {
  const errors: string[] = [];
  if (!draft.dealershipName.trim()) {
    errors.push('Select or enter a dealership before requesting a test drive.');
  }
  if (draft.fullName.trim().length < 2) {
    errors.push('Enter your full name (at least 2 characters).');
  }
  const phoneDigits = draft.phone.replace(/\D/g, '');
  if (phoneDigits.length < 9) {
    errors.push('Enter a valid South African phone or WhatsApp number (at least 9 digits).');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
    errors.push('Enter a valid email address for your booking confirmation.');
  }
  if (!draft.preferredDateIso.trim()) {
    errors.push('Select your preferred test drive date.');
  }
  if (!draft.hasValidLicence) {
    errors.push('Confirm you hold a valid South African / international driving licence.');
  }
  return errors;
}

export function validateDirectDealerEnquiry(
  draft: DirectDealerEnquiryDraft
): string[] {
  const errors: string[] = [];
  if (draft.enableDealerBidding) {
    const selectedCount = draft.selectedDealerKeys?.length ?? 0;
    if (selectedCount < 2) {
      errors.push('Select at least 2 dealerships to request simultaneous competing quotes.');
    }
  } else if (!draft.dealershipName.trim()) {
    errors.push('Specify a dealership or SA franchise desk to enquire with.');
  }
  if (draft.fullName.trim().length < 2) {
    errors.push('Enter your full name.');
  }
  const phoneDigits = draft.phone.replace(/\D/g, '');
  if (phoneDigits.length < 9) {
    errors.push('Enter a valid contact phone or WhatsApp number.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
    errors.push('Enter a valid email address.');
  }
  if (draft.message.trim().length < 8) {
    errors.push('Add a short enquiry note (at least 8 characters).');
  }
  return errors;
}

function deterministicSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

const REGIONAL_DEALER_DESKS: Array<{
  key: string;
  suffix: string;
  city: string;
  province: Exclude<SaDealRegion, 'National (All SA)'>;
  rating: number;
  baseDiscountPct: number;
  otrFeeZar: number;
  extras: string[];
  eta: string;
}> = [
  {
    key: 'sandton-bryanston',
    suffix: 'Sandton & Bryanston Group',
    city: 'Sandton',
    province: 'Gauteng',
    rating: 4.7,
    baseDiscountPct: 0.036,
    otrFeeZar: 6950,
    extras: ['Smash & Grab 150µm Tint', '1st Licence & Registration'],
    eta: 'In Stock · 3-5 working days',
  },
  {
    key: 'centurion-hatfield',
    suffix: 'Centurion / Hatfield Fleet Desk',
    city: 'Pretoria',
    province: 'Gauteng',
    rating: 4.8,
    baseDiscountPct: 0.044,
    otrFeeZar: 5500,
    extras: ['Full Tank / Charge on Delivery', 'Alloy Wheel & Tyre Care (1 yr)'],
    eta: 'In Stock · 4 working days',
  },
  {
    key: 'century-city-claremont',
    suffix: 'Century City & Claremont',
    city: 'Cape Town',
    province: 'Western Cape',
    rating: 4.6,
    baseDiscountPct: 0.039,
    otrFeeZar: 6200,
    extras: ['Ceramic Paint Sealant', 'Smash & Grab Tint'],
    eta: 'Pipeline Allocation · 7-10 days',
  },
  {
    key: 'umhlanga-ridge',
    suffix: 'Umhlanga Ridge Flagship',
    city: 'Durban',
    province: 'KwaZulu-Natal',
    rating: 4.5,
    baseDiscountPct: 0.041,
    otrFeeZar: 5900,
    extras: ['Free Coastal Delivery', 'Rubber Boot & Floor Mat Set'],
    eta: 'In Stock · 5 working days',
  },
  {
    key: 'walmer-gqeberha',
    suffix: 'Walmer & Port Elizabeth Desk',
    city: 'Gqeberha',
    province: 'Eastern Cape',
    rating: 4.6,
    baseDiscountPct: 0.048,
    otrFeeZar: 4950,
    extras: ['Discounted Nationwide Carrier Delivery', 'Smash & Grab Tint'],
    eta: 'In Stock · 6-8 working days',
  },
];

export function getParticipatingDealershipsForVehicle(
  vehicle: VehicleListing,
  suggestedDealershipName?: string
): ParticipatingDealershipOption[] {
  const base: ParticipatingDealershipOption[] = REGIONAL_DEALER_DESKS.map((desk) => ({
    key: desk.key,
    dealerName: `${vehicle.brand} ${desk.suffix}`,
    city: desk.city,
    province: desk.province,
    rating: desk.rating,
    eta: desk.eta,
  }));

  const trimmedNearest = suggestedDealershipName?.trim();
  if (
    trimmedNearest &&
    !base.some((d) => d.dealerName.toLowerCase() === trimmedNearest.toLowerCase())
  ) {
    return [
      {
        key: 'nearest-detected',
        dealerName: trimmedNearest,
        city: 'Local Nearest Branch',
        province: 'Gauteng',
        rating: 4.7,
        eta: 'Priority Local Stock Check',
        isNearestDetected: true,
      },
      ...base,
    ];
  }

  return base;
}

export function sortDealerBidsLowestFirst(bids: DealerBidOffer[]): DealerBidOffer[] {
  return [...bids].sort((a, b) => {
    if (a.effectiveTotalZar !== b.effectiveTotalZar) {
      return a.effectiveTotalZar - b.effectiveTotalZar;
    }
    return b.dealerRating - a.dealerRating;
  });
}

export function getBestOfferedBid(
  auction: DealerAuctionSpecRequest | null | undefined
): BestOfferedPriceSummary | null {
  if (!auction || auction.bids.length === 0) return null;
  const sorted = sortDealerBidsLowestFirst(auction.bids);
  const bestBid = sorted[0];
  const highestBid = sorted[sorted.length - 1];
  const savingsVsListZar = Math.max(0, auction.listPriceZar - bestBid.vehiclePriceZar);
  const savingsPct =
    auction.listPriceZar > 0
      ? Math.round((savingsVsListZar / auction.listPriceZar) * 1000) / 10
      : 0;
  const priceSpreadZar = Math.max(
    0,
    highestBid.effectiveTotalZar - bestBid.effectiveTotalZar
  );

  return {
    bestBid,
    savingsVsListZar,
    savingsPct,
    quoteCount: sorted.length,
    priceSpreadZar,
  };
}

export function computeDealerBidSummaryStats(
  bids: DealerBidOffer[],
  listPriceZar: number
): DealerBidSummaryStats | null {
  if (!bids || bids.length === 0) return null;
  const sorted = sortDealerBidsLowestFirst(bids);
  const lowestBid = sorted[0];
  const highestBid = sorted[sorted.length - 1];
  const sum = sorted.reduce((acc, item) => acc + item.effectiveTotalZar, 0);
  const averagePriceZar = Math.round(sum / sorted.length);
  const spreadZar = Math.max(
    0,
    highestBid.effectiveTotalZar - lowestBid.effectiveTotalZar
  );
  const savingsBelowAverageZar = Math.max(
    0,
    averagePriceZar - lowestBid.effectiveTotalZar
  );
  const savingsBelowListZar = Math.max(
    0,
    listPriceZar - lowestBid.effectiveTotalZar
  );
  const averagePositionPct =
    spreadZar > 0
      ? Math.max(
          8,
          Math.min(
            92,
            Math.round(
              ((averagePriceZar - lowestBid.effectiveTotalZar) / spreadZar) * 100
            )
          )
        )
      : 50;

  return {
    bidCount: sorted.length,
    lowestPriceZar: lowestBid.effectiveTotalZar,
    averagePriceZar,
    highestPriceZar: highestBid.effectiveTotalZar,
    spreadZar,
    savingsBelowAverageZar,
    savingsBelowListZar,
    lowestDealerName: lowestBid.dealerName,
    lowestDealerCity: lowestBid.city,
    highestDealerName: highestBid.dealerName,
    highestDealerCity: highestBid.city,
    averagePositionPct,
  };
}

export function createDealerReverseAuction(options: {
  vehicle: VehicleListing;
  trim: VehicleTrim;
  region: SaDealRegion;
  paymentType: PaymentPreference;
  targetBudgetZar: number;
  paintOrSpecNotes: string;
  buyerName: string;
  buyerContact: string;
  selectedDealerKeys?: string[];
  suggestedDealershipName?: string;
}): DealerAuctionSpecRequest {
  const listPriceZar = options.trim.priceZar || getEffectivePrice(options.vehicle);
  const seed = deterministicSeed(
    `${options.vehicle.id}|${options.trim.id}|${options.region}|${(options.selectedDealerKeys ?? []).join(',')}`
  );
  const cashBonusPct = options.paymentType === 'Cash' ? 0.006 : 0;

  type DeskSource = {
    key: string;
    dealerName: string;
    city: string;
    province: Exclude<SaDealRegion, 'National (All SA)'>;
    rating: number;
    baseDiscountPct: number;
    otrFeeZar: number;
    extras: string[];
    eta: string;
  };

  const allDesks: DeskSource[] = REGIONAL_DEALER_DESKS.map((d) => ({
    key: d.key,
    dealerName: `${options.vehicle.brand} ${d.suffix}`,
    city: d.city,
    province: d.province,
    rating: d.rating,
    baseDiscountPct: d.baseDiscountPct,
    otrFeeZar: d.otrFeeZar,
    extras: d.extras,
    eta: d.eta,
  }));

  if (options.suggestedDealershipName?.trim()) {
    allDesks.unshift({
      key: 'nearest-detected',
      dealerName: options.suggestedDealershipName.trim(),
      city: 'Nearest Branch',
      province: 'Gauteng',
      rating: 4.7,
      baseDiscountPct: 0.042,
      otrFeeZar: 5750,
      extras: ['Priority Local Handover', 'Smash & Grab 150µm Tint'],
      eta: 'In Stock · 3 working days',
    });
  }

  let selectedDesks: DeskSource[];
  if (options.selectedDealerKeys && options.selectedDealerKeys.length > 0) {
    const keySet = new Set(options.selectedDealerKeys);
    selectedDesks = allDesks.filter((d) => keySet.has(d.key));
    if (selectedDesks.length === 0) {
      selectedDesks = allDesks.slice(0, 4);
    }
  } else {
    selectedDesks =
      options.region === 'National (All SA)'
        ? allDesks.slice(0, 5)
        : [
            ...allDesks.filter((d) => d.province === options.region),
            ...allDesks.filter((d) => d.province !== options.region).slice(0, 2),
          ].slice(0, 4);
  }

  const nowIso = new Date().toISOString();
  const bids: DealerBidOffer[] = selectedDesks.map((desk, idx) => {
    const jitterPct = (((seed >> (idx * 3)) % 14) - 5) / 1000; // -0.5% to +0.8%
    const totalDiscountPct = Math.max(
      0.018,
      Math.min(0.085, desk.baseDiscountPct + cashBonusPct + jitterPct)
    );
    const rawOffer = Math.round((listPriceZar * (1 - totalDiscountPct)) / 500) * 500;
    const vehiclePriceZar = Math.max(Math.round(listPriceZar * 0.88), rawOffer);
    const effectiveTotalZar = vehiclePriceZar + desk.otrFeeZar;
    const savingsVsListZar = Math.max(0, listPriceZar - vehiclePriceZar);

    return {
      id: `bid-${options.vehicle.id}-${desk.key}-r1`,
      dealerName: desk.dealerName,
      city: desk.city,
      province: desk.province,
      dealerRating: desk.rating,
      vehiclePriceZar,
      onTheRoadFeesZar: desk.otrFeeZar,
      effectiveTotalZar,
      savingsVsListZar,
      includedExtras: desk.extras,
      stockEta: desk.eta,
      bidRound: 1,
      submittedBy: 'Participating SA Dealer Network',
      submittedAtIso: nowIso,
      validHours: 72,
    };
  });

  const sortedBids = sortDealerBidsLowestFirst(bids);
  const tenderRef = `BID-${String((seed % 9000) + 1000)}`;

  return {
    tenderRef,
    vehicleId: options.vehicle.id,
    trimId: options.trim.id,
    trimName: options.trim.name,
    listPriceZar,
    region: options.region,
    paymentType: options.paymentType,
    targetBudgetZar: options.targetBudgetZar,
    paintOrSpecNotes: options.paintOrSpecNotes.trim(),
    buyerName: options.buyerName.trim(),
    buyerContact: options.buyerContact.trim(),
    createdAtIso: nowIso,
    roundNumber: 1,
    bids: sortedBids,
    acceptedBidId: null,
  };
}

export function triggerDealerCounterBidRound(
  auction: DealerAuctionSpecRequest
): DealerAuctionSpecRequest {
  if (auction.bids.length === 0) return auction;
  const nextRound = auction.roundNumber + 1;
  const currentLowest = sortDealerBidsLowestFirst(auction.bids)[0];
  const floorPrice = Math.round(auction.listPriceZar * 0.86);

  const updatedBids = auction.bids.map((bid, idx) => {
    // Non-leading dealers aggressively undercut the current lowest offer where margin allows
    const isLeader = bid.id === currentLowest.id;
    const undercutStep = isLeader
      ? Math.round((auction.listPriceZar * 0.004) / 500) * 500
      : Math.round((auction.listPriceZar * (0.009 + (idx % 2) * 0.004)) / 500) * 500;
    const targetVehiclePrice = isLeader
      ? bid.vehiclePriceZar - undercutStep
      : Math.min(bid.vehiclePriceZar, currentLowest.vehiclePriceZar) - undercutStep;
    const nextVehiclePrice = Math.max(floorPrice, Math.round(targetVehiclePrice / 500) * 500);
    const nextOtr = Math.max(2500, bid.onTheRoadFeesZar - (isLeader ? 0 : 750));
    const nextEffective = nextVehiclePrice + nextOtr;

    return {
      ...bid,
      vehiclePriceZar: nextVehiclePrice,
      onTheRoadFeesZar: nextOtr,
      effectiveTotalZar: nextEffective,
      savingsVsListZar: Math.max(0, auction.listPriceZar - nextVehiclePrice),
      bidRound: nextRound,
      submittedAtIso: new Date().toISOString(),
    };
  });

  return {
    ...auction,
    roundNumber: nextRound,
    bids: sortDealerBidsLowestFirst(updatedBids),
  };
}

export function validateCustomDealerBid(
  input: CustomDealerBidInput,
  listPriceZar: number
): string[] {
  const errors: string[] = [];
  if (input.dealerName.trim().length < 3) {
    errors.push('Enter the dealership name (at least 3 characters).');
  }
  if (input.city.trim().length < 2) {
    errors.push('Enter the dealership city.');
  }
  const minRealistic = Math.round(listPriceZar * 0.7);
  const maxRealistic = Math.round(listPriceZar * 1.15);
  if (
    !Number.isFinite(input.vehiclePriceZar) ||
    input.vehiclePriceZar < minRealistic ||
    input.vehiclePriceZar > maxRealistic
  ) {
    errors.push(
      `Enter a realistic vehicle offer between R ${minRealistic.toLocaleString()} and R ${maxRealistic.toLocaleString()}.`
    );
  }
  if (!Number.isFinite(input.onTheRoadFeesZar) || input.onTheRoadFeesZar < 0 || input.onTheRoadFeesZar > 35000) {
    errors.push('On-the-road fees must be between R 0 and R 35,000.');
  }
  return errors;
}

export function appendCustomDealerBid(
  auction: DealerAuctionSpecRequest,
  input: CustomDealerBidInput
): DealerAuctionSpecRequest {
  const vehiclePriceZar = Math.round(input.vehiclePriceZar);
  const onTheRoadFeesZar = Math.round(input.onTheRoadFeesZar);
  const extras = input.includedExtrasText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const customBid: DealerBidOffer = {
    id: `bid-custom-${Date.now()}`,
    dealerName: input.dealerName.trim(),
    city: input.city.trim(),
    province: input.province,
    dealerRating: 4.9,
    vehiclePriceZar,
    onTheRoadFeesZar,
    effectiveTotalZar: vehiclePriceZar + onTheRoadFeesZar,
    savingsVsListZar: Math.max(0, auction.listPriceZar - vehiclePriceZar),
    includedExtras: extras.length > 0 ? extras : ['Dealer Direct Offer'],
    stockEta: input.stockEta.trim() || 'In Stock · Ready to Deliver',
    bidRound: auction.roundNumber,
    submittedBy: 'Live Dealer Desk Entry',
    submittedAtIso: new Date().toISOString(),
    validHours: 48,
  };

  return {
    ...auction,
    bids: sortDealerBidsLowestFirst([...auction.bids, customBid]),
  };
}

export function buildTestDriveBookingIcs(booking: TestDriveBookingRecord): string {
  const cleanDate = booking.preferredDateIso.replace(/-/g, '');
  const startHour = booking.preferredSlot.startsWith('Morning')
    ? '090000'
    : booking.preferredSlot.startsWith('Midday')
    ? '120000'
    : '150000';
  const endHour = booking.preferredSlot.startsWith('Morning')
    ? '103000'
    : booking.preferredSlot.startsWith('Midday')
    ? '133000'
    : '163000';
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AutoSpec SA//Test Drive Booking//EN',
    'BEGIN:VEVENT',
    `UID:${booking.bookingRef}@autospec.co.za`,
    `DTSTART:${cleanDate}T${startHour}`,
    `DTEND:${cleanDate}T${endHour}`,
    `SUMMARY:Test Drive: ${booking.vehicleLabel} (${booking.trimName})`,
    `LOCATION:${booking.dealershipName}${booking.dealershipAddress ? ` - ${booking.dealershipAddress}` : ''}`,
    `DESCRIPTION:Booking Ref ${booking.bookingRef} · Driver: ${booking.fullName} · ${booking.preferredSlot}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
