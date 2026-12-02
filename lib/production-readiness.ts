type Env = Record<string, string | undefined>

const EMAIL_VARS = ['RESEND_API_KEY', 'EMAIL_FROM', 'NEXT_PUBLIC_SUPPORT_EMAIL'] as const

export function getStripeMode(env: Env = process.env): 'live' | 'test' | 'missing' {
  const key = env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim()
  if (!key) return 'missing'
  return key.startsWith('pk_test_') ? 'test' : 'live'
}

export function getMissingEmailVars(env: Env = process.env): string[] {
  return EMAIL_VARS.filter((name) => !env[name]?.trim())
}

/**
 * What stops a production deploy from taking money and confirming orders.
 * Returns variable names with the problem, never their values.
 * Gated on VERCEL_ENV (not NODE_ENV) for the reason given in lib/sentry-enabled.ts.
 */
export function getProductionReadinessIssues(env: Env = process.env): string[] {
  if (env.VERCEL_ENV !== 'production') return []

  const issues: string[] = []
  const stripeMode = getStripeMode(env)
  if (stripeMode === 'missing') issues.push('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is missing')
  if (stripeMode === 'test') issues.push('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is a test-mode key')

  for (const name of getMissingEmailVars(env)) issues.push(`${name} is missing`)
  return issues
}
