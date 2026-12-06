const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createServer } = require('../server/server.js');

let server, base;
test.before(async () => {
  server = createServer();
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + server.address().port;
});
test.after(() => server.close());

const post = (body, headers = { 'Content-Type': 'application/json' }) =>
  fetch(base + '/api/slots', { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) });

test('POST /api/slots {"drive":"orbit"} -> 200 with seats', async () => {
  const res = await post({ drive: 'orbit' });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).totalRemaining, 12);
});
test('Fully booked drive over HTTP', async () => {
  const j = await (await post({ drive: 'quanta' })).json();
  assert.equal(j.status, 'fully_booked');
});
test('Extra field -> 400', async () => assert.equal((await post({ drive: 'orbit', cgpa: 9 })).status, 400));
test('Unknown drive -> 400', async () => assert.equal((await post({ drive: 'zzz' })).status, 400));
test('Invalid JSON -> 400', async () => assert.equal((await post('{bad')).status, 400));
test('Wrong content type -> 415', async () => assert.equal((await post('{"drive":"orbit"}', { 'Content-Type': 'text/plain' })).status, 415));
test('GET /api/slots -> 405', async () => assert.equal((await fetch(base + '/api/slots')).status, 405));
test('Oversized body -> rejected', async () => {
  const response = await post({ drive: 'orbit', pad: 'x'.repeat(5000) });
  assert.equal(response.status, 413);
});
test('Static app loads and path traversal is blocked', async () => {
  const home = await fetch(base + '/');
  assert.equal(home.status, 200);
  assert.match(await home.text(), /DataShadow Campus/);
  const bad = await fetch(base + '/%2e%2e/package.json');
  assert.ok([403, 404].includes(bad.status));
});

test('Privacy static check: no persistent storage / URL / cookie use in app code', () => {
  const banned = /localStorage|sessionStorage|indexedDB|document\.cookie|location\.(search|hash)|history\.(push|replace)State|sendBeacon|XMLHttpRequest|WebSocket/;
  for (const f of ['app.js', 'matcher.js', 'policies.js', 'receipt.js']) {
    assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8'), banned, f);
  }
});
test('Privacy static check: fetch is only called inside lookup()', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
  assert.equal((src.match(/\bfetch\(/g) || []).length, 1);
});

test('JSON-like media type is rejected', async () => {
  assert.equal((await post({ drive: 'orbit' }, { 'Content-Type': 'application/jsonx' })).status, 415);
});
test('JSON with charset is supported', async () => {
  assert.equal((await post({ drive: 'orbit' }, { 'Content-Type': 'Application/JSON; charset=utf-8' })).status, 200);
});

test('public timetable gives one earliest open session per available drive in chronological order',async()=>{
  const res=await fetch(base+'/api/availability');
  assert.equal(res.status,200);
  const {earliest}=await res.json();
  assert.deepEqual(earliest.map(row=>row.id),['ORB-2','NIM-1','VER-1']);
  assert.equal(earliest[0].remaining,6);
  assert.equal((await fetch(base+'/api/availability?role=Backend')).status,400);
  assert.equal((await fetch(base+'/api/availability',{method:'POST'})).status,405);
});
