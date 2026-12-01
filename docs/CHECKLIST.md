# DataShadow Campus · Browser Verification Checklist

Use Chrome DevTools to check what stays on the device, what reaches the server, and which features work offline. Tick each box after observing the result.

## Setup

Run `npm.cmd start` from the folder containing `package.json`. Open <http://localhost:3000> in Chrome and press **F12**. Under **Network**, select **Fetch/XHR** and clear the log.

## 1. Check eligibility locally

- [ ] Set the profile to **CSE**, **2027**, and **0 active backlogs**. At **7.99 CGPA**, Orbit Systems fails only the CGPA rule. At **8.00**, all four rules pass.
- [ ] Change active backlogs to **1**. Orbit becomes ineligible, while Nimbus Cloudworks remains eligible.
- [ ] Confirm that these edits produce zero Fetch/XHR requests. The page URL stays unchanged and the disclosure receipt still reads **No request made**.

## 2. Verify the disclosure receipt

- [ ] Select **Orbit Systems** and click **Check slot availability** once. The Network panel shows one `POST /api/slots` request, even though the current profile is ineligible for Orbit.
- [ ] Open **Payload** and compare it with the receipt. Both show `{"drive":"orbit"}`. The receipt reports **17 bytes** and **0 of 4 academic fields**.
- [ ] Open **Response**. The server returns **12 sample seats** for Orbit. Select **Quanta Analytics** and repeat the lookup. It returns **0 seats** and no available session.

## 3. Test local-only mode

- [ ] While online, enable **Local-only mode**. The slot button becomes disabled and the explanation begins with **[Your setting]**.
- [ ] Change a profile field. Eligibility updates and the slot API counter stays unchanged. Turn local-only mode off and confirm the button becomes available again.

## 4. Reload offline

- [ ] Wait for **Ready for offline reload**. In **Network**, switch from **No throttling** to **Offline** and reload normally.
- [ ] Change the CGPA. Eligibility still updates. The slot button is disabled and the explanation begins with **[Network]**.
- [ ] Restore **No throttling** and run a slot lookup to confirm recovery.

## 5. Check storage and keyboard access

- [ ] In **Application → Cache Storage**, inspect `datashadow-shell-v2`. It contains public app files and drive rules. Check **Local Storage**, **Session Storage**, **IndexedDB**, and **Cookies** for saved academic profile values.
- [ ] Set a distinctive CGPA such as **7.83**, then reload online. The field returns to its default value.
- [ ] Use **Tab** to move between controls, the **arrow keys** to select a drive, and **Space** to activate the focused lookup button. Keyboard focus stays visible throughout.
