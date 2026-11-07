// Browser errors → Jentry, DevCloud's own error tracker
// (ba5c529907b1.devcloudsoftware.com), project "digimon-cards" (#81): the same
// project DeployCloud sends the server's errors to. A DSN's public key is
// meant to ship to browsers: it can send events, not read them.
//
// Imported first by every page script, so the SDK is running before any page
// code: from then on every uncaught exception and unhandled rejection is sent,
// with the page it happened on and the browser.
import { init } from '@jentry/sdk';

export const JENTRY_DSN = 'https://90a52eb88f7cda8e5fe3c28f757ec1a1@ba5c529907b1.devcloudsoftware.com/81';

/** Only a production build served from a real domain: Jentry doesn't filter
 *  localhost, and `astro dev` / `astro preview` errors are nobody's but the
 *  developer's. */
export function shouldReport(hostname, prod) {
  if (!prod) return false;
  const host = String(hostname || '').toLowerCase();
  if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) return false;
  if (host === '[::1]' || host === '::1' || host === '0.0.0.0' || /^127\./.test(host)) return false;
  return true;
}

try {
  if (shouldReport(window.location.hostname, import.meta.env.PROD)) {
    init({
      dsn: JENTRY_DSN,
      environment: 'production',
      // The SDK doesn't say which page an error came from; this does.
      beforeSend: (event) => ({
        ...event,
        request: {
          ...event.request,
          url: window.location.href,
          headers: { ...(event.request && event.request.headers), 'User-Agent': navigator.userAgent },
        },
      }),
    });
  }
} catch {
  /* reporting must never be what breaks the page */
}
