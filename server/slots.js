// SAMPLE slot inventory. All data is fictional. Lives only on the server.
const SESSIONS = {
  orbit: [
    { id: 'ORB-1', start: '2026-12-14T10:00:00+05:30', capacity: 20, booked: 20 }, // full
    { id: 'ORB-2', start: '2026-12-15T14:00:00+05:30', capacity: 20, booked: 14 },
    { id: 'ORB-3', start: '2026-12-17T10:00:00+05:30', capacity: 15, booked: 9 }
  ],
  nimbus: [   // deliberately not in time order, to prove "earliest" is computed
    { id: 'NIM-2', start: '2026-12-18T11:00:00+05:30', capacity: 30, booked: 25 },
    { id: 'NIM-1', start: '2026-12-16T11:00:00+05:30', capacity: 30, booked: 12 }
  ],
  verdant: [
    { id: 'VER-1', start: '2026-12-19T09:30:00+05:30', capacity: 25, booked: 3 }
  ],
  quanta: [   // fully booked drive
    { id: 'QUA-1', start: '2026-12-20T10:00:00+05:30', capacity: 10, booked: 10 },
    { id: 'QUA-2', start: '2026-12-21T10:00:00+05:30', capacity: 12, booked: 12 }
  ]
};

// Strict validation: body must be a plain object with exactly one key, "drive", a known ID.
function validateSlotRequest(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'Body must be a JSON object.' };
  const keys = Object.keys(body);
  if (keys.length !== 1 || keys[0] !== 'drive') return { ok: false, error: 'Only the field "drive" is accepted.' };
  if (typeof body.drive !== 'string' || !Object.hasOwn(SESSIONS, body.drive)) return { ok: false, error: 'Unknown drive ID.' };
  return { ok: true, drive: body.drive };
}

function computeSlots(driveId, inventory = SESSIONS[driveId]) {
  const sessions = inventory.map(s => ({ ...s, remaining: Math.max(0, s.capacity - s.booked) }));
  const totalRemaining = sessions.reduce((sum, s) => sum + s.remaining, 0);
  const open = sessions.filter(s => s.remaining > 0).sort((a, b) => new Date(a.start) - new Date(b.start));
  const e = open[0];
  return {
    dataLabel: 'SAMPLE DATA: fictional inventory, not real sessions',
    drive: driveId,
    status: totalRemaining === 0 ? 'fully_booked' : 'available',
    totalRemaining,
    earliestAvailable: e ? { id: e.id, start: e.start, remaining: e.remaining } : null,
    sessions
  };
}

module.exports = { SESSIONS, validateSlotRequest, computeSlots };
