/**
 * Every paid link on the site, in one place.
 *
 * Add a line only after a program has accepted the shop: the product's `slug`
 * from `config/picks.ts` or `config/swaps.ts`, then the link the program gave.
 * That one line changes the link everywhere the product is shown, and puts the
 * "paid link" disclosure next to it. See `swapLink` in `lib/swaps.ts`.
 *
 *   "stasher-sandwich-2-pack": "https://...",
 */
export const AFFILIATE_LINKS: Readonly<Record<string, string>> = {}
