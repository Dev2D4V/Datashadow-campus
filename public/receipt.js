// Builds the slot request ONCE. The same `body` string is displayed in the receipt AND passed to fetch.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DataShadowReceipt = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const ACADEMIC_FIELDS = ['cgpa', 'branch', 'backlogs', 'year', 'graduationYear'];

  function buildLookupRequest(driveId) {
    const body = JSON.stringify({ drive: driveId });
    const keys = Object.keys(JSON.parse(body));
    return {
      method: 'POST',
      url: '/api/slots',
      body,                                              // exact string given to fetch
      bytes: new TextEncoder().encode(body).length,      // UTF-8 byte count of that string
      academicFieldsIncluded: keys.filter(k => ACADEMIC_FIELDS.includes(k)).length,
      academicFieldsTotal: 4
    };
  }
  return { buildLookupRequest, ACADEMIC_FIELDS };
});
