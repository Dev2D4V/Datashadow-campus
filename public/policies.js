// Fictional placement drives. Public rules: safe to cache and ship to every browser.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DataShadowPolicies = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const BRANCHES = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'];

  const DRIVES = [
    { id: 'orbit',   name: 'Orbit Systems',        minCgpa: 8.0, maxBacklogs: 0, branches: ['CSE', 'IT', 'ECE'],            gradYears: [2027] },
    { id: 'nimbus',  name: 'Nimbus Cloudworks',    minCgpa: 7.0, maxBacklogs: 1, branches: ['CSE', 'IT', 'ECE', 'EEE'],     gradYears: [2026, 2027] },
    { id: 'verdant', name: 'Verdant Energy Tech',  minCgpa: 6.5, maxBacklogs: 2, branches: ['ECE', 'EEE', 'MECH', 'CIVIL'], gradYears: [2027, 2028] },
    { id: 'quanta',  name: 'Quanta Analytics',     minCgpa: 7.5, maxBacklogs: 0, branches: ['CSE', 'IT'],                   gradYears: [2027, 2028] }
  ];

  return { BRANCHES, DRIVES };
});
