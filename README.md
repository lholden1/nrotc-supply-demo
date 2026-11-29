# UMD NROTC Supply — portfolio demo

This static demonstration uses the original admin.html and user.html interface files, with a browser-only substitute for the Apps Script server. It is not the operational system.

## Deploy
Upload the six site files (`index.html`, `user.html`, `database.js`, `bridge.js`, `demo-admin.js`, `logo.png`) to the root of the existing GitHub Pages repository. Replace its previous index.html and database.js. Old app.js and styles.css from the prior mockup are unused and can be removed. Keep the existing GitHub Pages branch/root configuration. No build step or credentials are required.

## Fictional sample database
The database starts with 16 inventory SKUs, 8 people (7 active), 16 holdings, 17 transactions, 14 due-return records, 4 tasks, 5 requests, 5 simulated email records, 3 administrative logs, 7 catalog products, 5 orders, and 3 pre-order polls. Dates are relative to page load. All email addresses use example.invalid. Product photos are placeholders.

## Try the demo
1. Open People and add a fictional person with an ID such as P001 and an email such as person@example.invalid.
2. Open Inventory, add an item and give it an owned quantity. The local database creates a SKU.
3. Use the item's Add to Checkout action, enter the fictional person ID, and submit an issue. Skip email if prompted.
4. See the record in Records, the reduced available quantity in Inventory, and the transaction in Transactions. Return the item to restore available stock.
5. Choose Personnel View at the upper right to view that person's holdings and browse the ship store. Return to Admin without resetting the temporary data.
6. Refresh the top-level page or use Reset Demo to restore the fictional sample database. All visitor changes are discarded.

## Scope and limitations
- Original layout, navigation, controls and styles retained where applicable. Minor UI changes: role switch, reset, demo marker; credential and finance controls hidden; repaired task actions.
- No Google Sheets, Apps Script, passwords, storage, real email or payment processing. Email operations write simulated entries to the local Email Log. Image uploads are disabled. External fonts and optional Excel export library use the original public CDN links; they are not required for basic workflows.
- Database is JavaScript memory only. The roles are a demonstration of interface differences, not real authentication or access control. Do not enter real personnel, inventory, financial or other sensitive information. The repository is public.
- SKU generation is a simplified local unique-SKU algorithm. Original off-books issue behavior is retained for returnable items (owned quantity increases if required). Some edge cases of the operational workflow are simplified; not production-ready.
- Browser checks performed using an inline local test harness: all supply sidebar navigation, create person, create inventory item, issue/return, personnel holdings, task creation, store product creation, top-level store/compose navigation and fresh-page reset. For the seeded release, browser checks also verified populated supply navigation, Alex Morgan’s records, administrator personal holdings, store catalog and pre-orders, personnel holdings and store, vote count mutation, issue mutation, and reset to the original seed records. Actual GitHub Pages deployment and every secondary action were not tested.
