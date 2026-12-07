import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAutomotiveEventIcs,
  createCommunityEventItem,
  filterAndSortSaEvents,
  locateDirectorySaTrackDays,
  SA_AUTOMOTIVE_EVENTS,
  validateNewCommunityEventDraft,
} from './saEventsCatalog';

test('locateDirectorySaTrackDays covers all 4 SA major circuits and ranks by city search or GPS coordinates', () => {
  const all = locateDirectorySaTrackDays();
  assert.ok(all.events.length >= 12);
  const circuits = new Set(all.events.map((e) => e.circuit.id));
  assert.deepEqual([...circuits].sort(), [
    'aldo-scribante',
    'killarney',
    'kyalami',
    'zwartkops',
  ]);

  const capeRes = locateDirectorySaTrackDays({ searchQuery: 'Cape Town' });
  assert.equal(capeRes.nearestCircuit?.id, 'killarney');
  assert.equal(capeRes.events[0].circuit.id, 'killarney');

  const motoOnly = locateDirectorySaTrackDays({ disciplineFilter: 'motorbikes' });
  assert.equal(motoOnly.events.length, 4);
  assert.ok(
    motoOnly.events.every((e) =>
      e.event.supportedDisciplines.includes('motorbike-track-day')
    )
  );
});

test('filterAndSortSaEvents filters by category, province, free entry, and GPS proximity', () => {
  const trackOnly = filterAndSortSaEvents(SA_AUTOMOTIVE_EVENTS, {
    category: 'Track Day',
  });
  assert.ok(trackOnly.length >= 4);
  assert.ok(trackOnly.every((e) => e.category === 'Track Day'));

  const freeOnly = filterAndSortSaEvents(SA_AUTOMOTIVE_EVENTS, {
    freeOnly: true,
  });
  assert.ok(freeOnly.length >= 2);
  assert.ok(freeOnly.every((e) => e.entryFeeZar === 0));

  const nearDurban = filterAndSortSaEvents(SA_AUTOMOTIVE_EVENTS, {
    userCoordinates: { lat: -29.74, lng: 31.07 },
  });
  assert.equal(nearDurban[0].province, 'KwaZulu-Natal');
  assert.ok((nearDurban[0].distanceKm ?? 999) < 25);
});

test('validateNewCommunityEventDraft, createCommunityEventItem, and buildAutomotiveEventIcs work cleanly', () => {
  const bad = validateNewCommunityEventDraft({
    title: 'Hi',
    category: 'Cars & Coffee',
    venue: 'A',
    city: 'J',
    province: 'Gauteng',
    isoDate: 'invalid',
    entryFeeZar: -10,
    summary: 'short',
  });
  assert.equal(bad.valid, false);

  const validDraft = {
    title: 'Sandton Sunday Morning GT & Classic Meet',
    category: 'Cars & Coffee' as const,
    venue: 'Nelson Mandela Square Rooftop',
    city: 'Sandton',
    province: 'Gauteng' as const,
    isoDate: '2027-01-10',
    entryFeeZar: 0,
    summary: 'Monthly coffee and sports car meet welcoming enthusiasts across Joburg.',
  };
  assert.equal(validateNewCommunityEventDraft(validDraft).valid, true);
  const created = createCommunityEventItem(validDraft);
  assert.equal(created.isCommunitySubmitted, true);

  const ics = buildAutomotiveEventIcs(created);
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20270110'));
  assert.ok(ics.includes('Sandton Sunday Morning GT & Classic Meet'));
});
