# Accountant Home, Clients and Period Review

## Purpose

Explore an accountant version of Home (For you) with a practice **Summary** rail, a filtered **Clients** list reached from those summary links, and the quarterly transaction review for a selected client.

## Audience

Stakeholder review

## Status

Exploring

## Author

Tyler Hammond — 8 Sep 2026

## How to find it

1. Open **Settings → Navigation**.
2. Choose **Global Navigation - V2** and **Accountant**.
3. Choose **Back to app**, then **Home**.
4. Summary links (for example **3 Critical**) open `/clients?view=critical`.
5. Select **Northbridge Design**, then choose **Accountant tools → Period review** to open `/accountant/reconcile`.

## Key decisions

- For you on Accountant Home uses practice cards from Accountants Vision 09-2026 (MTD, transaction review, HMRC authorisation, bank feeds, files, submissions, and new-client work). **Business snapshot** is replaced by **Client summary** and **Recent activity**. When Rose asks Priya from the VAT return, a **Rose Hudson needs a VAT decision** card appears at the top of For you (All, Client collaboration, Compliance & Tax) and opens the shared conversation.
- **Northbridge Design** Period review uses the Figma-led HSBC quarterly review table from `accounting-modernisation-spike-1-periodreview`. Other clients keep the existing Period review (`BankAccountsPage` accountant view) for now.
- For you tabs (**All**, **Client collaboration**, **Compliance & Tax**, **Bookkeeping**, **Payroll**, **Client engagement**, **Advisory**) use the same segmented control as Invoices. Selecting a tab filters the cards below. **Payroll** and **Advisory** are empty in this mock.
- Summary is a narrow rail — For you stays the primary column.
- **8 Clients** and **4 Prospects** pills reflect the nav client list and prospect mock data.
- Summary links open the practice client list with that filter applied. Recent activity reuses the Home timeline under Summary.
- Summary link counts are derived from the same eight nav clients (health, work, and 30-day deadlines).

## Known limitations

- Accountant Home’s left rail matches the client Home, except **Accountant feed** replaces **Business feed** and Setup guide is omitted. Recent chat titles are still the shared mock list.
- Client list filters are URL-driven (`?view=`). Add client, import, export, and table settings are visual only.
- The eight clients in the left-hand Clients panel match the practice client list. Selecting a client still opens their account actions, not the filtered list page.
- For you card copy follows Accountants Vision 09-2026. Figma typos in the quarterly card (`submission` / `submisions`) are corrected in the prototype. The MTD approval date uses `DD MMM YYYY` instead of the `DD/MM/YYYY` placeholder.
- Payroll and Advisory tabs have no cards in this mock — they show an empty message.
- **View all activity** opens the existing Activity page, which is still business-owner copy.
- The Rose ↔ Priya VAT handoff is in-memory for the session. A refresh returns both Home and the VAT card to the unasked state.

## Change log

- 2026-09-25 — Brought Northbridge Period review UI from `accounting-modernisation-spike-1-periodreview` onto this branch; other clients still use the previous accountant Period review.
- 2026-09-09 — Accountant preview keeps Priya’s header photo on All clients and inside a client (including Rose & Rye Bakery). Switching to Business owner still shows Rose.
- 2026-09-09 — Client summary **8 Clients** / **4 Prospects** tags use the prototype’s rounded chip styling instead of Carbon Pill. Counts match the nav client list.
- 2026-09-09 — Accountant Home rail: **Accountant feed** (not Business feed) and no Setup guide. Rose’s Home still has Business feed and Setup guide.
- 2026-09-09 — Accountant Home’s left rail now matches the client Home: Setup guide, Business feed, Activity, Agents, Connectors, and Recent chats and tasks.
- 2026-09-09 — Closing Copilot after Rose opens Priya’s VAT reply dismisses the **Priya has responded** For you card. The VAT summary still shows her response.
- 2026-09-09 — Rose’s VAT page keeps her header photo and hides Priya-only chat chips even if Accountant V2 is still selected. After Ask Priya, Copilot shows an awaiting tile instead of a new canvas card. Priya’s messages sit on the right in accountant Home and on the left in Rose’s chat.
- 2026-09-09 — Connected Rose’s VAT **Ask Priya** flow to Accountant Home: Rose waits for a reply, Priya sees a Rose & Rye request card, and her identity (greeting + avatar) is used in the accountant preview. After she replies, Rose sees a For you card and the VAT summary shows **Response from Priya**.
- 2026-09-08 — Added Recent activity under Client summary on Accountant Home, reusing the existing timeline with practice copy from Accountants Vision 09-2026.
- 2026-09-08 — Added For you tabs on Accountant Home (All, Client collaboration, Compliance & Tax, Bookkeeping, Payroll, Client engagement, Advisory) using the Invoices segmented control. Tabs filter the practice cards below.
- 2026-09-08 — Replaced the business-owner For you cards with the accountant practice cards from Accountants Vision 09-2026.
- 2026-09-14 — Clients panel: **All clients** link above Starred clients; default landing view when opening Client management (`/clients`).
- 2026-09-08 — Added the Summary rail on Accountant Home and a filterable Clients list at `/clients`.
