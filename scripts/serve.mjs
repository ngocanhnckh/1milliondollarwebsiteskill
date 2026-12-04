#!/usr/bin/env node
// Tiny static server for previews and QA: node serve.mjs [root=dist] [port=8080]
// Serves /path/ as /path/index.html and /path as /path.html. Unknown paths get 404.html if present. No caching.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'dist');
const port = +process.argv[3] || 8080;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4', '.webm': 'video/webm', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.md': 'text/markdown; charset=utf-8', '.bin': 'application/octet-stream', '.glb': 'model/gltf-binary' };

const resolve = p => {
  const f = path.join(root, decodeURIComponent(p.split('?')[0]));
  if (!f.startsWith(root)) return null;
  for (const c of [f, path.join(f, 'index.html'), f + '.html']) { try { if (fs.statSync(c).isFile()) return c; } catch {} }
  return null;
};

http.createServer((req, res) => {
  const f = resolve(req.url);
  const send = (code, file) => { res.writeHead(code, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(file).pipe(res); };
  if (f) return send(200, f);
  const nf = path.join(root, '404.html');
  if (fs.existsSync(nf)) return send(404, nf);
  res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('404');
}).listen(port, () => console.log(`serving ${root} on http://localhost:${port}`));
