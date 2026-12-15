// Server lokal Lentera: menyajikan file statis desain + endpoint POST /api/analyze (Gemini)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeImage } from './lib/gemini.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));

// Baca .env.local / .env tanpa dependensi tambahan
for (const name of ['.env.local', '.env']) {
  const file = path.join(root, name);
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const apiKey = process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.startsWith('PASTE_') ? process.env.GEMINI_API_KEY : '';
const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const port = Number(process.env.PORT) || 5173;

const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.json': 'application/json' };
const blocked = /^\/(lib|api|node_modules)\/|^\/(server\.mjs|package(-lock)?\.json|\.env.*)$/;

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > 15 * 1024 * 1024) { reject(new Error('Ukuran permintaan terlalu besar.')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}
function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

http.createServer(async (req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (urlPath === '/api/analyze') {
    if (req.method !== 'POST') return send(res, 405, { error: 'Metode tidak didukung. Gunakan POST.' });
    try {
      const { mode, image } = await readBody(req);
      const { status, body } = await analyzeImage({ mode, image, apiKey, modelName });
      return send(res, status, body);
    } catch (e) {
      return send(res, 400, { error: e instanceof Error ? e.message : 'Permintaan tidak valid.' });
    }
  }
  if (blocked.test(urlPath)) { res.writeHead(404); return res.end('Not found'); }
  let file = path.join(root, urlPath === '/' ? 'index.html' : urlPath);
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': mime[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(port, () => {
  console.log(`Lentera berjalan di http://localhost:${port}`);
  console.log(apiKey ? `Gemini aktif (model ${modelName}).` : 'PERINGATAN: GEMINI_API_KEY belum diisi di .env.local — Hitung Uang / Cek Rambu / Baca Tulisan belum bisa dipakai.');
});
