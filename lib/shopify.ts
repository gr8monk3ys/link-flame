/**
 * The switch that hands the store to Shopify while this site keeps the
 * content (docs/SHOPIFY_MIGRATION.md). Off while NEXT_PUBLIC_SHOPIFY_STORE_URL
 * is unset: every function returns null and the site sells as before.
 */

/** Live product ids (sitemap, 2026-12-10) → their Shopify handles, so old links keep their search ranking. */
const LIVE_PRODUCT_HANDLES: Record<string, string> = {
  cmwa6r1ah0000ax2g2kugf9ct: 'the-waste-audit-workbook',
  cmwa6r1in0001ax2gu07xarto: 'the-one-swap-kitchen',
  cmwa6r1nt0002ax2g99s04gnu: 'the-plastic-free-bathroom-field-guide',
  cmwa6r1sm0003ax2gq4hry640: 'the-swap-starter-set',
}

const CATALOGUE = ['/products', '/collections', '/bundles', '/imperfect', '/gift-cards', '/wishlists']
const CART = ['/cart', '/checkout']
const ORDERS = ['/order-confirmation', '/account/orders']

export function shopifyStoreUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_SHOPIFY_STORE_URL
}

/** Shopify's handle for a product title (the handles table in docs/SHOPIFY_MIGRATION.md). */
export function shopifyHandle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function under(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

/** Where a store path now lives on Shopify, or null to serve it here. */
export function shopifyRedirect(pathname: string, store: string | undefined): string | null {
  if (!store) return null
  const base = store.replace(/\/+$/, '')
  const product = /^\/products\/([^/]+)$/.exec(pathname)?.[1]
  if (product) {
    const handle = LIVE_PRODUCT_HANDLES[product]
    return handle ? `${base}/products/${handle}` : `${base}/collections/all`
  }
  if (under(pathname, CART)) return `${base}/cart`
  if (under(pathname, ORDERS)) return `${base}/account`
  if (under(pathname, CATALOGUE)) return `${base}/collections/all`
  return null
}

/** The product's page on Shopify, or null while the switch is off. */
export function shopifyProductUrl(title: string, store: string | undefined): string | null {
  return store ? `${store.replace(/\/+$/, '')}/products/${shopifyHandle(title)}` : null
}
