# Moving the store to Shopify

Decided 2026-12-10 by the owner: **Shopify sells; this site keeps the content.** Shopify takes the product pages, cart, checkout, tax, digital delivery, Printful orders and order emails. link-flame keeps the blog, guides and tips, swaps, impact, about, quiz and free guide, and links into the store.

Why: a small dropshipping catalogue is mostly store operations (checkout, sales tax, shipping rules, refunds, Printful, file delivery). Shopify does each of those out of the box. Here each is custom code that still needs live keys, two webhooks and a tax setup before the first sale.

**Changed 2026-12-22 by the owner: the guides are free and stay on this site.** They download from `/guides` (`config/guides.ts`), so do not create or publish them on Shopify, and skip the steps below about guides and Digital Downloads. Shopify is only for physical products, if there are any.

## The switch

One environment variable, `NEXT_PUBLIC_SHOPIFY_STORE_URL` (for example `https://shop.link-flame.lscaturchio.xyz`). While it is unset, nothing changes. Once it is set in Vercel and the site is redeployed:

| Old path | Goes to (308) |
|---|---|
| `/products/<live id>` (the four guides) | `/guides` on this site, with or without a store |
| any other `/products/...`, `/products`, `/collections/...`, `/bundles`, `/imperfect`, `/gift-cards`, `/wishlists` | `<store>/collections/all` |
| `/cart`, `/checkout` | `<store>/cart` |
| `/order-confirmation`, `/account/orders/...` | `<store>/account` |

"Add to cart" anywhere on the site (product cards, quiz results, recommendations) opens the product on Shopify. Everything else is served here as before. The code is `lib/shopify.ts`, used by `proxy.ts` and `CartProvider`.

**Undo:** remove the variable and redeploy. The old Stripe store is still in place until the clean-up step below.

## Handles

Shopify product handles must match `shopifyHandle(title)`: the title in lower case, with every run of other characters turned into `-`. Do not rename a handle in Shopify unless you change `lib/shopify.ts` in the same PR.

| Product | Handle |
|---|---|
| Measured, Not Promised Tote | `measured-not-promised-tote` |
| One Swap at a Time Tee | `one-swap-at-a-time-tee` |

## Order of work

### 1. Owner: account and money (only the owner can do these)

- [ ] Create the Shopify account and store. A plan with digital products, gift cards and Shopify Tax is enough (Basic). Check the current monthly price on shopify.com/pricing before choosing.
- [ ] Shopify Payments: business details, bank account for payouts, identity check.
- [ ] Shopify Tax: turn it on and add a registration for each state where you must collect sales tax. California needs the seller's permit from `LAUNCH.md` step 4.
- [ ] Printful: install the Printful app in Shopify and connect your Printful account. Add a payment method in Printful; it charges you when an order is confirmed.
- [ ] Install Shopify's free **Digital Downloads** app.
- [ ] Domain: pick the store's address. `shop.link-flame.lscaturchio.xyz` is suggested, and Claude can add the DNS record. Any paid domain is your purchase.
- [ ] Tell Claude the store's address.

### 2. Claude, once the store exists (with the owner's sign-in on the Shopify connector)

- [ ] Create the four guides as drafts through the Shopify Admin API from `prisma/seed-data/launch-catalogue.ts` (title, description, price, image, the handles above, no shipping). Check each against this site's product page.
- [ ] Attach each guide's PDF in Digital Downloads from `link-flame-products/dist` (private repo). The Starter Set gets all three.
- [ ] Create the tote and tee through the Printful app with the print files in `public/print/`, at the prices in `LAUNCH.md`, using the handles above.
- [ ] Copy the policies: 30-day refund on guides, reprint or refund for misprinted items, US-only shipping at $5.99 and free over $75 (the defaults in `LAUNCH.md`). The owner reads and approves them.
- [ ] Theme: a plain Shopify theme in the Stock Ledger colours and fonts (`DESIGN.md`), with a link back to this site.
- [ ] DNS record for the store's domain.

### 3. Owner: test orders (real money)

- [ ] Buy one guide and refund it. Check the download email.
- [ ] Buy a tote, check the draft in Printful, then cancel and refund.

### 4. Cutover

- [ ] Set `NEXT_PUBLIC_SHOPIFY_STORE_URL` in Vercel (Production) and redeploy.
- [ ] Check each row of the table above on the live site, and that "Add to cart" on the quiz opens Shopify.
- [ ] In Search Console, submit the store's sitemap next to this site's.

### 5. Clean-up, two weeks after a calm cutover

Remove the Stripe store from this repo in its own PR: cart, checkout, orders, download tokens, gift cards, loyalty, referrals, subscriptions, the Printful integration, their API routes, Prisma models (with a migration) and environment variables. Keep the content, quiz and accounts used by the blog. In `gr8monk3ys/orchestrator`, change link-flame's `money:` entry to Shopify so the weekly product check reads Shopify orders instead of Stripe.

## What does not carry over

Wishlists, loyalty points, referrals, product subscriptions and bundle building are custom features here with no users yet. Shopify apps cover each if wanted later. Gift cards are built into Shopify.
