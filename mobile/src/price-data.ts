// src/price-data.ts
// Helpers for card finishes ("treatments"), prices, images, and price history.

import type { ScryfallCard, ScryfallImageUris } from '@/types';

export type Finish = 'nonfoil' | 'foil' | 'etched';

export const FINISH_LABELS: Record<Finish, string> = {
  nonfoil: 'Normal',
  foil: 'Foil',
  etched: 'Etched',
};

// Which treatments this card comes in (Scryfall lists them in `finishes`).
export function availableFinishes(card: ScryfallCard): Finish[] {
  const list = card.finishes.filter(
    (f): f is Finish => f === 'nonfoil' || f === 'foil' || f === 'etched',
  );
  return list.length > 0 ? list : ['nonfoil'];
}

// Current USD price for one treatment, or null if Scryfall has none.
export function priceFor(card: ScryfallCard, finish: Finish): number | null {
  const raw =
    finish === 'foil' ? card.prices.usd_foil : finish === 'etched' ? card.prices.usd_etched : card.prices.usd;
  return raw ? parseFloat(raw) : null;
}

export function formatUsd(value: number | null): string {
  return value === null ? 'No price' : `$${value.toFixed(2)}`;
}

// Card image URL. Double-faced cards keep their images inside card_faces.
export function cardImage(card: ScryfallCard, size: 'small' | 'large'): string | null {
  const faces = (card as { card_faces?: { image_uris?: ScryfallImageUris }[] }).card_faces;
  const uris = card.image_uris ?? faces?.[0]?.image_uris;
  return uris ? uris[size] : null;
}

// ---------------------------------------------------------------------------
// SAMPLE price history. This is NOT real data: Scryfall has no price history.
// It makes a believable 30-point series that ends at today's real price, and it
// is the same every time for the same card. Replace this function when we
// connect a real history source.
// ---------------------------------------------------------------------------
export const HISTORY_IS_SAMPLE = true;

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getPriceHistory(card: ScryfallCard, finish: Finish): number[] | null {
  const current = priceFor(card, finish);
  if (current === null) return null;
  const random = seededRandom(hash(card.id + finish));
  const series = [current];
  for (let i = 1; i < 30; i++) {
    series.unshift(Math.max(0.01, series[0] * (1 + (random() - 0.5) * 0.08)));
  }
  return series;
}
