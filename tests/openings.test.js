const test = require('node:test');
const assert = require('node:assert/strict');
const { DRIVES } = require('../public/policies');
const { matchingOpenings } = require('../public/matcher');
const find = (role, specialty, skill) => DRIVES.flatMap(d => matchingOpenings(d,role,specialty,skill));
test('unfiltered directory includes eight sample openings',()=>assert.equal(find().length,8));
test('role can span multiple drives; specialty and skill narrow it',()=>{
  assert.equal(find('Backend Developer').length,2);
  assert.deepEqual(find('Backend Developer','API development','Node.js'),[DRIVES[0].openings[0]]);
});
test('criteria must match one opening, including when roles share a drive',()=>{
  assert.deepEqual(find('Backend Developer','Web applications','React'),[]);
  assert.equal(find('Data Analyst','','SQL').length,2);
});
