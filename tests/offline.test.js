const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

test('offline shell uses only declared public assets and preserves unrelated caches', async () => {
  const origin = 'https://example.test';
  const handlers = {};
  const saved = new Map();
  const deleted = [];
  const store = {
    async addAll(paths) {
      for (const url of paths) {
        const file = url === '/practice' ? '../views/workspace.html' : url.slice(1);
        saved.set(origin + url, fs.readFileSync(path.join(__dirname, '../public', file), 'utf8'));
      }
    },
    async match(req) { return saved.get(typeof req === 'string' ? origin + req : req.url); }
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../public/sw.js'), 'utf8'), {
    self: { location: { origin }, addEventListener: (name, fn) => handlers[name] = fn,
      skipWaiting() {}, clients: { claim() {} } },
    URL, Promise, async fetch() { throw Error('offline'); }, caches: {
      open: async () => store, keys: async () => ['other-app', 'datashadow-shell-v2', 'datashadow-shell-v5'],
      delete: async key => deleted.push(key)
    }
  });
  for (const phase of ['install','activate']) {
    let work;
    handlers[phase]({waitUntil(promise) { work = promise; }});
    await work;
  }
  assert.deepEqual(deleted, ['datashadow-shell-v2']);
  function dispatch(url, method = 'GET') {
    let result;
    handlers.fetch({request: {url: origin + url, method}, respondWith(p) { result = p; }});
    return result;
  }
  assert.match(await dispatch('/practice'), /DataShadow Campus/);
  assert.match(await dispatch('/policies.js'), /Orbit/);
  assert.match(await dispatch('/workspace'), /DataShadow Campus/);
  for (const url of ['/','/coordinator','/api/inventory','/api/login','/api/slots','/another-app','/?drive=orbit']) assert.equal(dispatch(url), undefined);
  assert.equal(dispatch('/api/slots','POST'), undefined);
});
