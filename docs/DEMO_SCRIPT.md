# 90-second demo (DevTools Network tab open, Preserve log ON)

**0:00 Intro (10s)** "DataShadow Campus checks placement eligibility while my grades never leave this tab. Everything shown is fictional sample data."

**0:10 Local matching (25s)** Profile is CSE, 2027, 0 backlogs. Type CGPA **7.99**: "Orbit says NOT ELIGIBLE, CGPA rule failed, other three pass." Change to **8.00**: "Now ELIGIBLE, exactly at the cutoff." Change backlogs to 1: "Backlog rule fails." Point at Network tab: "Zero requests during all those edits."

**0:35 The request (25s)** Select Quanta Analytics (any drive works, so asking doesn't reveal if I qualify). Click Check slot availability. "Disclosure Receipt: body is just `{"drive":"quanta"}`, 18 bytes, 0 of 4 academic fields." Open the request Payload: "Identical." "Server returned: fully booked, 0 seats. Separate box." Mention: "IP and browser type still reach the host, noted on screen."

**1:00 Modes (15s)** Tick Local-only: "Button disabled because of my setting." Untick. DevTools > Network > Offline, reload: "App still opens from the service worker, eligibility works, lookup disabled with a network reason."

**1:15 Close (15s)** "Application tab: localStorage and IndexedDB are empty. Tests cover the 7.99/8.00 boundary, full sessions, and rejection of extra fields."
