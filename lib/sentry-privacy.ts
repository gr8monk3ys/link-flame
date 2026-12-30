import type { BrowserOptions, Event } from '@sentry/nextjs'

const isAddress = /^(https?:\/)?\//
/** Download links, gift card codes and shared wishlists are the secret itself. Route names like `/[token]` stay. */
const hideSecretPaths = (text: string) =>
  text.replace(/\/(downloads|gift-cards|shared)\/(?![[:])[^/?#\s]+/g, '/$1/[hidden]')
const cleanAddress = (address: string) => hideSecretPaths(address).split(/[?#]/)[0]

/** Cleans every address. Sign-in links keep their token in the query string. */
function cleanData(data: Record<string, unknown> = {}) {
  for (const [key, value] of Object.entries(data)) {
    // Sentry also copies `[token]` out of a page address into its own field.
    if (/\.(query|fragment)$|^(params|url\.path\.parameter)\./.test(key)) delete data[key]
    else if (typeof value === 'string' && isAddress.test(value)) data[key] = cleanAddress(value)
  }
}

/** Prisma's error text prints every value it was given. Keeps the call and the reason. */
const withoutValues = (text: string) =>
  text.replace(/(Invalid `[^`]+` invocation)[\s\S]*\n\n/g, '$1: ')

const isScript = /^[^?#]*\.[cm]?[jt]sx?([?#]|$)/
/** An error in a script written into the page has the page address as its file name. */
function cleanFrames(event: Pick<Event, 'exception'>) {
  for (const { stacktrace } of event.exception?.values ?? []) {
    for (const frame of stacktrace?.frames ?? []) {
      const { filename, abs_path } = frame
      if (filename && !isScript.test(filename)) frame.filename = cleanAddress(filename)
      if (abs_path && !isScript.test(abs_path)) frame.abs_path = cleanAddress(abs_path)
    }
  }
}

function cleanEvent(event: Pick<Event, 'request' | 'contexts' | 'exception' | 'transaction'>) {
  cleanFrames(event)
  event.exception?.values?.forEach((error) => {
    error.value &&= withoutValues(error.value)
  })
  // The full address of the page that failed
  cleanData(event.contexts?.nextjs)
  if (event.transaction) event.transaction = hideSecretPaths(event.transaction)
  const { request } = event
  if (!request) return
  // Sentry 10 sends incoming bodies whatever `httpBodies` says.
  delete request.data
  if (request.url) request.url = cleanAddress(request.url)
  for (const name of Object.keys(request.headers ?? {})) {
    if (name.toLowerCase() !== 'user-agent') delete request.headers?.[name]
  }
}

/**
 * Limits what Sentry gets about a request to its method and path, plus the
 * browser name in reports from the browser. Spread into every `Sentry.init`.
 */
export const sentryPrivacy = {
  // Name every category. Setting `dataCollection` at all switches the ones left
  // out to "collect".
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    httpBodies: [],
    urlQueryParams: false,
    genAI: { inputs: false, outputs: false },
    databaseQueryData: false,
    stackFrameVariables: false,
  } satisfies Required<
    Omit<
      NonNullable<BrowserOptions['dataCollection']>,
      'queryParams' | 'graphQL' | 'frameContextLines'
    >
  >,
  beforeSend(event) {
    cleanEvent(event)
    return event
  },
  beforeSendTransaction(event) {
    cleanEvent(event)
    cleanData(event.contexts?.trace?.data)
    event.spans?.forEach((span) => {
      cleanData(span.data)
      // Some steps are named after an address, such as "GET /picks?ticket=..."
      span.description &&= hideSecretPaths(
        span.description.replace(/(\/[^\s?#]*)[?#]\S*/g, '$1')
      )
    })
    return event
  },
  beforeBreadcrumb(breadcrumb) {
    cleanData(breadcrumb.data)
    breadcrumb.message &&= withoutValues(breadcrumb.message)
    // Log lines: the message already holds the same text.
    delete breadcrumb.data?.arguments
    return breadcrumb
  },
} satisfies BrowserOptions
