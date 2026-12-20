import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, 'public');
const indexPath = path.join(publicDir, 'index.html');
const port = Number(process.env.PORT) || 3000;
const host = '0.0.0.0';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

const server = http.createServer(async (req, res) => {
  try {
    const requestUrl = new URL(req.url || '/', `http://${host}:${port}`);
    const pathname = decodeURIComponent(requestUrl.pathname);

    if (pathname === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const resolvedPath = path.resolve(publicDir, relativePath);

    if (resolvedPath.startsWith(publicDir + path.sep) || resolvedPath === indexPath) {
      try {
        const stat = await fs.stat(resolvedPath);
        if (stat.isFile()) {
          const ext = path.extname(resolvedPath).toLowerCase();
          const contentType = mimeTypes[ext] || 'application/octet-stream';
          const content = await fs.readFile(resolvedPath);
          res.writeHead(200, { 'Content-Type': contentType });
          res.end(content);
          return;
        }
      } catch {
        // Fall through to index.html for unknown routes
      }
    }

    const html = await fs.readFile(indexPath);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } catch {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Internal server error');
  }
});

server.listen(port, host, () => {
  console.log(`IslandLink server listening on http://${host}:${port}`);
});
