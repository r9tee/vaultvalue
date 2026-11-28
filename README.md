# VaultedValue

A mobile app to scan your trading cards (Pokémon, Riftbound, Gundam, and others, plus Magic: The Gathering), add them to your collection, and track their prices over time.

**Status:** early planning / learning phase. iOS first, Android later.

## Tech stack

- **React Native** with **Expo** (TypeScript)
- Magic card data: [Scryfall API](https://scryfall.com/docs/api)
- Other games: a third-party pricing API (to be chosen, see "Data sources")

## Roadmap

1. **Phase 1:** Expo project, card search, and a collection list saved on the phone.
2. **Phase 2:** Camera scanning (read the card name and number, then look it up).
3. **Phase 3:** Prices from a pricing API, plus eBay sold data if API approval comes through.
4. **Later:** Small backend to keep API keys safe, then Android.

## Data sources: what we know

- **TCGPlayer:** no longer grants new API access, and its terms restrict redistributing its content. We will NOT scrape it. Use a licensed third-party pricing API instead (JustTCG and TCG API are candidates; verify game coverage first, especially Riftbound and Gundam).
- **eBay sold prices:** the Marketplace Insights API gives up to 90 days of sold history, but it is limited release and needs approval from eBay.
- **eBay accepted-offer prices:** eBay no longer shows offer amounts to outsiders. Treat this as unavailable from public data. A future option is letting users connect their own eBay account to see their own sales.

## Scryfall rules (Magic cards)

No API key or login is needed, but we must follow these rules:

- Send a `User-Agent` header naming the app and a contact, and an `Accept` header on every request. This is already done in `starter-code/scryfall.ts`.
- Respect rate limits: `/cards/search`, `/cards/named`, `/cards/collection` max 2 requests/second; other endpoints 10/second. A 429 response means slow down.
- For large numbers of lookups, use Scryfall's **bulk data** files instead of many live requests.
- Do **not** put Scryfall data behind a paywall or subscription.
- Do not use Scryfall's name or logo in a way that implies endorsement. A small "Data provided by Scryfall" credit is fine.

Contact used in the User-Agent: support@vaultedval.com

## Getting started

You'll need a computer with [Node.js](https://nodejs.org) installed (grab the current LTS release). For running on iOS you will likely need a Mac with Xcode.

1. Clone this repo and open a terminal inside it.
2. Create the app in a `mobile` folder: `npx create-expo-app@latest mobile`
   - Expo's tool generates the project files with the correct, current versions.
3. Copy the files from `starter-code/` into `mobile/src/` (create that folder).
4. Commit and push, then ask Claude to continue from there.

Note: Expo Go (the quick-test app on your iPhone) may only support the newest SDK once its update ships. If it doesn't work yet, pick the previous SDK when the create command asks, or use a development build.

## Project layout (planned)

```
vaultvalue/
  README.md
  starter-code/        <- plain TypeScript to copy into the app
    types.ts           <- shapes of the data we use
    scryfall.ts        <- safe, rate-limited Scryfall client
  mobile/              <- the Expo app (created in Getting Started)
```
