// scryfall.ts
// A small, polite client for the Scryfall API (Magic: The Gathering cards).
// Scryfall needs no API key, but it has rules, and this file follows them:
//   1. Every request sends a User-Agent and an Accept header.
//   2. Requests are spaced out to stay under the rate limits.
//   3. Scryfall data must never be put behind a paywall.

import type { ScryfallCard, ScryfallList } from './types';

const BASE_URL = 'https://api.scryfall.com';

const HEADERS = {
  'User-Agent': 'VaultedValue/0.1 (support@vaultedval.com)',
  Accept: 'application/json;q=0.9,*/*;q=0.8',
};

// Show this somewhere in the app (e.g. an About screen).
export const SCRYFALL_CREDIT = 'Magic card data provided by Scryfall.';

// Minimum gap between requests, in milliseconds.
// Search/named/collection endpoints: max 2 per second -> 500 ms apart.
// Everything else: max 10 per second -> 100 ms apart.
const SLOW_GAP_MS = 500;
const FAST_GAP_MS = 100;

export class ScryfallError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ScryfallError';
    this.status = status;
  }
}

// Thrown on HTTP 429 (too many requests). Scryfall blocks you briefly.
export class ScryfallRateLimitError extends ScryfallError {
  constructor() {
    super(429, 'Rate limited by Scryfall. Wait at least 30 seconds.');
    this.name = 'ScryfallRateLimitError';
  }
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// A simple line (queue): requests run one at a time, with a pause between them.
let lastRequestAt = 0;
let queue: Promise<unknown> = Promise.resolve();

function schedule<T>(minGapMs: number, task: () => Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const elapsed = Date.now() - lastRequestAt;
    if (elapsed < minGapMs) {
      await wait(minGapMs - elapsed);
    }
    lastRequestAt = Date.now();
    return task();
  });
  // Keep the line moving even if this request fails.
  queue = run.catch(() => undefined);
  return run;
}

async function request<T>(path: string, minGapMs: number): Promise<T> {
  return schedule(minGapMs, async () => {
    const response = await fetch(`${BASE_URL}${path}`, { headers: HEADERS });

    if (response.status === 429) {
      throw new ScryfallRateLimitError();
    }
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new ScryfallError(response.status, body?.details ?? response.statusText);
    }
    return (await response.json()) as T;
  });
}

// Search with Scryfall's search syntax, e.g. "lightning bolt" or "t:dragon c:r".
export function searchCards(query: string): Promise<ScryfallList<ScryfallCard>> {
  return request<ScryfallList<ScryfallCard>>(
    `/cards/search?q=${encodeURIComponent(query)}`,
    SLOW_GAP_MS,
  );
}

// Find one card by name. "fuzzy" forgives typos and partial names.
export function getCardByName(name: string): Promise<ScryfallCard> {
  return request<ScryfallCard>(`/cards/named?fuzzy=${encodeURIComponent(name)}`, SLOW_GAP_MS);
}

// Find an exact printing from the set code and collector number printed on the
// card, e.g. getCardBySetAndNumber("mh3", "123"). Handy for the scanner later.
export function getCardBySetAndNumber(setCode: string, collectorNumber: string): Promise<ScryfallCard> {
  return request<ScryfallCard>(
    `/cards/${encodeURIComponent(setCode.toLowerCase())}/${encodeURIComponent(collectorNumber)}`,
    FAST_GAP_MS,
  );
}
