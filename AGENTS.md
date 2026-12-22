# CLAUDE.md

Link Flame: an eco-friendly e-commerce storefront + blog. Next.js 16 (App Router, React 19), PostgreSQL via Neon + Prisma, NextAuth v5, Stripe, Tailwind v4 (CSS-first: no `tailwind.config.js`). Live at https://link-flame-rouge.vercel.app (also https://link-flame.lscaturchio.xyz). Public repo: everything committed is public. Package manager is bun (`bun.lock`); CI, Vercel, and the Dockerfile all use `bun install --frozen-lockfile`.

## How we work

`.claude/settings.json` loads four plugins from the `lorenzos-claude-code`
marketplace (gr8monk3ys/skills), in every clone and every cloud session. Use
them every time, not only when one happens to trigger:

- **Matt Pocock's skills** (`mattpocock-skills`) for the engineering process:
  `grilling` before building something new, `tdd` for any behaviour change,
  `diagnosing-bugs` for bugs, `code-review` before calling work done and `pr`
  for the PR body. Prefer them over overlapping skills from other plugins.
- **Impeccable** for any UI, layout, styling or on-screen copy: run
  `/impeccable critique` or `/impeccable audit` on it before you're done.
- **Ponytail** is always on: the simplest code that works, no unrequested
  abstractions or dependencies. Run `ponytail-review` on the diff before
  opening a PR and cut what the task didn't need.
- **Tests:** `./scripts/verify` is the fast gate (`bun install --frozen-lockfile`, then
  `bun run verify -- lint unit`: ESLint, design check, depcruise, `tsc`,
  Vitest; no Postgres). A hook runs it before a session can finish and won't
  let it end while it fails. Still run `bun run verify` before a PR, as
  "Run / test" says. Never skip, weaken or delete a test to get it green.

## Run / test

```bash
bun install --frozen-lockfile && cp .env.example .env    # DATABASE_URL, DIRECT_URL, NEXTAUTH_SECRET, NEXTAUTH_URL are required
bunx prisma migrate dev && bunx prisma db seed
bun run dev                       # localhost:3000
bun run lint && bunx tsc --noEmit  # tests/ is excluded from tsconfig
bunx vitest run                    # unit (~600 tests, happy-dom)
bun run test:integration          # needs a real DATABASE_URL
bunx playwright test               # E2E against `next build && next start`; PLAYWRIGHT_DEV_SERVER=true for dev server
bun run build
bun run verify                    # exactly what CI gates on; `bun run verify -- lint unit build e2e lighthouse` picks groups
```

`scripts/verify.mjs` is the single gate: every CI job runs `bun run verify -- <group>` after `.github/actions/setup` (Node, bun, Prisma engine cache, `bun install --frozen-lockfile` with three attempts). `e2e` and `lighthouse` push and seed the schema into `DATABASE_URL`/`DIRECT_URL`, so point those at a throwaway Postgres (e.g. `docker run --rm -p 55432:5432 -e POSTGRES_USER=linkflame -e POSTGRES_PASSWORD=linkflame -e POSTGRES_DB=linkflame_test postgres:16-alpine`), never at Neon.

Toolchain is Node 24 as the runtime (`.nvmrc`, `engines`, `NODE_VERSION` in every workflow, `node:24-alpine` in the Dockerfile) and bun as the package manager (`packageManager`, `oven/bun` in the Dockerfile).

CI (`.github/workflows/ci.yml`) runs on every PR and push to main: `Validate` (bun install --frozen-lockfile + audit), `Lint & Type Check`, `Unit Tests` (Postgres service), `E2E Tests` (Playwright, seeded Postgres), `Build`, `Lighthouse (score floors)` (production build, floors in `scripts/check-lighthouse-score.mjs`), and `Migration Check` (PRs only). Main requires Validate, Lint & Type Check, Unit Tests, E2E Tests, Build and Migration Check. `deploy.yml` is manual-dispatch only (staging/production via GitHub secrets); production actually deploys through Vercel's Git integration on every push to main, and `vercel.json` disables preview deployments for other branches. `deploy-watchdog.yml` runs daily and fails if the newest main commit has no successful Production deployment.

