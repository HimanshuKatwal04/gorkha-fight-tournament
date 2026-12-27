import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(root, 'public');
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml' };

const server = http.createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type':'application/json; charset=utf-8' });
    return res.end(JSON.stringify({ error:'Method not allowed.' }));
  }
  
  try {
    const url = new URL(req.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    const target = path.resolve(publicDir, '.' + (pathname === '/' ? '/index.html' : pathname));
    
    if (!target.startsWith(publicDir + path.sep)) {
      res.writeHead(404, { 'Content-Type':'application/json; charset=utf-8' });
      return res.end(JSON.stringify({ error:'Not found.' }));
    }
    
    const content = await readFile(target);
    res.writeHead(200, { 'Content-Type':types[path.extname(target)] || 'application/octet-stream' });
    res.end(req.method === 'HEAD' ? undefined : content);
  } catch {
    res.writeHead(404, { 'Content-Type':'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error:'Not found.' }));
  }
});

const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || '0.0.0.0';
server.listen(port, host, () => console.log('Tournament site running on ' + (process.env.RENDER ? 'Render' : process.env.RAILWAY_ENVIRONMENT ? 'Railway' : 'http://localhost:' + port)));
