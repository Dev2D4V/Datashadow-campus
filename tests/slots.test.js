const test = require('node:test');
const assert = require('node:assert/strict');
const { computeSlots, validateSlotRequest } = require('../server/slots.js');
const { buildLookupRequest } = require('../public/receipt.js');

test('Orbit remaining seats = 0 + 6 + 6 = 12', () => assert.equal(computeSlots('orbit').totalRemaining, 12));
test('Orbit earliest skips the fully booked first session', () => assert.equal(computeSlots('orbit').earliestAvailable.id, 'ORB-2'));
test('Nimbus earliest is computed by time, not array order', () => {
  const r = computeSlots('nimbus');
  assert.equal(r.totalRemaining, 23);
  assert.equal(r.earliestAvailable.id, 'NIM-1');
});
test('Fully booked drive: 0 seats, no earliest session', () => {
  const r = computeSlots('quanta');
  assert.equal(r.totalRemaining, 0);
  assert.equal(r.status, 'fully_booked');
  assert.equal(r.earliestAvailable, null);
});
test('Response is labelled sample data', () => assert.match(computeSlots('verdant').dataLabel, /SAMPLE DATA/));
test('Valid request accepted', () => assert.deepEqual(validateSlotRequest({ drive: 'orbit' }), { ok: true, drive: 'orbit' }));
test('Extra fields rejected (including academic fields)', () => {
  assert.equal(validateSlotRequest({ drive: 'orbit', cgpa: 8 }).ok, false);
  assert.equal(validateSlotRequest({ drive: 'orbit', extra: 1 }).ok, false);
});
test('Unknown, missing, wrong-type and prototype-name IDs rejected', () => {
  [{ drive: 'nope' }, {}, { drive: 5 }, { drive: '__proto__' }, { drive: 'constructor' }, { cgpa: 8 }, null, [], 'orbit']
    .forEach(b => assert.equal(validateSlotRequest(b).ok, false, JSON.stringify(b)));
});
test('Receipt body: same string, correct UTF-8 bytes, 0 academic fields', () => {
  const r = buildLookupRequest('orbit');
  assert.equal(r.body, '{"drive":"orbit"}');
  assert.equal(r.bytes, Buffer.byteLength(r.body, 'utf8'));
  assert.equal(r.academicFieldsIncluded, 0);
});
