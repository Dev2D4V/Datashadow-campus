const test = require('node:test');
const assert = require('node:assert/strict');
const { DRIVES } = require('../public/policies.js');
const { validateProfile, evaluateDrive } = require('../public/matcher.js');

const orbit = DRIVES.find(d => d.id === 'orbit');
const check = (o) => {
  const v = validateProfile({ cgpa: '8.00', branch: 'CSE', backlogs: '0', year: '2027', ...o });
  assert.ok(v.valid, JSON.stringify(v.errors));
  return evaluateDrive(v.profile, orbit);
};

test('Orbit: CSE 2027, 0 backlogs misses at 7.99', () => {
  const r = check({ cgpa: '7.99' });
  assert.equal(r.eligible, false);
  assert.deepEqual(r.failed, ['CGPA']);
});
test('Orbit: qualifies at exactly 8.00', () => assert.equal(check({ cgpa: '8.00' }).eligible, true));
test('Orbit: qualifies above cutoff (9.5)', () => assert.equal(check({ cgpa: '9.5' }).eligible, true));
test('Orbit: branch failure only', () => assert.deepEqual(check({ branch: 'MECH' }).failed, ['Branch']));
test('Orbit: backlog failure only', () => assert.deepEqual(check({ backlogs: '1' }).failed, ['Active backlogs']));
test('Orbit: graduation year failure only', () => assert.deepEqual(check({ year: '2026' }).failed, ['Graduation year']));
test('All failed rules are reported together (no early exit)', () => {
  assert.deepEqual(check({ cgpa: '5', branch: 'CIVIL', backlogs: '3', year: '2030' }).failed,
    ['CGPA', 'Active backlogs', 'Branch', 'Graduation year']);
});
test('There are four drives, each with 4 rules explained', () => {
  assert.equal(DRIVES.length, 4);
  const v = validateProfile({ cgpa: '7', branch: 'IT', backlogs: '0', year: '2027' });
  DRIVES.forEach(d => assert.equal(evaluateDrive(v.profile, d).rules.length, 4));
});
test('Validation rejects bad input', () => {
  const bad = [{ cgpa: '10.01' }, { cgpa: '-1' }, { cgpa: 'abc' }, { cgpa: '' }, { cgpa: '8.005' },
    { backlogs: '-1' }, { backlogs: '1.5' }, { backlogs: '' }, { year: '27' }, { year: '1999' }, { branch: 'XYZ' }];
  bad.forEach(o => assert.equal(validateProfile({ cgpa: '8', branch: 'CSE', backlogs: '0', year: '2027', ...o }).valid, false, JSON.stringify(o)));
});
test('Validation accepts boundaries 0.00 and 10.00', () => {
  assert.ok(validateProfile({ cgpa: '0.00', branch: 'CSE', backlogs: '0', year: '2027' }).valid);
  assert.ok(validateProfile({ cgpa: '10.00', branch: 'CSE', backlogs: '0', year: '2027' }).valid);
});
