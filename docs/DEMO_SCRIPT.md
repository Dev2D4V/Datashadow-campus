# DataShadow Campus · Hackathon Demo Script

**Project:** SNH-WD-03 — DataShadow Web  
**Target duration:** 4 minutes 30 seconds

## Before recording

- Start the project with `npm.cmd start` and open `http://localhost:3000` in Chrome.
- Wait for **Ready for offline reload**. Rehearse the offline reload once on the laptop you’ll use for the recording.
- Open **DevTools → Network**, select **Fetch/XHR**, and turn on **Preserve log**.
- Start online with **Local-only mode** off. Set the profile to **CSE**, **2027**, **0 active backlogs**, and **7.99 CGPA**. Clear the Network log.
- In a second terminal, run `npm.cmd test`. Keep the result available for the closing shot.

## 0:00–0:30 · Introduce the problem

**On screen:** Show the Academic Profile, Drive Matches, and Disclosure Receipt panels.

**Say:**

> Suppose I want to know whether I qualify for a campus placement drive. The company has already published its criteria, and I know my academic record. Does a server need to receive my marks just to compare those two things?
>
> DataShadow Campus performs that comparison in my browser. It contacts the server when I ask a different question: how many interview slots are available? I’ll show both operations using fictional placement drives, with Chrome’s Network panel open so we can inspect what leaves the browser.

## 0:30–1:15 · Check eligibility on the device

**On screen:** Select **Orbit Systems**. Show the four rule results at **7.99 CGPA**, then change the value to **8.00**. Change active backlogs from **0** to **1**.

**Say:**

> Orbit requires an 8.00 CGPA, zero active backlogs, an eligible branch, and graduation in 2027. At 7.99, my branch, year, and backlog count pass. The page identifies CGPA as the only reason I miss the cutoff.
>
> When I enter exactly 8.00, Orbit changes to eligible. Now I’ll add one active backlog. Orbit becomes ineligible again, but Nimbus still qualifies me because it allows one backlog.
>
> The same profile produced two different answers, and the page explains both. During those edits, the Network panel shows zero slot API calls. Chrome already has the public rules it needs.

## 1:15–2:10 · Inspect the first server request

**On screen:** Select **Nimbus Cloudworks** and click **Check slot availability** once. In DevTools, open the `slots` request and select **Payload**. Show it alongside the disclosure receipt.

**Say:**

> Now I want information held by the server. I’ll ask for Nimbus’s available interview slots. This click produces a `POST` request to `/api/slots`.
>
> The entire request body is `{"drive":"nimbus"}`. The receipt measures it at 18 bytes. You can compare that text directly with Chrome’s Payload tab. It contains the drive ID and zero academic fields. My CGPA, branch, backlog count, graduation year, and eligibility result are all absent from the body.
>
> The receipt describes the application data sent for this lookup. The host can still receive ordinary connection information such as an IP address and request time.

## 2:10–2:50 · Explain what the server calculated

**On screen:** Open the **Response** tab for Nimbus. Point to the total remaining seats and the earliest available session. Then select **Quanta Analytics** and request availability again.

**Say:**

> Nimbus has two sample sessions. One has 30 seats with 25 booked, leaving 5. The other has 30 seats with 12 booked, leaving 18. The server adds those values and returns 23 remaining seats. It also compares the session times to identify the earliest opening.
>
> Quanta demonstrates the fully booked case. Its request body is `{"drive":"quanta"}`, and the response reports zero remaining seats. I can check availability for any drive, including one whose academic criteria I miss. A lookup tells the server which drive interests me; it does not include whether I qualify.

## 2:50–3:20 · Demonstrate local-only mode

**On screen:** While still online, enable **Local-only mode**. Select Orbit and change active backlogs from **1** to **0**. Point to the disabled lookup button and the slot API counter.

**Say:**

> I’m still connected to the internet, but I’ve chosen local-only mode. The page explains why the slot button is disabled.
>
> I can still edit my profile. Changing my backlog count to zero makes me eligible for Orbit again. The slot API counter stays at two: one earlier lookup for Nimbus and one for Quanta. This profile edit adds no request.

## 3:20–4:00 · Reload with the network offline

**On screen:** Turn local-only mode off. In **DevTools → Network**, switch to **Offline** and reload normally. Show the offline indicator. With CSE, 2027, and zero backlogs, change CGPA from **8.00** to **7.99**.

**Say:**

> This time I’ve disconnected the browser and reloaded the page. The service worker cached the public application files and drive rules during the online visit. That allows the page to reopen and calculate eligibility offline.
>
> After the reload, I can enter a profile again. Changing the CGPA to 7.99 still produces the correct Orbit result. The slot button explains that the network is offline, so I know fresh availability cannot be retrieved.

**On screen:** Restore **No throttling** before continuing.

## 4:00–4:30 · Show verification and conclude

**On screen:** Show the result of `npm.cmd test` from the second terminal. Return to the app for the closing sentence.

**Say:**

> The test suite checks eligibility boundaries, seat totals, fully booked sessions, API validation, and offline cache behavior. One test checks that the server rejects a slot request containing an extra academic field.
>
> For a student, the useful outcome is simple: I can see which drive fits me, understand why, and check its available seats while keeping my academic record on my device. The Network panel lets anyone verify that privacy claim during the demo.
