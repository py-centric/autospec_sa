/**
 * Deterministic, zero-AI vehicle data & Wikimedia Commons image sync for AutoSpec SA.
 * Usage: bun run sync:data [--force]
 */

import fs from 'node:fs';
import path from 'node:path';
import { VERIFIED_SA_VEHICLES_DEC2026 } from '../src/data/verifiedSaVehicles';

interface MediaAttributionRecord {
  localPath: string;
  sourceUrl: string;
  commonsTitle: string;
  license: string;
  artist: string;
  fetchedAt: string;
}

interface CrawledVehiclePatch {
  id: string;
  basePriceZar: number | null;
  basePriceCents: string | null;
  imageUrl?: string;
  verifiedAt: string;
  sourceUrl: string;
  priceRefreshStatus: 'updated' | 'unchanged' | 'unreachable';
}

interface CrawledVehiclesSnapshot {
  syncedAt: string;
  totalCatalog: number;
  imagesFetched: number;
  pricesVerified: number;
  vehicles: Record<string, CrawledVehiclePatch>;
}

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const PUBLIC_IMAGES_DIR = path.join(ROOT_DIR, 'public', 'images', 'vehicles');
const ATTRIBUTION_PATH = path.join(ROOT_DIR, 'src', 'data', 'crawledMediaAttribution.json');
const SNAPSHOT_PATH = path.join(ROOT_DIR, 'src', 'data', 'crawledSaVehicles.json');
const USER_AGENT = 'AutoSpecSA-DeterministicSync/1.0 (+https://github.com/py-centric/autospec_sa)';
const FORCE = process.argv.includes('--force');