## Releases

Commits follow Conventional Commits (`feat:`, `fix:`, `perf:`, `build:`, `chore:`, `content:` …) and that is what cuts releases: `release-please` (`.github/workflows/release-please.yml`) keeps one release PR open against main that bumps `package.json` and writes `CHANGELOG.md`. Merging it tags `vX.Y.Z`, publishes a GitHub Release, and deploys to production like any main push. The release PR carries no CI run (it is opened by `GITHUB_TOKEN`), so it is merged with `gh pr merge --admin` — only after `gh pr diff` shows exactly `CHANGELOG.md` and the version fields in `package.json` / `bun.lock`; anything else in that diff means something is wrong, not that the bypass should widen. A `feat` bumps minor, a `fix` bumps patch, a `!`/`BREAKING CHANGE` bumps major; `Release-As: x.y.z` in a commit footer forces a version. Squash-merge PRs with a conventional title (`<type>(<scope>): <summary> (#N)`) so the squash commit is what release-please reads.

## Working conventions

- Work in a git worktree under `.worktrees/<branch-slug>` (ignored via `.git/info/exclude`), never in the main checkout except to fast-forward `main`. One PR per worktree; remove it after the merge.
- `bun install --frozen-lockfile` installs a `simple-git-hooks` pre-commit (staged `eslint` via `lint-staged`, then `tsc --noEmit`); the full gate is `bun run verify`.
- Every PR must be green on the required checks before merging; squash-merge with `gh pr merge <N> --squash --delete-branch`.

## Where things live

- `auth.config.ts` is Edge-safe (used by `proxy.ts`); `auth.ts` adds Credentials + Prisma + bcrypt. Never import Node-only modules into `auth.config.ts`.
- `proxy.ts` protects `/account/*` and `/admin/*` and sets the CSP + request-id headers. Policy lives in `lib/csp.ts`: only the routes in `NONCE_ROUTE_PREFIXES` get a per-request nonce (and each has a `force-dynamic` layout); everything else is prerenderable. Never read `headers()`/`cookies()` in `app/layout.tsx` — it makes every route dynamic.
- `lib/auth.ts` (`getServerAuth`, `requireRole`), `lib/csrf.ts`, `lib/api-response.ts`, `lib/env.ts` (Zod; warns, never throws at build), `lib/session.ts` (30-day guest cart cookie), `lib/providers/CartProvider.tsx`, `lib/rate-limit.ts` (Upstash when configured, in-memory otherwise; public catalog GETs use `checkPublicReadRateLimit`, memory only, to keep Upstash commands down), `lib/safe-redirect.ts` (the only accepted `callbackUrl` shapes).
- API routes in `app/api/*`; each exports `dynamic = 'force-dynamic'` or the Vercel build tries to prerender it without a DB.
- `prisma/schema.prisma` (Postgres, money is `@db.Decimal(10,2)`), `prisma/seed.ts`, migrations in `prisma/migrations/`. `prisma/migrations_legacy_sqlite/` is history only.
- Styling: `DESIGN.md` is the design system ("The Stock Ledger": paper and night neutrals shared with lscaturchio.xyz and InfiniStar, Moss ink, Fraunces / Instrument Sans / IBM Plex Mono self-hosted through `lib/fonts.ts` with `next/font/local`, flat paper, square product plates, mono figures on hairline rows). Read it before touching a className. Tailwind v4: `styles/globals.css` is the whole theme — `@import "tailwindcss"`, the HSL tokens on `:root`/`.dark`, `@theme inline` mapping them onto utility names (`--color-*`, `--radius-*` clamped at 18px, `--font-display/-body/-mono`), the base layer (focus outline, selection, grain, reduced motion) and the notebook utilities (`label-mono`, `ink-underline`, `cta-primary`, `cta-secondary`, `input-field`, `plate`, `overlay-scrim`, `text-page-title` …); there is no `tailwind.config.js`. `@theme inline` is required so `hsl(var(--x))` resolves per element and `.dark` works; never define `--spacing-*` tokens there (they shadow `max-w-*`). `bun run design:check` (`scripts/check-design-system.mjs`, in CI after lint) fails the build on a raw palette hue, a shadow, a gradient, a blur, `font-display` off a heading or an entrance animation; the names the previous system left behind are counted in its `LEGACY` ratchet, whose counts may only fall — lower a baseline in the same PR that removes the sites, and delete the entry at zero. `tests/unit/design-tokens.test.ts` measures every token pair for 4.5:1 in both themes, `tests/unit/fonts.test.ts` rejects `next/font/google`, `tests/unit/tailwind-v4-renames.test.ts` rejects v3-only spellings. `cn()` in `lib/utils.ts` (`tailwind-merge` 3).

