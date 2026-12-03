// Plain Node.js server: serves /public and exposes POST /api/slots. No dependencies, no API keys.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { validateSlotRequest, computeSlots } = require('./slots.js');

const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
               '.css': 'text/css; charset=utf-8', '.json': 'application/json' };
const MAX_BODY = 1024;

function send(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function handleSlots(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
  if ((req.headers['content-type'] || '').split(';')[0].trim().toLowerCase() !== 'application/json') return send(res, 415, { error: 'Content-Type must be application/json.' });
  let size = 0; const chunks = [];
  req.on('data', function (c) {
    if (res.writableEnded) return;
    size += c.length;
    if (size > MAX_BODY) { send(res, 413, { error: 'Body too large.' }); return; }
    chunks.push(c);
  });
  req.on('end', function () {
    if (res.writableEnded) return;
    let body; try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (e) { return send(res, 400, { error: 'Invalid JSON.' }); }
    const v = validateSlotRequest(body);
    if (!v.ok) return send(res, 400, { error: v.error });
    send(res, 200, computeSlots(v.drive));      // note: nothing about the student is logged
  });
}

function serveStatic(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch (e) { res.writeHead(400); return res.end(); }
  if (p === '/') p = '/index.html';
  const file = path.resolve(PUBLIC_DIR, '.' + p);
  if (!file.startsWith(PUBLIC_DIR + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }  // block ../ tricks
  fs.readFile(file, function (err, data) {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'Content-Security-Policy': "default-src 'self'; connect-src 'self'; frame-ancestors 'none'" });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}

function createServer() {
  return http.createServer(function (req, res) {
    let pathname;
    try { pathname = new URL(req.url, 'http://localhost').pathname; }
    catch { return send(res, 400, { error: 'Invalid request URL.' }); }
    if (pathname === '/api/slots') return handleSlots(req, res);
    if (pathname.startsWith('/api/')) return send(res, 404, { error: 'Unknown API route.' });
    serveStatic(req, res);
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, '127.0.0.1', function () {
    console.log('DataShadow Campus running at http://localhost:' + port);
  });
}
module.exports = { createServer };
