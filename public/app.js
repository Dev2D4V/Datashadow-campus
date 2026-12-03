// Frontend interactions. The academic profile is read from the form into local variables
// on every edit and is never stored, logged, put in a URL, or sent over the network.
(function () {
  'use strict';
  const { BRANCHES, DRIVES } = window.DataShadowPolicies;
  const { validateProfile, evaluateDrive } = window.DataShadowMatcher;
  const { buildLookupRequest } = window.DataShadowReceipt;
  const $ = (id) => document.getElementById(id);

  const state = { selectedDrive: DRIVES[0].id, localOnly: false, online: navigator.onLine,
                  inFlight: false, apiCalls: 0, apiFailure: '' };
  const cards = {};   // driveId -> {root, badge, list}

  // ---------- build static UI once ----------
  $('branch').innerHTML = BRANCHES.map(b => '<option value="' + b + '">' + b + '</option>').join('');
  $('branch').value = 'CSE';

  DRIVES.forEach(function (d) {
    const root = document.createElement('div');
    root.className = 'drive';
    const label = document.createElement('label');
    label.className = 'head';
    const left = document.createElement('span');
    const radio = document.createElement('input');
    radio.type = 'radio'; radio.name = 'drive'; radio.value = d.id; radio.checked = d.id === state.selectedDrive;
    left.append(radio, ' ' + d.name);
    const badge = document.createElement('span');
    badge.className = 'badge';
    label.append(left, badge);
    const crit = document.createElement('p');
    crit.className = 'note';
    crit.textContent = 'Needs: CGPA ≥ ' + d.minCgpa.toFixed(2) + ', backlogs ≤ ' + d.maxBacklogs +
      ', branch ' + d.branches.join('/') + ', graduating ' + d.gradYears.join('/');
    const list = document.createElement('ul');
    root.append(label, crit, list);
    $('drive-list').append(root);
    cards[d.id] = { root, badge, list };
    radio.addEventListener('change', function () { state.selectedDrive = d.id; render(); });
  });

  // ---------- LOCAL computation: runs on every profile edit, makes ZERO network calls ----------
  function render() {
    const v = validateProfile({ cgpa: $('cgpa').value, branch: $('branch').value,
                                backlogs: $('backlogs').value, year: $('year').value });
    ['cgpa', 'branch', 'backlogs', 'year'].forEach(function (f) {
      $(f + '-err').textContent = v.errors[f] ? 'Error: ' + v.errors[f] : '';
      $(f).setAttribute('aria-invalid', v.errors[f] ? 'true' : 'false');
    });
    $('profile-hint').textContent = v.valid ? 'Results below are computed on this device.' :
      'Fix the profile errors to see eligibility results.';

    let selectedName = '', summary = '';
    DRIVES.forEach(function (d) {
      const c = cards[d.id];
      const sel = d.id === state.selectedDrive;
      c.root.classList.toggle('selected', sel);
      c.list.textContent = '';
      if (!v.valid) { c.badge.textContent = 'WAITING FOR VALID PROFILE'; c.badge.className = 'badge'; }
      else {
        const r = evaluateDrive(v.profile, d);
        c.badge.textContent = (r.eligible ? '✔ ELIGIBLE' : '✘ NOT ELIGIBLE') + (sel ? ' (SELECTED)' : '');
        c.badge.className = 'badge ' + (r.eligible ? 'pass' : 'fail');
        r.rules.forEach(function (rule) {
          const li = document.createElement('li');
          const tag = document.createElement('span');
          tag.className = rule.pass ? 'pass' : 'fail';
          tag.textContent = rule.pass ? '✔ PASS ' : '✘ FAIL ';
          li.append(tag, rule.label + ': ' + rule.detail);
          c.list.append(li);
        });
        if (sel) summary = r.eligible ? 'Selected: ' + d.name + ' - you meet all 4 rules.'
                                      : 'Selected: ' + d.name + ' - failed: ' + r.failed.join(', ') + '.';
      }
      if (sel) selectedName = d.name;
    });
    $('selected-summary').textContent = summary || ('Selected: ' + selectedName);
    renderGate();
  }

  // ---------- network / mode status (kept separate: real network vs user setting) ----------
  function gateReasons() {
    const r = [];
    if (!state.online) r.push('[Network] Your browser is offline, so slot lookup is unavailable. Eligibility still works.');
    if (state.localOnly) r.push('[Your setting] Local-only mode is ON, so slot lookup is disabled.');
    return r;
  }
  function renderGate() {
    const reasons = gateReasons();
    $('lookup-btn').disabled = reasons.length > 0 || state.inFlight;
    const msgs = reasons.slice();
    if (!reasons.length && state.apiFailure) msgs.push(state.apiFailure);
    if (state.inFlight) msgs.push('Waiting for the slots server…');
    if (!msgs.length) msgs.push('Slot lookup is available. It only runs when you press the button.');
    $('lookup-reason').textContent = msgs.join(' ');
    $('net-status').textContent = 'Connection: ' + (state.online ? 'ONLINE' : 'OFFLINE (network failure)') +
      ' | Local-only mode: ' + (state.localOnly ? 'ON (your choice)' : 'OFF');
  }

  // ---------- receipt ----------
  function pre(text) { const p = document.createElement('pre'); p.textContent = text; return p; }
  function line(text) { const p = document.createElement('p'); p.textContent = text; return p; }

  function renderSent(req, status) {
    const box = $('receipt-sent'); box.textContent = '';
    box.append(line(req.method + ' ' + req.url + '   (Content-Type: application/json)'),
      line('Exact body passed to fetch:'), pre(req.body),
      line('Body size: ' + req.bytes + ' bytes (UTF-8)'),
      line('Academic fields included: ' + req.academicFieldsIncluded + ' of ' + req.academicFieldsTotal),
      line('Status: ' + status),
      line('Slot API calls this session: ' + state.apiCalls));
  }
  function renderReceived(driveName, httpStatus, data, rawText) {
    const box = $('receipt-received'); box.textContent = '';
    box.append(line('HTTP status: ' + httpStatus));
    if (data && httpStatus === 200) {
      const t = data.earliestAvailable ? new Date(data.earliestAvailable.start).toLocaleString('en-IN',
        { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST' : 'none';
      box.append(line(data.dataLabel),
        line(driveName + ': ' + data.totalRemaining + ' seats remaining' + (data.status === 'fully_booked' ? ' (FULLY BOOKED)' : '') + '. Earliest available session: ' + t + '.'));
    }
    box.append(pre(data ? JSON.stringify(data, null, 2) : rawText));
  }

  // ---------- the ONLY place a request is made: explicit button press ----------
  async function lookup() {
    if (gateReasons().length || state.inFlight) return;     // re-check at click time
    const drive = DRIVES.find(d => d.id === state.selectedDrive);
    const req = buildLookupRequest(drive.id);               // one body: shown AND sent
    state.inFlight = true; state.apiCalls++; state.apiFailure = '';
    renderSent(req, 'sending...'); renderGate();
    $('receipt-received').textContent = 'Waiting for the response for ' + drive.name + '…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch(req.url, {
        method: req.method, headers: { 'Content-Type': 'application/json' }, body: req.body,
        signal: controller.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer'
      });
      const text = await res.text();
      let data = null; try { data = JSON.parse(text); } catch (e) { /* non-JSON error page */ }
      renderSent(req, 'sent; server answered');
      renderReceived(drive.name, res.status, data, text);
      if (!res.ok) state.apiFailure = '[Slots API error] The server rejected the request. Eligibility matching still works.';
    } catch (err) {
      renderSent(req, controller.signal.aborted ? 'timed out' : 'network request failed');
      $('receipt-received').textContent = '';
      $('receipt-received').append(line('No server response. The request failed at the network level.'));
      state.apiFailure = '[Slots API unreachable] Could not reach the server. Eligibility matching still works.';
    } finally { clearTimeout(timeout); state.inFlight = false; renderGate(); }
  }

  // ---------- wiring ----------
  ['cgpa', 'branch', 'backlogs', 'year'].forEach(function (f) {
    $(f).addEventListener('input', render);
    $(f).addEventListener('change', render);
  });
  $('local-only').addEventListener('change', function (e) { state.localOnly = e.target.checked; renderGate(); });
  $('lookup-btn').addEventListener('click', lookup);
  window.addEventListener('online',  function () { state.online = true;  state.apiFailure = ''; renderGate(); });
  window.addEventListener('offline', function () { state.online = false; renderGate(); });

  render();

  async function prepareOffline() {
    const status = $('offline-ready');
    if (!('serviceWorker' in navigator)) {
      status.textContent = 'Offline reload unavailable in this browser or connection.';
      return;
    }
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      const worker = registration.installing || registration.waiting || registration.active;
      function update() {
        if (worker.state === 'activated') status.textContent = 'Ready for offline reload.';
        if (worker.state === 'redundant') status.textContent = 'Offline setup failed. Reconnect and reload to retry.';
      }
      worker.addEventListener('statechange', update);
      update();
    } catch {
      status.textContent = 'Offline setup unavailable. Reconnect and reload to retry.';
    }
  }
  prepareOffline();
})();
