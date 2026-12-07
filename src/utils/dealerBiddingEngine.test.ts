import test from 'node:test';
import assert from 'node:assert/strict';
import { SA_VEHICLES } from '../data/saVehicles';
import {
  appendCustomDealerBid,
  buildTestDriveBookingIcs,
  buildVehicleShareQrUrl,
  computeDealerBidSummaryStats,
  createDealerReverseAuction,
  getBestOfferedBid,
  getParticipatingDealershipsForVehicle,
  triggerDealerCounterBidRound,
  validateCustomDealerBid,
  validateDirectDealerEnquiry,
  validateTestDriveInquiry,
} from './dealerBiddingEngine';

test('buildVehicleShareQrUrl generates clean or context-aware spec deep links', () => {
  const cleanUrl = buildVehicleShareQrUrl({
    origin: 'https://autospec.co.za/',
    vehicleId: 'volkswagen-golf-sa',
    persona: 'everyday',
    trimId: 'golf-8-r',
    tab: 'telemetry',
    includeContext: false,
  });
  assert.equal(cleanUrl, 'https://autospec.co.za/?vehicle=volkswagen-golf-sa');

  const fullUrl = buildVehicleShareQrUrl({
    origin: 'https://autospec.co.za',
    vehicleId: 'volkswagen-golf-sa',
    persona: 'enthusiast',
    trimId: 'golf-8-r',
    tab: 'technical-specs',
    includeContext: true,
  });
  assert.ok(fullUrl.includes('vehicle=volkswagen-golf-sa'));
  assert.ok(fullUrl.includes('persona=enthusiast'));
  assert.ok(fullUrl.includes('trim=golf-8-r'));
  assert.ok(fullUrl.includes('tab=technical-specs'));
});

test('validateTestDriveInquiry and validateDirectDealerEnquiry enforce required fields', () => {
  const tdErrors = validateTestDriveInquiry({
    dealershipName: '',
    dealershipAddress: '',
    trimId: 't1',
    preferredDateIso: '',
    preferredSlot: 'Morning (09:00-11:30)',
    fullName: 'A',
    phone: '123',
    email: 'invalid',
    hasValidLicence: false,
    notes: '',
  });
  assert.ok(tdErrors.length >= 5, 'Should catch all missing/invalid test drive fields');

  const tdValid = validateTestDriveInquiry({
    dealershipName: 'VW Melrose',
    dealershipAddress: '101 Corlett Dr, Johannesburg',
    trimId: 't1',
    preferredDateIso: '2026-12-18',
    preferredSlot: 'Morning (09:00-11:30)',
    fullName: 'Thabo Mokoena',
    phone: '082 555 1234',
    email: 'thabo@example.co.za',
    hasValidLicence: true,
    notes: 'Interested in Golf 8 R',
  });
  assert.equal(tdValid.length, 0);

  const ics = buildTestDriveBookingIcs({
    bookingRef: 'TD-1042',
    vehicleId: 'volkswagen-golf-sa',
    vehicleLabel: '2025 Volkswagen Golf 8 GTI & R',
    trimName: 'Golf 8 R',
    submittedAtIso: '2026-12-07T10:00:00Z',
    status: 'Confirmed Request',
    dealershipName: 'VW Melrose',
    dealershipAddress: '101 Corlett Dr',
    trimId: 'golf-8-r',
    preferredDateIso: '2026-12-18',
    preferredSlot: 'Morning (09:00-11:30)',
    fullName: 'Thabo Mokoena',
    phone: '082 555 1234',
    email: 'thabo@example.co.za',
    hasValidLicence: true,
    notes: '',
  });
  assert.ok(ics.includes('BEGIN:VEVENT') && ics.includes('TD-1042'));

  const enqErrors = validateDirectDealerEnquiry({
    dealershipName: '',
    trimId: 't1',
    paymentType: 'Cash',
    hasTradeIn: false,
    tradeInSummary: '',
    fullName: '',
    phone: '',
    email: 'bad',
    message: 'hi',
  });
  assert.ok(enqErrors.length >= 4);

  const multiBidTooFewErrors = validateDirectDealerEnquiry({
    dealershipName: '',
    trimId: 't1',
    paymentType: 'Cash',
    hasTradeIn: false,
    tradeInSummary: '',
    fullName: 'Lerato Khumalo',
    phone: '083 555 0144',
    email: 'lerato@example.co.za',
    message: 'Requesting simultaneous quotes for Golf 8 GTI',
    enableDealerBidding: true,
    selectedDealerKeys: ['sandton-bryanston'],
  });
  assert.equal(multiBidTooFewErrors.length, 1);

  const multiBidValid = validateDirectDealerEnquiry({
    dealershipName: '',
    trimId: 't1',
    paymentType: 'Cash',
    hasTradeIn: false,
    tradeInSummary: '',
    fullName: 'Lerato Khumalo',
    phone: '083 555 0144',
    email: 'lerato@example.co.za',
    message: 'Requesting simultaneous quotes for Golf 8 GTI',
    enableDealerBidding: true,
    selectedDealerKeys: ['sandton-bryanston', 'centurion-hatfield', 'century-city-claremont'],
  });
  assert.equal(multiBidValid.length, 0);
});