- Module boundaries: `.dependency-cruiser.cjs` treats each `lib/<dir>/` as a deep module: import only its root files, never files in its subfolders, and no import cycles. `bun run depcruise` runs in `verify -- lint`.
- `reset.d.ts` loads `@total-typescript/ts-reset` rules (everything in `recommended` except `fetch` and `json-parse`). `tsconfig` has `noUncheckedIndexedAccess`: narrow indexed reads instead of asserting.
- Domain terms are in `GLOSSARY.md`, decisions in `docs/adr/`.

## Gotchas

- PR #58 removed the multi-tenant SaaS layer (orgs, seat billing, API keys, audit log). Do not add it back; this is one storefront.
- `turbopack: {}` in `next.config.js` must stay even though it is empty.
- Stripe needs two webhook secrets: `STRIPE_WEBHOOK_SECRET` (`/api/webhook`) and `STRIPE_SUBSCRIPTION_WEBHOOK_SECRET` (`/api/subscriptions/webhook`); `bun run preflight:production` refuses a shared one.
- Gift cards are created `PENDING_PAYMENT` and only become `ACTIVE` when Stripe reports the Checkout session paid (webhook `checkout.session.completed` with `metadata.type = gift_card`, or `GET /api/gift-cards/purchase?session_id=`). Both activation paths are idempotent; balance changes take a `SELECT … FOR UPDATE` row lock. Loyalty redemptions run `SERIALIZABLE` with a P2034 retry because the balance is a ledger sum.
- Prisma `Decimal` fields serialise to strings; API routes convert money to `Number` before returning it (the order and subscription pages call `toFixed`).
- `postinstall` runs `prisma generate`. Prisma 7 config (datasource URL for the CLI, seed command) is `prisma.config.ts`; the app connects through the `@prisma/adapter-pg` driver adapter in `lib/prisma.ts`.
- `next-themes` (0.4) renders its pre-paint script as `(${fn.toString()})(args)`, so its SHA-256 differs between vitest, Node and the Turbopack build. `INLINE_SCRIPT_HASHES.theme` in `lib/csp.ts` holds the hash the production build serves; `bun run check:csp-hashes` (after `bun run build`; CI's Build job runs it) checks it against the prerendered pages and prints the served hashes on mismatch. A Next/Turbopack upgrade can change that hash: re-run the check. `tests/unit/csp.test.tsx` only pins the package-source hash as a tripwire (see PR #110).
- Vercel has no custom build command, so `prisma migrate deploy` is not run on deploy; apply migrations by hand (or via `deploy.yml`) before merging schema changes.

<!-- BEGIN:nextjs-agent-rules -->
This Next.js version has breaking changes vs. training data. Read `node_modules/next/dist/docs/` before writing framework code. (Block is re-added by `next dev`.)
<!-- END:nextjs-agent-rules -->

## Agent skills

### Issue tracker

GitHub Issues on `gr8monk3ys/link-flame`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical roles, label string equal to role name. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
