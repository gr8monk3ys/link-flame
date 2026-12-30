# Changelog

## [0.8.1](https://github.com/gr8monk3ys/link-flame/compare/v0.8.0...v0.8.1) (2026-12-30)


### Bug Fixes

* keep customer emails and page addresses out of Sentry reports ([#226](https://github.com/gr8monk3ys/link-flame/issues/226)) ([3f20bd8](https://github.com/gr8monk3ys/link-flame/commit/3f20bd85dd16f376d7df56dacb3449a831e81ac3))
* keep customer emails, gift card codes and private links out of Sentry ([#225](https://github.com/gr8monk3ys/link-flame/issues/225)) ([5607f62](https://github.com/gr8monk3ys/link-flame/commit/5607f62285bc9c01b8b3c203c8897db832db8024))
* keep request bodies, cookies and links' query strings out of Sentry ([#223](https://github.com/gr8monk3ys/link-flame/issues/223)) ([03aff15](https://github.com/gr8monk3ys/link-flame/commit/03aff15de7b2a2e57b69912ca4e169ec4cb18faa))
* keep the values Prisma prints out of Sentry ([#227](https://github.com/gr8monk3ys/link-flame/issues/227)) ([66f8fe5](https://github.com/gr8monk3ys/link-flame/commit/66f8fe552caa9133a5056868875527cf3df97d69))

## [0.8.0](https://github.com/gr8monk3ys/link-flame/compare/v0.7.0...v0.8.0) (2026-12-29)


### Features

* narrated free-guides demo on the homepage, and a header search that finds it ([#207](https://github.com/gr8monk3ys/link-flame/issues/207)) ([7c36041](https://github.com/gr8monk3ys/link-flame/commit/7c360418368dc61a2e4c5889f01f3fdd41b5fabc))


### Bug Fixes

* **auth:** stop in-flight requests from undoing a sign-out ([#220](https://github.com/gr8monk3ys/link-flame/issues/220)) ([6303e6b](https://github.com/gr8monk3ys/link-flame/commit/6303e6b726fbecfeb16b027091ee827df25f9f1c))
* **deps:** move mysql2 and domutils to patched versions in bun.lock ([#216](https://github.com/gr8monk3ys/link-flame/issues/216)) ([e0e09be](https://github.com/gr8monk3ys/link-flame/commit/e0e09be2af92c95ff4bc0c7a60bb0968727cb5c8))
* **proxy:** keep media and documents out of the proxy so sign-out sticks ([#221](https://github.com/gr8monk3ys/link-flame/issues/221)) ([1af7065](https://github.com/gr8monk3ys/link-flame/commit/1af70653710cfed9cfc69fb9fd2b08518a949ec7))

## [0.7.0](https://github.com/gr8monk3ys/link-flame/compare/v0.6.0...v0.7.0) (2026-12-24)


### Features

* **design:** redesign the shop as matchbox labels ([#200](https://github.com/gr8monk3ys/link-flame/issues/200)) ([27dc50c](https://github.com/gr8monk3ys/link-flame/commit/27dc50c161c63fb9370e6016a2b53a01c6fa0db9))
* give the guides away instead of selling them ([#204](https://github.com/gr8monk3ys/link-flame/issues/204)) ([f705a88](https://github.com/gr8monk3ys/link-flame/commit/f705a88cf35272ec80f95a9955305eb92cdfef20))
* recommend tested products on the guide pages ([#205](https://github.com/gr8monk3ys/link-flame/issues/205)) ([1fb1441](https://github.com/gr8monk3ys/link-flame/commit/1fb1441f708c5a610044a7493687955d15b407aa))


### Bug Fixes

* one Stasher price on every page, and the store's dead-end screens ([#197](https://github.com/gr8monk3ys/link-flame/issues/197)) ([3cd5391](https://github.com/gr8monk3ys/link-flame/commit/3cd5391b55656bda18fd4fafa2796654bcc33b80))

## [0.6.0](https://github.com/gr8monk3ys/link-flame/compare/v0.5.0...v0.6.0) (2026-12-12)


### Features

* **home:** show the narrated demo video under the hero ([#195](https://github.com/gr8monk3ys/link-flame/issues/195)) ([8683984](https://github.com/gr8monk3ys/link-flame/commit/868398481a03d95930d4d921fda8a1cf6f1bb8e7))
* **seo:** canonicals on every public page, AI-crawler robots, home JSON-LD, llms.txt ([4b30c6f](https://github.com/gr8monk3ys/link-flame/commit/4b30c6f42526f1a9f5514af3325f895e7be5bd79))
* **seo:** canonicals, AI-crawler robots, home JSON-LD and llms.txt ([#194](https://github.com/gr8monk3ys/link-flame/issues/194)) ([4b30c6f](https://github.com/gr8monk3ys/link-flame/commit/4b30c6f42526f1a9f5514af3325f895e7be5bd79))

## [0.5.0](https://github.com/gr8monk3ys/link-flame/compare/v0.4.1...v0.5.0) (2026-12-10)


### Features

* load Google and Vercel Analytics only after cookie consent ([#188](https://github.com/gr8monk3ys/link-flame/issues/188)) ([8cc56ef](https://github.com/gr8monk3ys/link-flame/commit/8cc56eff59b944d119c7bda6de46e523f04eac19))
* **shop:** add the Shopify switch and the plan for moving the store ([#190](https://github.com/gr8monk3ys/link-flame/issues/190)) ([b4a154f](https://github.com/gr8monk3ys/link-flame/commit/b4a154fadc7483ec808c06d26d8f4d874419499e))

## [0.4.1](https://github.com/gr8monk3ys/link-flame/compare/v0.4.0...v0.4.1) (2026-12-09)


### Bug Fixes

* **stripe:** log why a webhook signature check fails ([#183](https://github.com/gr8monk3ys/link-flame/issues/183)) ([c0a1565](https://github.com/gr8monk3ys/link-flame/commit/c0a15657bd9b88d2c8055081f9ed3cc10f535abe))

## [0.4.0](https://github.com/gr8monk3ys/link-flame/compare/v0.3.0...v0.4.0) (2026-12-08)


### Features

* **health:** report launch gaps and Redis state from /api/health ([#154](https://github.com/gr8monk3ys/link-flame/issues/154)) ([507f603](https://github.com/gr8monk3ys/link-flame/commit/507f6033423dd0875799b847abf0fc69ebda9171))


### Bug Fixes

* **redis:** stop calling Upstash on every request while it is failing ([#173](https://github.com/gr8monk3ys/link-flame/issues/173)) ([a6a9a06](https://github.com/gr8monk3ys/link-flame/commit/a6a9a067b8095965b5cf2b50f7f577d8e05d35cf))
* **stripe:** trim webhook signing secrets before verifying ([#176](https://github.com/gr8monk3ys/link-flame/issues/176)) ([1d9868f](https://github.com/gr8monk3ys/link-flame/commit/1d9868f823582fa8e56997d9ed13efbfa77a565e))


### Performance

* **redis:** cut Upstash commands per request to fit the free tier ([#174](https://github.com/gr8monk3ys/link-flame/issues/174)) ([380ed9e](https://github.com/gr8monk3ys/link-flame/commit/380ed9e768f8128fd52b1f484049e6d280968311))

## [0.3.0](https://github.com/gr8monk3ys/link-flame/compare/v0.2.1...v0.3.0) (2026-11-30)


### Features

* **shop:** launch catalogue of own guides and Printful goods ([#143](https://github.com/gr8monk3ys/link-flame/issues/143)) ([ba6acd5](https://github.com/gr8monk3ys/link-flame/commit/ba6acd51ac5e638c5b59afe3de6de4743fd34ac1))
* **shop:** take the tote and tee off sale, go affiliate-first ([#150](https://github.com/gr8monk3ys/link-flame/issues/150)) ([dd3bc83](https://github.com/gr8monk3ys/link-flame/commit/dd3bc837f9de8e3aed4223fcf158c278b0b8c322))
* **swaps:** free first-count guide and checked swaps ([#148](https://github.com/gr8monk3ys/link-flame/issues/148)) ([1372a88](https://github.com/gr8monk3ys/link-flame/commit/1372a88b1022067bf000243226279a9237a744d3))


### Bug Fixes

* **blog:** return a real 404 for unknown post slugs ([#155](https://github.com/gr8monk3ys/link-flame/issues/155)) ([ae23538](https://github.com/gr8monk3ys/link-flame/commit/ae23538cd63e67d9e79919c62902f0bff0930c79))
* **redis:** surface Upstash errors instead of "res.map is not a function" ([#162](https://github.com/gr8monk3ys/link-flame/issues/162)) ([a726d1b](https://github.com/gr8monk3ys/link-flame/commit/a726d1b53b1c6f63dcac3bc5ec309c12c281a5da))
* **shop:** keep the promises the live shop makes ([#149](https://github.com/gr8monk3ys/link-flame/issues/149)) ([b4a59b9](https://github.com/gr8monk3ys/link-flame/commit/b4a59b994761e9303e46106d06e335bcb89d5ee2))


### Performance

* defer toast host, welcome banner and SW registration ([#151](https://github.com/gr8monk3ys/link-flame/issues/151)) ([01e1b4a](https://github.com/gr8monk3ys/link-flame/commit/01e1b4a8052615348e1bfb3a0a9278f0788cdf47))
* serve the global stylesheet as a link instead of inlining it ([#153](https://github.com/gr8monk3ys/link-flame/issues/153)) ([eec788b](https://github.com/gr8monk3ys/link-flame/commit/eec788b512978b387da76a15a82f1c359749144f))

## [0.2.1](https://github.com/gr8monk3ys/link-flame/compare/v0.2.0...v0.2.1) (2026-11-10)


### Bug Fixes

* **build:** restore the design check and variable fonts lost in the 0.2.0 release ([#126](https://github.com/gr8monk3ys/link-flame/issues/126)) ([2b1ba28](https://github.com/gr8monk3ys/link-flame/commit/2b1ba2806d03ab3fcc23aba1e911a72583f001f5))
* **deps:** bump happy-dom to 21.0.4 ([#139](https://github.com/gr8monk3ys/link-flame/issues/139)) ([99fe261](https://github.com/gr8monk3ys/link-flame/commit/99fe261d0225d008d7c0e5d564e98b30a87f40be))
* **deps:** bump happy-dom to 21.0.4 for GHSA-c8p4-j97h-3vg8 and GHSA-834v-8h66-3h79 ([99fe261](https://github.com/gr8monk3ys/link-flame/commit/99fe261d0225d008d7c0e5d564e98b30a87f40be))
* **deps:** override glob to 14.0.4 (security alert 49) ([#142](https://github.com/gr8monk3ys/link-flame/issues/142)) ([f928aa4](https://github.com/gr8monk3ys/link-flame/commit/f928aa49ab30da27c89c6ad4ab4d55a4e996dc16))
* **deps:** override minimatch to ^11.0.1 under typescript-estree (security alert 51) ([#145](https://github.com/gr8monk3ys/link-flame/issues/145)) ([72b2e55](https://github.com/gr8monk3ys/link-flame/commit/72b2e55a0cee95b34db495c732d767da9852c62f))
* **deps:** override postcss-selector-parser to ^7.1.6 ([#123](https://github.com/gr8monk3ys/link-flame/issues/123)) ([f7f75fc](https://github.com/gr8monk3ys/link-flame/commit/f7f75fc285dc26683e14b5f1a0af27c18f6267cb))

## [0.2.0](https://github.com/gr8monk3ys/link-flame/compare/v0.1.0...v0.2.0) (2026-10-21)


### Features

* **brand:** Link Flame mark, lockups, favicons and app icons ([#116](https://github.com/gr8monk3ys/link-flame/issues/116)) ([742dfb7](https://github.com/gr8monk3ys/link-flame/commit/742dfb7dd3a6ffe14a89b93bd17497a674a09ce6))
* **design:** Stock Ledger notebook tokens, fonts, primitives and enforcement ([#120](https://github.com/gr8monk3ys/link-flame/issues/120)) ([0f2780e](https://github.com/gr8monk3ys/link-flame/commit/0f2780ee6d369b29cbd7b286dad94a2348da2883))


### Bug Fixes

* **forms:** send the CSRF token from the contact and newsletter forms ([#118](https://github.com/gr8monk3ys/link-flame/issues/118)) ([fca371f](https://github.com/gr8monk3ys/link-flame/commit/fca371fccaf204b96e7ad332f51d1071c70e57a3))

## 0.1.0 (2026-10-13)


### Bug Fixes

* Vercel agent-skills audit (react-best-practices + web-design-guidelines) ([#92](https://github.com/gr8monk3ys/link-flame/issues/92)) ([ad311e3](https://github.com/gr8monk3ys/link-flame/commit/ad311e3284185cf8c61df3e8b301f87d35892165))


### Build System

* pin the npm 11 toolchain, add release-please and document CI, releases and conventions ([#114](https://github.com/gr8monk3ys/link-flame/issues/114)) ([da74a39](https://github.com/gr8monk3ys/link-flame/commit/da74a39a6558f5355c6050ec9c92da3936a71512))