test('multi-dealer reverse auction sorts lowest deals, supports simultaneous selected dealerships, and computes Best Offered Price', () => {
  const golf = SA_VEHICLES.find((v) => v.id === 'volkswagen-golf-sa')!;
  const trim = golf.trims[0];

  const options = getParticipatingDealershipsForVehicle(golf, 'VW Melrose Arch');
  assert.equal(options.length, 6);
  assert.equal(options[0].key, 'nearest-detected');

  const selectedKeys = [
    'nearest-detected',
    'sandton-bryanston',
    'centurion-hatfield',
  ];
  const simultaneousAuction = createDealerReverseAuction({
    vehicle: golf,
    trim,
    region: 'National (All SA)',
    paymentType: 'Cash',
    targetBudgetZar: trim.priceZar - 35000,
    paintOrSpecNotes: 'Lapiz Blue, Sunroof',
    buyerName: 'Kabelo N.',
    buyerContact: '083 444 9001',
    selectedDealerKeys: selectedKeys,
    suggestedDealershipName: 'VW Melrose Arch',
  });
  assert.equal(simultaneousAuction.bids.length, 3);
  assert.ok(simultaneousAuction.bids.some((b) => b.dealerName === 'VW Melrose Arch'));

  const bestSummary = getBestOfferedBid(simultaneousAuction);
  assert.ok(bestSummary !== null);
  assert.equal(bestSummary.bestBid.id, simultaneousAuction.bids[0].id);
  assert.equal(bestSummary.quoteCount, 3);
  assert.ok(bestSummary.savingsVsListZar > 0);
  assert.ok(bestSummary.savingsPct > 0);

  const auction = createDealerReverseAuction({
    vehicle: golf,
    trim,
    region: 'Gauteng',
    paymentType: 'Cash',
    targetBudgetZar: trim.priceZar - 35000,
    paintOrSpecNotes: 'Lapiz Blue, Sunroof',
    buyerName: 'Kabelo N.',
    buyerContact: '083 444 9001',
  });

  assert.equal(auction.bids.length, 4);
  assert.ok(auction.bids[0].effectiveTotalZar <= auction.bids[1].effectiveTotalZar);
  assert.ok(auction.bids[0].vehiclePriceZar < auction.listPriceZar);

  const round2 = triggerDealerCounterBidRound(auction);
  assert.equal(round2.roundNumber, 2);
  assert.ok(
    round2.bids[0].effectiveTotalZar < auction.bids[0].effectiveTotalZar,
    'Counter-bid round must produce a lower winning effective total'
  );

  const lowOffer = round2.bids[0].vehiclePriceZar - 12000;
  const customInput = {
    dealerName: 'Hatfield VW Rivonia Direct',
    city: 'Sandton',
    province: 'Gauteng' as const,
    vehiclePriceZar: lowOffer,
    onTheRoadFeesZar: 3500,
    includedExtrasText: 'Free Smash & Grab, Free Tank of 95',
    stockEta: 'Immediate Delivery',
  };
  assert.equal(validateCustomDealerBid(customInput, auction.listPriceZar).length, 0);

  const withCustom = appendCustomDealerBid(round2, customInput);
  assert.equal(withCustom.bids.length, 5);
  assert.equal(withCustom.bids[0].dealerName, 'Hatfield VW Rivonia Direct');
  assert.equal(withCustom.bids[0].effectiveTotalZar, lowOffer + 3500);

  const stats = computeDealerBidSummaryStats(withCustom.bids, withCustom.listPriceZar);
  assert.ok(stats !== null);
  assert.equal(stats.bidCount, 5);
  assert.equal(stats.lowestPriceZar, withCustom.bids[0].effectiveTotalZar);
  assert.equal(
    stats.highestPriceZar,
    withCustom.bids[withCustom.bids.length - 1].effectiveTotalZar
  );
  assert.ok(stats.averagePriceZar >= stats.lowestPriceZar);
  assert.ok(stats.averagePriceZar <= stats.highestPriceZar);
  assert.equal(stats.spreadZar, stats.highestPriceZar - stats.lowestPriceZar);
  assert.equal(stats.savingsBelowAverageZar, stats.averagePriceZar - stats.lowestPriceZar);
  assert.equal(stats.lowestDealerName, 'Hatfield VW Rivonia Direct');
  assert.equal(computeDealerBidSummaryStats([], withCustom.listPriceZar), null);
});
