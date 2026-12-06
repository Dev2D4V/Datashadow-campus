const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { computeSlots, validateSlotRequest } = require('./slots');
const { openDatabase, databasePath } = require('./db');
const { authenticate, session, logout } = require('./auth');
const root = path.join(__dirname, '..');
const mime = { '.js':'text/javascript', '.css':'text/css', '.html':'text/html' };
const publicDir = path.join(root, 'public');
const workspace = fs.readFileSync(path.join(root,'views/workspace.html'),'utf8');
function reply(res, status, data, type = 'application/json') {
  res.writeHead(status, {'Content-Type': type + '; charset=utf-8'});
  res.end(type === 'application/json' ? JSON.stringify(data) : data);
}
function problem(status, message) { return Object.assign(new Error(message),{status}); }
function redirect(res, url) { res.writeHead(303,{Location:url}); res.end(); }
async function readBody(req) {
  if ((req.headers['content-type'] || '').split(';')[0].trim().toLowerCase() !== 'application/json')
    throw problem(415,'Use application/json.');
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1024) throw problem(413,'Request too large.');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString()); }
  catch { throw problem(400,'Invalid JSON.'); }
}
function createServer(options = {}) {
  const db = openDatabase(options.database || ':memory:');
  const attempts = new Map();
  const server = http.createServer(async (req,res) => {
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
    try {
      const route = new URL(req.url,'http://localhost').pathname;
      if (route === '/api/availability') {
        if (req.method !== 'GET') throw problem(405,'Use GET.');
        if (req.url.includes('?')) throw problem(400,'This endpoint accepts no parameters.');
        // One SQLite read provides a consistent snapshot across all sample drives.
        const rows = db.prepare(`
          SELECT drive, id, start, capacity - booked AS remaining
          FROM inventory WHERE booked < capacity ORDER BY datetime(start), drive, id
        `).all();
        const seen = new Set();
        const earliest = rows.filter(row => {
          if (seen.has(row.drive)) return false;
          seen.add(row.drive);
          return true;
        });
        return reply(res,200,{ earliest });
      }
      if (route === '/api/slots') {
        if (req.method !== 'POST') throw problem(405,'Use POST.');
        const valid = validateSlotRequest(await readBody(req));
        if (!valid.ok) throw problem(400,valid.error);
        const rows = db.prepare('SELECT id,start,capacity,booked FROM inventory WHERE drive=?').all(valid.drive);
        return reply(res,200,computeSlots(valid.drive,rows));
      }
      if (req.method === 'POST') {
        if (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)
          throw problem(403,'Origin mismatch.');
        if (route === '/api/logout') {
          await readBody(req);
          logout(req,res,db); return reply(res,200,{ok:true});
        }
        if (['/api/login','/api/register'].includes(route)) {
          const now = Date.now();
          for (const [key,value] of attempts) if (value.until <= now) attempts.delete(key);
          const ip = req.socket.remoteAddress;
          const limit = attempts.get(ip) || {count:0,until:now+600000};
          if (limit.count >= 24) throw problem(429,'Too many attempts. Try again in ten minutes.');
          attempts.set(ip,limit); limit.count++;
          const [status,message] = await authenticate(route.slice(5),await readBody(req),req,res,db);
          return reply(res,status,{message});
        }
      }
      if (route === '/api/inventory' || route === '/coordinator') {
        if (session(req,db)?.role !== 'coordinator') throw problem(403,'Coordinator access required.');
        if (route === '/api/inventory' && req.method === 'GET')
          return reply(res,200,db.prepare('SELECT * FROM inventory ORDER BY start,id').all());
        if (route === '/api/inventory' && req.method === 'POST') {
          const body = await readBody(req);
          if (!body || typeof body.id !== 'string' || ![body.capacity,body.booked,body.version].every(Number.isSafeInteger) ||
              body.capacity < 0 || body.capacity > 100000 || body.booked < 0 || body.booked > body.capacity)
            throw problem(400,'Booked seats must be between zero and capacity.');
          const result = db.prepare('UPDATE inventory SET capacity=?,booked=?,version=version+1 WHERE id=? AND version=?').run(body.capacity,body.booked,body.id,body.version);
          if (!result.changes) throw problem(409,'Session changed. Reload inventory before saving.');
          return reply(res,200,{ok:true});
        }
        if (route === '/coordinator' && req.method === 'GET')
          return reply(res,200,fs.readFileSync(path.join(root,'views/coordinator.html'),'utf8'),'text/html');
        throw problem(405,'Method unavailable.');
      }
      if (!['GET','HEAD'].includes(req.method)) throw problem(405,'Method unavailable.');
      if (route === '/workspace' || route === '/practice') {
        const guest = route === '/practice';
        const account = guest ? null : session(req,db);
        if (!guest && !account) return redirect(res,'/');
        const staff = account?.role === 'coordinator' ? '<a href="/coordinator">Inventory</a>' : '';
        const exit = guest ? '<a href="/">Sign in</a>' : '<button class="nav-action" id="logout">Sign out</button>';
        return reply(res,200,workspace.replace('<!--ACCOUNT-->',staff+exit).replace('<!--MODE-->',guest?'Guest workspace':'Student workspace'),'text/html');
      }
      if (route === '/' && session(req,db)) return redirect(res,'/workspace');
      const name = route === '/' ? 'index.html' : route.slice(1);
      if (!/^[\w.-]+$/.test(name) || !Object.hasOwn(mime,path.extname(name))) throw problem(404,'Page unavailable.');
      const file = path.join(publicDir,name);
      if (!fs.existsSync(file)) throw problem(404,'Page unavailable.');
      return reply(res,200,fs.readFileSync(file),mime[path.extname(file)]);
    } catch (err) {
      if (!err.status) console.error('Request failed:',err.code || err.name);
      reply(res,err.status || 500,{error:err.status ? err.message : 'Request failed.'});
    }
  });
  server.on('close',()=>db.close());
  return server;
}
if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '127.0.0.1';
  createServer({database:databasePath()}).listen(port,host,()=>console.log('DataShadow Campus running at http://'+host+':'+port));
}
module.exports = { createServer };
