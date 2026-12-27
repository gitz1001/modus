// Local preview with the same headers as vercel.json: node tools/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = process.env.ROOT || fileURLToPath(new URL('../public', import.meta.url));
const rules = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url))).headers;
const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.json': 'application/json' };
const port = +process.argv[2] || 4173;
createServer(async (req, res) => {
  const path = normalize(new URL(req.url, 'http://x').pathname).replaceAll('\\', '/');
  for (const r of rules) if (new RegExp('^' + r.source + '$').test(path)) for (const h of r.headers) res.setHeader(h.key, h.value);
  const file = path === '/' ? '/index.html' : path;
  try { const body = await readFile(join(root, file)); res.setHeader('Content-Type', type[extname(file)] || 'application/octet-stream'); res.end(body); }
  catch { res.statusCode = 404; res.end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
