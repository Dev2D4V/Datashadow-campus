// Local matching engine. Runs ONLY in the browser (and in Node tests). Never sends anything.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./policies.js'));
  else root.DataShadowMatcher = factory(root.DataShadowPolicies);
})(typeof self !== 'undefined' ? self : this, function (Policies) {
  const MIN_YEAR = 2024, MAX_YEAR = 2032;

  // Validate raw strings from the form. Returns {valid, errors, profile}.
  function validateProfile(raw) {
    const errors = {};
    const cgpaText = String(raw.cgpa == null ? '' : raw.cgpa).trim();
    let cgpa = null;
    if (!/^\d{1,2}(\.\d{1,2})?$/.test(cgpaText) || Number(cgpaText) > 10) {
      errors.cgpa = 'Enter a CGPA from 0.00 to 10.00 (up to 2 decimals).';
    } else cgpa = Number(cgpaText);

    const branch = String(raw.branch || '');
    if (!Policies.BRANCHES.includes(branch)) errors.branch = 'Choose a branch from the list.';

    const blText = String(raw.backlogs == null ? '' : raw.backlogs).trim();
    let backlogs = null;
    if (!/^\d+$/.test(blText) || !Number.isSafeInteger(Number(blText))) {
      errors.backlogs = 'Enter active backlogs as a whole number, 0 or more.';
    } else backlogs = Number(blText);

    const yText = String(raw.year == null ? '' : raw.year).trim();
    let year = null;
    if (!/^\d{4}$/.test(yText) || Number(yText) < MIN_YEAR || Number(yText) > MAX_YEAR) {
      errors.year = 'Enter a graduation year between ' + MIN_YEAR + ' and ' + MAX_YEAR + '.';
    } else year = Number(yText);

    const valid = Object.keys(errors).length === 0;
    return {
      valid, errors,
      // cgpaHundredths avoids floating-point surprises: 7.99 -> 799, 8.00 -> 800
      profile: valid ? { cgpa, cgpaHundredths: Math.round(cgpa * 100), branch, backlogs, year } : null
    };
  }

  // Check ALL four rules (no early exit) so every failure can be explained.
  function evaluateDrive(profile, drive) {
    const cut = Math.round(drive.minCgpa * 100);
    const rules = [
      { key: 'cgpa', label: 'CGPA', pass: profile.cgpaHundredths >= cut,
        detail: 'Your CGPA ' + profile.cgpa.toFixed(2) + ' vs cutoff ' + drive.minCgpa.toFixed(2) + ' (need at least the cutoff)' },
      { key: 'backlogs', label: 'Active backlogs', pass: profile.backlogs <= drive.maxBacklogs,
        detail: 'You have ' + profile.backlogs + ', maximum allowed ' + drive.maxBacklogs },
      { key: 'branch', label: 'Branch', pass: drive.branches.includes(profile.branch),
        detail: 'You: ' + profile.branch + ', allowed: ' + drive.branches.join('/') },
      { key: 'year', label: 'Graduation year', pass: drive.gradYears.includes(profile.year),
        detail: 'You: ' + profile.year + ', allowed: ' + drive.gradYears.join('/') }
    ];
    const failed = rules.filter(r => !r.pass).map(r => r.label);
    return { driveId: drive.id, eligible: failed.length === 0, rules, failed };
  }

  function matchingOpenings(drive, role, specialty, skill) {
    return drive.openings.filter(opening =>
      (!role || opening.role === role) &&
      (!specialty || opening.specialty === specialty) &&
      (!skill || opening.skills.includes(skill))
    );
  }

  return { validateProfile, evaluateDrive, matchingOpenings, MIN_YEAR, MAX_YEAR };
});
