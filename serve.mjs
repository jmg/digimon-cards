// Tiny static server for the built Astro site (./dist), whose only dependency
// is the (optional) Jentry SDK. deploycloud injects $PORT and health-checks
// it; we bind 0.0.0.0:$PORT and serve "/" as index.html (a 200, so the
// default health path passes).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, normalize, extname } from 'node:path';

const ROOT = new URL('./dist/', import.meta.url).pathname;
const PORT = Number(process.env.PORT) || 3000;

// Errors → Jentry, to the project DeployCloud links to the app: every deploy
// injects SENTRY_DSN, SENTRY_ENVIRONMENT and SENTRY_RELEASE. Without
// SENTRY_DSN (locally) or without the SDK the server starts as before. The SDK
// also takes uncaught exceptions: it sends them and waits for them to go out
// (up to 2 s) before the process exits.
let jentry = null;
if (process.env.SENTRY_DSN) {
  try {
    jentry = await import('@jentry/sdk');
    jentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.SENTRY_ENVIRONMENT || 'production',
      release: process.env.SENTRY_RELEASE || undefined,
    });
  } catch (err) {
    jentry = null;
    console.warn(`digimon-cards: no error reporting to Jentry (${err.message})`);
  }
}

// An error the server caught: it goes to the log and to Jentry, with the
// request that caused it.
function report(err, req) {
  console.error(`digimon-cards: ${req.method} ${req.url} failed:`, err);
  if (!jentry) return;
  try {
    jentry.setContext('request', { method: req.method, url: req.url });
    jentry.captureException(err);
  } finally {
    jentry.setContext('request', null);
  }
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

async function resolve(urlPath) {
  // Strip query, decode, block path traversal.
  let p = decodeURIComponent(urlPath.split('?')[0]);
  p = normalize(p).replace(/^(\.\.[/\\])+/, '');
  let file = join(ROOT, p);
  if (!file.startsWith(ROOT)) return null;
  try {
    const s = await stat(file);
    if (s.isDirectory()) file = join(file, 'index.html');
    return file;
  } catch {
    // Astro builds pretty routes as <path>/index.html; try that, else 404.
    try {
      const alt = join(ROOT, p, 'index.html');
      await stat(alt);
      return alt;
    } catch {
      return null;
    }
  }
}

const server = createServer(async (req, res) => {
  try {
    const file = await resolve(req.url || '/');
    if (!file) {
      const notFound = join(ROOT, '404.html');
      try {
        const body = await readFile(notFound);
        res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
        return res.end(body);
      } catch {
        res.writeHead(404, { 'content-type': 'text/plain' });
        return res.end('404 Not Found');
      }
    }
    const body = await readFile(file);
    const type = TYPES[extname(file)] || 'application/octet-stream';
    const immutable = file.includes('/_astro/');
    res.writeHead(200, {
      'content-type': type,
      'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'public, max-age=600',
    });
    res.end(body);
  } catch (err) {
    // A broken %-escape in the URL is the client's mistake, not ours: a 400,
    // not a report (scanners send plenty of them).
    if (err instanceof URIError) {
      res.writeHead(400, { 'content-type': 'text/plain' });
      return res.end('400 Bad Request');
    }
    report(err, req);
    if (res.headersSent) return res.destroy();
    res.writeHead(500, { 'content-type': 'text/plain' });
    res.end('500 Internal Server Error');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`digimon-cards static server listening on :${PORT}`);
});