const SEARCH_QUERY_OVERRIDES: Record<string, string> = {
  'toyota-hilux-sa': 'Toyota Hilux pickup',
  'toyota-corolla-cross-sa': 'Toyota Corolla Cross',
  'toyota-fortuner-sa': 'Toyota Fortuner SUV',
  'volkswagen-polo-vivo-sa': 'Volkswagen Polo hatchback',
  'volkswagen-polo-sa': 'Volkswagen Polo GTI VI',
  'volkswagen-golf-sa': 'Volkswagen Golf 8 GTI',
  'suzuki-swift-sa': 'Suzuki Swift hatchback',
  'ford-ranger-sa': 'Ford Ranger T6 pickup',
  'isuzu-d-max-sa': 'Isuzu D-Max pickup',
  'chery-tiggo-cross-sa': 'Chery Tiggo Cross',
  'haval-jolion-pro-sa': 'Haval Jolion',
  'hyundai-grand-i10-sa': 'Hyundai Grand i10',
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function stripHtmlTags(raw: string): string {
  return raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

async function fetchWikimediaPhoto(
  vehicleId: string,
  brand: string,
  model: string
): Promise<{
  title: string;
  thumbUrl: string;
  descriptionUrl: string;
  license: string;
  artist: string;
  ext: string;
} | null> {
  const term = SEARCH_QUERY_OVERRIDES[vehicleId] ?? `${brand} ${model}`;
  const queries = [
    `${term} -logo -badge filetype:bitmap`,
    `${brand} ${model}`,
  ];

  for (const rawQuery of queries) {
    const query = encodeURIComponent(rawQuery);
    const url =
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6` +
      `&gsrlimit=6&gsrsearch=${query}&prop=imageinfo&iiprop=url|extmetadata|mime` +
      `&iiurlwidth=960&format=json&origin=*`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
        signal: controller.signal,
      });
      if (!res.ok) {
        if (res.status === 429) await sleep(1500);
        continue;
      }
      const payload = (await res.json()) as {
        query?: {
          pages?: Record<
            string,
            {
              title?: string;
              imageinfo?: Array<{
                thumburl?: string;
                url?: string;
                descriptionurl?: string;
                mime?: string;
                extmetadata?: {
                  LicenseShortName?: { value?: string };
                  Artist?: { value?: string };
                };
              }>;
            }
          >;
        };
      };
      const pages = Object.values(payload.query?.pages ?? {});
      for (const page of pages) {
        const info = page.imageinfo?.[0];
        const mime = info?.mime ?? '';
        if (!info || (!mime.startsWith('image/jpeg') && !mime.startsWith('image/png') && !mime.startsWith('image/webp'))) {
          continue;
        }
        const lowerTitle = (page.title ?? '').toLowerCase();
        if (
          lowerTitle.includes('logo') ||
          lowerTitle.includes('badge') ||
          lowerTitle.includes('interior') ||
          lowerTitle.includes('emblem') ||
          lowerTitle.includes('icon')
        ) {
          continue;
        }
        const imgUrl = info.thumburl ?? info.url;
        if (!imgUrl) continue;
        const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
        return {
          title: page.title ?? `${brand} ${model}`,
          thumbUrl: imgUrl,
          descriptionUrl: info.descriptionurl ?? imgUrl,
          license: stripHtmlTags(info.extmetadata?.LicenseShortName?.value ?? 'Wikimedia Commons CC'),
          artist: stripHtmlTags(info.extmetadata?.Artist?.value ?? 'Wikimedia Contributor'),
          ext,
        };
      }
    } catch {
      // Try next fallback query
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

async function downloadBinary(url: string, destFile: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT },
      signal: controller.signal,
    });
    if (!res.ok) return false;
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.byteLength < 4096) return false;
    fs.writeFileSync(destFile, buf);
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function probeSourceZarPrice(sourceUrl: string, modelName: string): Promise<number | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(sourceUrl, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const html = await res.text();
    // Extract strictly from structured JSON-LD Product/Car/Offer blocks to avoid global navbar banner promos
    const ldScripts = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    for (const match of ldScripts) {
      try {
        const jsonText = match[1];
        if (!jsonText.toLowerCase().includes(modelName.toLowerCase())) continue;
        const priceMatches = [...jsonText.matchAll(/"(?:lowPrice|price)"\s*:\s*"?([1-9]\d{4,7})"?/g)]
          .map((m) => Number(m[1]))
          .filter((n) => Number.isFinite(n) && n >= 120000 && n <= 12000000);
        if (priceMatches.length > 0) {
          priceMatches.sort((a, b) => a - b);
          return priceMatches[0];
        }
      } catch {
        // Ignore malformed JSON-LD
      }
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function main(): Promise<void> {
  fs.mkdirSync(PUBLIC_IMAGES_DIR, { recursive: true });

  let existingAttr: Record<string, MediaAttributionRecord> = {};
  if (fs.existsSync(ATTRIBUTION_PATH)) {
    try {
      existingAttr = JSON.parse(fs.readFileSync(ATTRIBUTION_PATH, 'utf8'));
    } catch {
      existingAttr = {};
    }
  }

  let existingSnap: Partial<CrawledVehiclesSnapshot> = {};
  if (fs.existsSync(SNAPSHOT_PATH)) {
    try {
      existingSnap = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'));
    } catch {
      existingSnap = {};
    }
  }

  const attribution: Record<string, MediaAttributionRecord> = { ...existingAttr };
  const vehiclesMap: Record<string, CrawledVehiclePatch> = { ...(existingSnap.vehicles ?? {}) };

  let imagesFetched = 0;
  let pricesVerified = 0;
  const todayIso = new Date().toISOString().slice(0, 10);

  for (const v of VERIFIED_SA_VEHICLES_DEC2026) {
    let localImageUrl = attribution[v.id]?.localPath;
    const expectedJpg = path.join(PUBLIC_IMAGES_DIR, `${v.id}.jpg`);
    const expectedPng = path.join(PUBLIC_IMAGES_DIR, `${v.id}.png`);
    const expectedWebp = path.join(PUBLIC_IMAGES_DIR, `${v.id}.webp`);
    const hasCachedFile =
      (fs.existsSync(expectedJpg) && fs.statSync(expectedJpg).size > 4096) ||
      (fs.existsSync(expectedPng) && fs.statSync(expectedPng).size > 4096) ||
      (fs.existsSync(expectedWebp) && fs.statSync(expectedWebp).size > 4096);

    if (!hasCachedFile || FORCE) {
      const photo = await fetchWikimediaPhoto(v.id, v.brand, v.model);
      if (photo) {
        const destFile = path.join(PUBLIC_IMAGES_DIR, `${v.id}.${photo.ext}`);
        const ok = await downloadBinary(photo.thumbUrl, destFile);
        if (ok) {
          localImageUrl = `./images/vehicles/${v.id}.${photo.ext}`;
          attribution[v.id] = {
            localPath: localImageUrl,
            sourceUrl: photo.descriptionUrl,
            commonsTitle: photo.title,
            license: photo.license,
            artist: photo.artist,
            fetchedAt: new Date().toISOString(),
          };
          imagesFetched += 1;
        }
      }
      await sleep(120);
    } else if (!localImageUrl) {
      const foundExt = fs.existsSync(expectedJpg) ? 'jpg' : fs.existsSync(expectedPng) ? 'png' : 'webp';
      localImageUrl = `./images/vehicles/${v.id}.${foundExt}`;
    }

    const liveZar = v.sourceUrl ? await probeSourceZarPrice(v.sourceUrl, v.model) : null;
    const effectiveZar = liveZar ?? v.basePriceZar ?? null;
    const effectiveCents =
      effectiveZar !== null ? String(Math.round(effectiveZar) * 100) : null;

    if (liveZar !== null) {
      pricesVerified += 1;
    }

    vehiclesMap[v.id] = {
      id: v.id,
      basePriceZar: effectiveZar,
      basePriceCents: effectiveCents,
      ...(localImageUrl ? { imageUrl: localImageUrl } : {}),
      verifiedAt: liveZar !== null ? todayIso : v.verifiedAt ?? todayIso,
      sourceUrl: v.sourceUrl ?? '',
      priceRefreshStatus:
        liveZar === null
          ? 'unreachable'
          : liveZar !== v.basePriceZar
          ? 'updated'
          : 'unchanged',
    };
  }

  const totalLocalImages = Object.keys(attribution).length;
  const snapshot: CrawledVehiclesSnapshot = {
    syncedAt: new Date().toISOString(),
    totalCatalog: VERIFIED_SA_VEHICLES_DEC2026.length,
    imagesFetched: totalLocalImages,
    pricesVerified,
    vehicles: vehiclesMap,
  };

  fs.writeFileSync(ATTRIBUTION_PATH, JSON.stringify(attribution, null, 2) + '\n', 'utf8');
  fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');

  console.log(
    `[autospec sync:data] complete: ${VERIFIED_SA_VEHICLES_DEC2026.length} vehicles checked, ` +
      `${imagesFetched} newly downloaded images (${totalLocalImages} attributed locally), ` +
      `${pricesVerified} live ZAR source pages verified.`
  );
}

void main();
