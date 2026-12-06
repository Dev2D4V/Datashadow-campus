# Chrome DevTools verification checklist
Start the app (`npm start`), open the guest workspace at http://localhost:3000/practice, press **F12**.

## A. Profile edits make zero API calls
- [ ] Network tab: click the clear (🚫) icon, tick **Preserve log**.
- [ ] Change CGPA to 7.99, then 8.00; change branch, backlogs, year.
- [ ] Network tab shows **no new requests**. Drive Matches updates instantly. Orbit: 7.99 = NOT ELIGIBLE, 8.00 = ELIGIBLE.
- [ ] Address bar still `http://localhost:3000/practice` (no query string or #hash).

## B. The actual slot request
- [ ] Open the Disclosure receipt tab. It says **No request made**.
- [ ] Return to Drive matches. Select Orbit Systems, click **Check slot availability**.
- [ ] Network: exactly one `slots` request, method POST. Payload tab shows `{"drive":"orbit"}` (17 bytes).
- [ ] The receipt body, byte count and "0 of 4 academic fields" match the Payload tab.
- [ ] Response tab matches "What the server returned" (labelled SAMPLE DATA).
- [ ] Choose **Quanta Analytics** (fully booked): 0 seats, "FULLY BOOKED", even if you are ineligible.
- [ ] Optional: Console, run `fetch('/api/slots',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"drive":"orbit","cgpa":8}'}).then(r=>r.status)` -> 400.

## C. Local-only mode
- [ ] Tick **Local-only mode**. Button disabled, reason starts with **[Your setting]**.
- [ ] Edit the profile: still works, still no requests.
- [ ] Untick: button enabled again.

## D. Offline reload
- [ ] Wait for **Ready for offline reload**. Application tab > Service Workers: status *activated and is running*. Cache Storage lists `datashadow-shell-v5` with only public files.
- [ ] Network tab > throttling dropdown > **Offline**.
- [ ] Reload (F5): app still loads. Edit CGPA: eligibility still works.
- [ ] Button disabled, reason starts with **[Network]**, header says OFFLINE. (Different wording from local-only.)
- [ ] Back to **No throttling**: lookup is possible again.

## E. Nothing persisted
- [ ] Check browser storage for academic values. A signed-in account has an HTTP-only session cookie. The guest path needs no sign-in.
- [ ] Reload online: profile resets to defaults (it was never saved).

## F. Keyboard
- [ ] Tab through all controls; focus ring visible. Arrow keys switch drives; Space presses the button.
