// Tiny zero-dependency static server for the built Astro site (./dist).
// deploycloud injects $PORT and health-checks it; we bind 0.0.0.0:$PORT and
// serve "/" as index.html (a 200, so the default health path passes).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, normalize, extname } from 'node:path';

const ROOT = new URL('./dist/', import.meta.url).pathname;
const PORT = Number(process.env.PORT) || 3000;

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
    res.writeHead(500, { 'content-type': 'text/plain' });
    res.end('500 Internal Server Error');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`digimon-cards static server listening on :${PORT}`);
});
