import * as Sentry from '@sentry/nextjs'

import { SENTRY_ENABLED, SENTRY_ENV } from './lib/sentry-enabled'
import { sentryPrivacy } from './lib/sentry-privacy'

const dsn = process.env.SENTRY_DSN
const enabled = !!dsn && SENTRY_ENABLED

Sentry.init({
  dsn,
  ...sentryPrivacy,
  tracesSampleRate: 0.1,
  debug: false,
  environment: SENTRY_ENV,
  enabled,
})
