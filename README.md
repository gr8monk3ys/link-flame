# Link Flame

Free guides for wasting less at home, and other brands' reusables, checked: what is proven, and what
is not.

[Live site](https://link-flame.lscaturchio.xyz) · [Demo film, 68 seconds](public/videos/link-flame-demo.mp4) · [Deployment](docs/DEPLOYMENT.md) · [Changelog](CHANGELOG.md)

![Link Flame home page: "One swap at a time." on yellow, beside a red matchbox labelled Safety swaps](docs/screenshot.png)

## The part worth reading

Seventeen products are listed under "Checked swaps". For each one the site reads the brand's own claims,
then looks for proof on a certifier's page or in a published study. Every page prints both columns.
For six of the seventeen, the first column says "Nothing yet."

![A checked swap page. "What we could confirm" says "Nothing yet." and "What is not proven" lists five open points, four of them linked to the brand's page](docs/checked-swap.png)

The rules are in the data file, [`config/swaps.ts`](config/swaps.ts). A confirmed finding needs a source
URL, or it does not compile. "Could not confirm" means nobody could verify it, never that it is false.
The site does not sell, ship or test these products. No link on it is paid today, and a paid one would
have to say so beside the link.

## What is on the site

- **Three PDF guides**, 22 to 31 pages: a waste audit workbook, a four-week kitchen plan and a bathroom
  field guide. They download with no sign-up.
- **The First Count**, a 10-page version for people who only have a day.
- **Checked swaps**, and a short list of products per guide that someone else tested, with what the
  testers disliked.
- **A five-question quiz** that picks the guide to start with.
- **A blog**, with search across all of it.

## Nothing is for sale

This began as a shop, and the shop is still in the code: Stripe checkout and webhooks, print-on-demand
through Printful, subscriptions, loyalty points, referrals, gift cards, bundles and wishlists. Three
switches in [`config/constants.ts`](config/constants.ts) keep it closed (`GUIDE_SALES_OPEN`,
`PRINT_ON_DEMAND_OPEN` and `GIFT_CARD_SALES_OPEN`, all `false`), and store pages send visitors to the
guides. The guides were priced at $7 to $9 until December 2026, then became free.

An earlier version also carried a multi-tenant SaaS layer: organizations, seat billing, API keys, an audit
log. Its only visible part was a "Plans" link that nobody used, so
[PR #58](https://github.com/gr8monk3ys/link-flame/pull/58) removed it. That took out 7 Prisma models, 10
API routes, 268 tests and one deploy secret.

## Run it

Needs Node 24, [bun](https://bun.sh) and Postgres. The compose file has a Postgres on port 55432.

```bash
git clone https://github.com/gr8monk3ys/link-flame.git && cd link-flame
bun install --frozen-lockfile
cp .env.example .env
docker compose up -d postgres
```

Set these four in `.env`:

```env
DATABASE_URL="postgresql://linkflame:linkflame@localhost:55432/linkflame?schema=public"
DIRECT_URL="postgresql://linkflame:linkflame@localhost:55432/linkflame?schema=public"
NEXTAUTH_SECRET="<openssl rand -base64 32>"
NEXTAUTH_URL="http://localhost:3000"
```

```bash
bunx prisma migrate dev   # schema
bunx prisma db seed       # products, blog posts, quiz
bun run dev               # http://localhost:3000
```

The seed clears those tables before it fills them, so never point it at production. Stripe, Upstash Redis
(rate limiting), Resend (email), Printful and Sentry are optional.

## Development

```bash
bun run lint
bunx tsc --noEmit
bunx vitest run           # unit
bunx playwright test      # E2E, against `next build && next start`
```

`PLAYWRIGHT_DEV_SERVER=true` runs E2E against the dev server instead. `bun run verify` is exactly what CI
gates on.

Built with Next.js 16 (App Router, React 19), Postgres on Neon through Prisma, NextAuth v5 and Tailwind v4.
The look is matchbox labels: red, yellow, teal and white, Londrina Solid and Familjen Grotesk.
[`DESIGN.md`](DESIGN.md) describes it and `bun run design:check` enforces it. Domain words are in
[`GLOSSARY.md`](GLOSSARY.md), decisions in [`docs/adr/`](docs/adr).

<details>
<summary><b>Deploy</b>: preflight, secrets and the two Stripe webhooks</summary>

```bash
bun run preflight:production   # env check, Stripe config, lint, unit tests, build, CSP hashes
```

Production needs `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` and two webhook signing
secrets: `STRIPE_WEBHOOK_SECRET` for `/api/webhook` and `STRIPE_SUBSCRIPTION_WEBHOOK_SECRET` for
`/api/subscriptions/webhook`. The preflight refuses a shared or missing secret.

Vercel deploys every push to `main`. It does not run migrations, so apply schema changes by hand before
merging them. API routes export `dynamic = 'force-dynamic'`, so the build does not try to prerender against
a database it cannot reach. `tailwind.config.js` does not exist on purpose: `styles/globals.css` holds the
whole theme under `@theme inline`. CI, Vercel and the Dockerfile all run `bun install --frozen-lockfile`.

[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) has the rest. [docs/LAUNCH.md](docs/LAUNCH.md) is the checklist for
opening the shop again.

</details>

## License

GPL-3.0. See [LICENSE](LICENSE). Made by [Lorenzo Scaturchio](https://lscaturchio.xyz).
