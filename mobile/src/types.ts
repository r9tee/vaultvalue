// types.ts
// "Types" describe the SHAPE of our data. TypeScript uses them to catch
// mistakes before the app runs (e.g. misspelling a field name).

// Prices from Scryfall come as strings like "1.25", or null when unavailable.
export interface ScryfallPrices {
  usd: string | null;
  usd_foil: string | null;
  usd_etched: string | null;
  eur: string | null;
  eur_foil: string | null;
  tix: string | null;
}

export interface ScryfallImageUris {
  small: string;
  normal: string;
  large: string;
  png: string;
  art_crop: string;
  border_crop: string;
}

// Only the fields we need for now. Scryfall returns many more.
export interface ScryfallCard {
  id: string;
  name: string;
  set: string; // set code, e.g. "mh3"
  set_name: string; // e.g. "Modern Horizons 3"
  collector_number: string;
  rarity: string;
  finishes: string[]; // e.g. ["nonfoil", "foil"]
  prices: ScryfallPrices;
  scryfall_uri: string;
  // Double-faced cards have no top-level image_uris.
  image_uris?: ScryfallImageUris;
}

// Scryfall wraps search results in a "list" object.
export interface ScryfallList<T> {
  object: 'list';
  total_cards?: number;
  has_more: boolean;
  next_page?: string;
  data: T[];
}

// One entry in the user's collection, saved on the phone.
export interface CollectionItem {
  cardId: string;
  name: string;
  setName: string;
  collectorNumber: string;
  finish: 'nonfoil' | 'foil' | 'etched';
  quantity: number;
  addedAt: string; // ISO date string
}
