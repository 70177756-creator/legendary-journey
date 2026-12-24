const http = require('http');
const fs = require('fs');
const path = require('path');
const { createGzip } = require('zlib');

// Load .env variables if present (zero external dependencies)
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx !== -1) {
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      if (!(key in process.env)) process.env[key] = val;
    }
  }
}

const profileHandler = require('../api/profile');
const contactHandler = require('../api/contact');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.glb': 'model/gltf-binary',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8'
};

const server = http.createServer((req, res) => {
  let parsedUrl, pathname;
  try {
    parsedUrl = new URL(req.url, 'http://localhost');
    pathname = decodeURIComponent(parsedUrl.pathname);
    if (pathname.includes('\0')) throw Error();
  } catch {
    res.writeHead(400);
    return res.end('Bad request');
  }

  if (pathname === '/api/profile') return profileHandler(req, res);
  if (pathname === '/api/contact') return contactHandler(req, res);

  if (pathname === '/') pathname = '/index.html';
  if (/^\/(cv|resume)\/$/.test(pathname)) pathname = pathname.slice(0,-1);

  let filePath = path.normalize(path.join(PUBLIC_DIR, pathname));
  if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('Forbidden');
  }

  if (!fs.existsSync(filePath) && fs.existsSync(`${filePath}.html`)) {
    filePath = `${filePath}.html`;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404 Not Found');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const headers = { 'Content-Type': contentType };
    if (ext === '.pdf' && parsedUrl.searchParams.get('download') === '1') {
      headers['Content-Disposition'] = 'attachment; filename="' + path.basename(filePath) + '"';
    }

    const compressible = ['.js', '.css', '.html', '.glb', '.svg', '.xml'].includes(ext);
    const gzip = compressible && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    if (compressible) headers.Vary = 'Accept-Encoding';
    if (gzip) headers['Content-Encoding'] = 'gzip';
    else headers['Content-Length'] = stats.size;
    res.writeHead(200, headers);
    if (req.method === 'HEAD') return res.end();
    const stream = fs.createReadStream(filePath);
    (gzip ? stream.pipe(createGzip()) : stream).pipe(res);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Muhammad Saim Portfolio running at http://127.0.0.1:${PORT}`);
});
