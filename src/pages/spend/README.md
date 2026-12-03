# Small-business platform shell

## Purpose

Explores an SMB bookkeeping platform IA inspired by classic QuickBooks Online hubs — Home, Banking, Sales, Expenses, Reports — with Sage UK wording and Ask Sage Copilot. Includes a built Bills overview under **Expenses**.

## Audience

Stakeholder review

## Status

Exploring

## Author

Design playground — Jul 2026

## How to find it

Routes mirror the sidebar IA (no obsolete `/spend` prefix):
Default landing: `/` (Business feed)
Setup guide: `/setup-guide` (sidebar card above nav groups)
Insights: `/insights` (sidebar **Insights**)
Pulse: `/pulse` (sidebar **Pulse**)
Business feed / Copilot: `/` (sidebar **Home** in v2, **Business feed** in v1; legacy `/business-feed` redirects)
Payment reminder journey: on `/`, enter **“Look up all unpaid sales invoices and calculate the total amount due for payment.”** in the Home composer. The response stays in the full Copilot chat on the same route.

Bills: `/bills` (sidebar **Expenses → Bills**)
Listing pages: Customers `/customers`; New customer `/customers/new`; Expenses `/expenses`; Suppliers `/suppliers`; Employees `/employees`
Taxes: `/tax` (sidebar **Reports → Taxes**). VAT: `/vat` (sidebar **Taxes → VAT Returns**); the current return is embedded in the **Current Return** tab. The legacy `/vat/2026-q2` deep link redirects there.
Payroll: `/employees`, `/pay-runs`, `/leave`, `/pensions` (sidebar **Payroll**)
Bank accounts: `/bank` (combined stream across all connected accounts) and `/bank/:accountId` (single-account detail from the submenu)
Invoices: `/invoices` and `/invoices/:invoiceId` (sidebar **Sales → Invoices**)

Old `/spend/*` bookmarks redirect to the matching IA path.

## Information architecture

Inspired by QuickBooks Online’s familiar hubs, adapted for Sage:

| (unlabelled) | Business feed, Insights, Pulse | Ask Sage Copilot feed, performance insights, and Pulse |
| Banking | Bank Accounts | Bank feeds & accounts |
| Sales | Customers, Invoices | Money in |
| Expenses | Expenses, Bills, Suppliers | Money out |
| Payroll | Employees, Pay runs, Leave, Pensions | People & pay |
| Reports | Reporting, Taxes | Performance & tax compliance |

Every sidebar area has at least one destination. Overview shortcuts (Business feed, Insights, Pulse) sit without a group heading; other areas keep a labelled group.

## Key decisions (Bills)

- Layout follows a first-run Bills empty state adapted with Sage tokens and Carbon.
- Forwarding email uses Rose & Rye–branded AP address (`roseandrye@ap.sage.com`).
- Page title is simply **Bills**.

## Payment reminder journey

- The existing Home composer opens the wide Copilot chat inside the product shell. The header, chat composer, and route stay in place. The global Help button and its separate Help workspace have been removed.
- Eight fabricated invoices total £5,019.80. Six are more than 14 days overdue and total £3,297.00; a suggested 1.5% late fee is £49.46. The invoice table and failure table use Carbon `FlatTable`, with right-aligned amounts and text statuses. Carbon `Dialog`, NEXT buttons, `Textbox`, `Textarea`, and `Checkbox` support settings, editing, and recovery.
- The invoice review Status column shows a simulated next-send interval for each customer. It shows "Automatic reminders off" when that notice type is disabled in Manage payment reminders, and updates after settings are saved.
- **Manage payment reminders** opens three overdue notice schedules. **Customise template** opens the email editor, grouping recipient and drafting fields in Carbon Fieldsets and using Carbon Select controls. Invoice review and delivery results use the same chat width and three-phase loading treatment as the overdue-invoices chase flow. **Send 8 payment reminders** adds a new response below the original invoice table, headed by the delivery result alone, with six successes and two failures. The failed-reminder table keeps its Action column visible while scrolling and gives its header the same dark colour as the other headers. Compact Resolve dialogs let the user save or revisit a missing address or configure another email provider; both Resolve actions remain visible. Chosen actions appear as user turns with contextual Copilot replies in the same conversation. **Send 2 payment reminders** stays enabled while issues remain, explains what needs fixing if selected early, and becomes disabled after a successful retry adds the final Copilot reply.
- The attached designs guide hierarchy. The requested six-success, two-failure outcome takes precedence over the four-success screenshot. The image's qualifying amount differs from the displayed rows, so the prototype calculates its own totals.
- `// PROTOTYPE:` invoice records, sending, schedule changes, connection testing, retry, and late-fee application are simulated in local state. A live version would use invoice, customer, scheduler, provider, and delivery services. No email is sent and no fee is charged. Chat and unsaved dialog state reset on page reload.

The overdue-invoice chase prompt also uses the inline Copilot table pattern. It shows three fabricated invoices sorted by amount, with due dates and days overdue. **Draft payment reminder template** adds a user turn and opens a reusable template with customer and invoice placeholders inside the next Copilot response bubble. The template has no recipient or attachment; **Save template** retains edits in this conversation and adds a confirmation reply. The multi-invoice chase command still offers style choices.

## Known limitations

- Pay runs, Leave, Pensions, and Reporting remain placeholder destinations.
- Customer, expense, supplier, and employee create/import/export actions are visual prototype controls. Customers list column sorting, and list filtering, search, tab selection, and pagination, are functional.
- File upload on Bills is local-only (no OCR / draft creation).
- Business feed is a standard main-nav page (same sidebar and header as other areas); chat opens when you send a prompt or pick a task.
- The bank review conversation uses shared in-memory mock data: posting and undoing update Pending and Posted across routes, but the state resets when the page is refreshed.
- Split transaction lines are interactive and balance before posting, but the current Posted table model displays only the first line’s accounting summary rather than a persisted line-item breakdown. Split attachments are local-only and are not persisted after posting.

## Change log

- 2026-12-03 — Made the overdue-invoice draft a reusable payment reminder template: generic placeholder copy, no recipient or attachment, Save template action, and one bordered Copilot response bubble around the reply and editor.
- 2026-12-03 — Removed per-row draft actions from the three-invoice table, added Days overdue, and made Draft payment reminder template open the first editable email draft inside a Copilot reply.
- 2026-12-03 — Simplified Manage payment reminders to overdue, warning, and legal schedules; removed the exclusions copy and the due reminder row.
- 2026-12-03 — Replaced the invoice review table's generic "Ready to send" status with each reminder's next scheduled send interval, reflecting schedule toggles in reminder settings.
- 2026-12-03 — The Home composer’s Chase quick action now inserts the overdue-invoice prompt directly into the ask field and focuses it, without opening the single-item skills picker.
- 2026-12-03 — Restored the standard Copilot Like and Dislike feedback controls beneath both invoice response cards.
- 2026-12-03 — Kept the overdue-chase table's Due date cells to dates only.
- 2026-12-03 — Removed the Late fee column from the unpaid-invoice table; the separate Copilot late-fee suggestion remains.
- 2026-12-03 — Opened a selected invoice's chase-email draft directly from its table action, skipping the chase-style questions.
- 2026-12-03 — Replaced the overdue-invoice list and timestamped preview card with a Carbon flat table in chat, plus a Send 3 payment reminders action.
- 2026-12-03 — Kept Resolve actions available after corrections and enabled the two-reminder retry until a successful send.
- 2026-12-03 — Moved reminder action confirmations into Copilot conversation turns, removed provider radio error styling, and made Configure the provider recovery action.
- 2026-12-03 — Reworked the two failed-send dialogs as compact Resolve steps. Saving fixes marks each reminder ready; sending both corrected reminders adds a final success response beneath the original result.
- 2026-12-03 — Matched reminder settings rows to the reference with Tabler status icons, Carbon scheduling switches, tertiary template actions, and light dividers.
- 2026-12-02 — Gave each failed-reminder recovery dialog an issue-specific title and fields: customer address only for missing email, or provider settings only for connection failure.
- 2026-12-02 — Lightened the Copilot conversation and payment reminder table scrollbars using published Fusion colours.
- 2026-12-02 — Aligned email template fields with Carbon Fieldset groups and replaced the native drafting dropdowns with Carbon Select controls.
- 2026-12-02 — Matched the failed-reminder Action header to Carbon's dark table header, retained the sticky Action column, and removed the repeated invoice heading from the delivery result.
- 2026-12-02 — Added staged thinking and plan feedback, kept the invoice review visible above a separate send result, tightened the Resolve actions, and adapted the Email options dialog to the reference.
- 2026-12-02 — Aligned the payment reminder conversation width and processing feedback with the overdue-invoices chase flow.
- 2026-12-02 — Replaced the primary Help journey with an inline unpaid-invoice and payment-reminder Copilot journey on Home. Removed the global Help entry and separate support workspace.

- 2026-11-26 — Moved the active Sage Assistant chat badge and resume entry from the Copilot header to global Help. Hiding support preserves its conversation and mode independently of Copilot; End chat clears the active badge and restores the help-led entry.

- 2026-11-25 — Grouped help-response destination cards after the instructions, removed repeated destination URLs, and limited each response to five product deep links. Article citations remain in the sources popover.

- 2026-11-25 — Reused the Copilot NavigationLinkPod for destination links in help replies, keeping instructions alongside the same link-icon, destination-title, and chevron cards used by “Go to Transactions”.

- 2026-11-25 — Aligned help replies with the accounting-modernisation-copilot help citation pattern: a source count and chevron, with article titles, domains, and black-and-green Sage logos in a popover that avoids chat clipping. Retained article navigation across variants.

- 2026-11-19 — Added the inline **Manage account overview** article with linked Manage account and Sage Home references that preserve the open Copilot panel.
- 2026-11-19 — Added the inline **Review draft transactions** article and linked its Draft-transactions action, plus the matching Copilot summary action, to Transactions without closing Copilot.
- 2026-11-19 — Added the **How do I review a transaction?** help response with draft-review, mobile, and best-practice guidance plus Review draft transactions and Add expenses sources.
- 2026-11-19 — Changed the second help prompt across all Copilot and Help entry points to **“How do I review a transaction?”**.
- 2026-11-19 — Linked the Banking instruction in the help summary to Bank accounts while keeping Copilot open.
- 2026-11-19 — Typing **“Can you call me?”** or **“Call back”** now offers expert chat or callback support in Copilot for v3 variants and Sage Assistant for v2 variants.
- 2026-11-19 — Added the callback-request journey after **Request a call back**: it stays in Copilot for v3 variants and opens Sage Assistant for v2 variants, with name and phone-number confirmation steps.
- 2026-11-18 — Restored the global Help icon in both v3 variants; it opens Copilot directly into the help-prompts start screen.
- 2026-11-18 — In **v3-Spec A**, choosing **Start a live chat** after typing “Speak with a human” now starts the live-agent conversation inside Copilot.
- 2026-11-18 — Hid the global Help icon in **v3-Spec B**, keeping both v3 support journeys within Copilot.
- 2026-11-18 — Switching to a UI Fork variant now resets the Copilot and Sage Assistant state so every variant starts from its own beginning.
- 2026-11-18 — Switching from a v3 in-Copilot live-agent chat to either v2 variant now clears that handover from Copilot, preserving the distinct Sage Assistant journey in v2.
- 2026-11-18 — Typing **“Speak to a human”** now offers **Start a live chat** or **Request a call back** before following the active Copilot Help variant’s support journey.
- 2026-11-17 — Removed the Sage Assistant resume shortcut and notification badge from both v3 Copilot variants.
- 2026-11-17 — Hid the separate Sage Assistant panel in **v3-Spec A** and **v3-Spec B** so their Contact support journeys remain entirely inside Copilot.
- 2026-11-17 — Added **v3-Spec B**: the v2-Spec A design with its Contact support handover kept inside Copilot as a live-agent chat.
- 2026-11-17 — Added **v3-Spec A** for Copilot Help: it removes the global Help entry point and keeps article follow-up in the Copilot conversation instead of handing over to live support.
- 2026-11-17 — In the **v2-Spec B** HelpInCopilot variant, support handover now starts as a Copilot chatbot conversation; **v2-Spec A** retains the live-agent handover.
- 2026-11-17 — Kept a single Copilot conversation while switching between global Help and Copilot entry points; only blank-panel prompt suggestions change.
- 2026-11-17 — Made the global Copilot icon switch an open help-only Copilot panel directly to the standard Copilot start panel.
- 2026-11-17 — Expanded the Help-start panel to five common Home questions and updated its heading for clearer guidance.
- 2026-11-17 — The global Help icon now opens the shared Copilot panel with help-only start prompts; standard Copilot keeps its AI and help prompts.
- 2026-11-17 — Renamed the Copilot Help component in UIFork to **HelpInCopilot** for clearer reviewer-facing variant selection.
- 2026-11-17 — Kept the Copilot Help UIFork variants available while Copilot is closed, so reviewers can choose **v2-Spec A** or **v2-Spec B** before opening the chat.
- 2026-11-17 — Added a shared Help icon beside Copilot in the global header for every prototype variant, and removed the active-support notification from the Copilot icon.
- 2026-11-17 — Added UIFork variants for the Copilot Help screen: **v2-Spec A** preserves the current handover design and **v2-Spec B** is available for further exploration on the same route.
- 2026-11-16 — Active Sage Assistant chats now return to Copilot with a badged chat shortcut beside the current conversation name; selecting it resumes the same support chat.
- 2026-10-14 — Merged `home-feed-framework`: shared Business Feed task rows (transaction review steps, overflow menu, primary button variants), MTD priority pod on Home, Business Feed To do/Activity on `/feed`, and task detail/history at `/feed/tasks/:taskId`.
- 2026-10-14 — Customers list column headers sort like Invoices. Names and dates start A–Z / oldest first; amounts start high to low. Currency and dates sort by their real values, and customers with no invoice stay at the bottom of the Last invoice column.
- 2026-10-12 — Reused the Work queue’s “You’re all caught up” surface on Home when every visible Business Feed task has been dismissed or completed.
- 2026-10-12 — Added a persistent completed-work summary beneath Home’s For you tasks; its View activity action opens the Work queue with the Activity tab selected.
- 2026-10-12 — Added a Home priority-interruption rule: the overdue confirmation statement is the only Business Feed task on load; dismissing it reveals the standard three Home tasks without changing `/feed`.
- 2026-10-12 — Rebuilt `/feed` as the Work queue reference: app-native To do/Activity segmented tabs, shared task pills and overflow menus, an expanded workflow task, a Create menu, and the existing Carbon list-page pager.
- 2026-10-12 — Replaced the Home Business Feed horizontal card rail with the Figma feed-framework pattern: three compact divided task rows with status pills, Details actions, Copilot review CTAs, and accessible overflow menus.
- 2026-10-06 — Copilot Settings Floating mode: page-bottom pill (resting → compose) with Add to Copilot chips; send opens the docked chat sidebar. Hidden on Business feed / home.
- 2026-10-05 — Copilot Settings: Response loader is a three-way preview picker (Sparkle, Dot circle, Orb via Thinking Orbs) instead of an on/off toggle; choice persists and drives the chat wait indicator.
- 2026-10-01 — Review transactions opens Completed filtered to the five Copilot-categorised transactions from this week (no Copilot chat).
- 2026-10-01 — Review transactions navigates to the Completed transactions list only — no Copilot chat or seeded reply.
- 2026-09-29 — Review transactions opens the Transactions page first, then slides Copilot in after the page has settled.
- 2026-09-29 — Removed the card/table view toggle from Transactions (card layout only).
- 2026-09-29 — Removed the Auto categorisation status line from Transactions.
- 2026-09-14 — Full-page **Business Feed** (`/feed`) right rail is a single **Copilot agents** pod (same stroke and title sizing as feed items) listing **Briefing agent** plus Sage-built agents with catalogue artwork, running/ready/off pills, and **View all agents** → `/agents`.
- 2026-09-14 — Business feed **v2** full-page **Feed** at `/feed` uses **AgentHubPriorityPod** workflow cards (description, checklist, time estimate, CTA). Overview For you keeps compact cards; Feed shows the full queue with extra items. Nav is v2-only after Overview.
- 2026-09-14 — Business feed **v2** renames the Home nav destination and tab title from **Feed** to **Overview** (v1 unchanged).
- 2026-09-14 — Business feed v2 content column widened to 1600px so **For you** and **Business snapshot** use the full rail and widget grid.
- 2026-09-14 — Setup guide For you pod is **v2 only**; v1 keeps the two-column feed without that card (sidebar Setup guide unchanged).
- 2026-09-14 — Business feed For you leads with **Set up your business**, a short cross-link to `/setup-guide` (broader setup copy, first in the rail).
- 2026-09-09 — Business feed v1 and v2: **Chase overdue invoices** now runs a full Copilot workflow — sorted overdue canvas, threaded quick pick (generic vs personalised), inline email drafts, and send confirmations. Daily briefing and `/chase-overdue` composer action open the same flow.
- 2026-09-08 — Business feed v1 now uses the same idle Copilot placeholder ticker as v2 (“Ask Copilot to …” cycling examples).
- 2026-09-07 — Business snapshot overflow menus can add any of the five widgets to the shared Copilot composer as removable context cards.
- 2026-09-04 — Business feed v4: started the **Business snapshot** with compact Nivo views for the 90-day cash forecast and four-week money movement, backed by reconciled mock data.
- 2026-09-04 — Business feed v4: hid the recent activity timeline while retaining its right-rail heading, renamed **Business snapshot**.
- 2026-09-04 — Business feed v4: expanded the page wrapper to the full product viewport and aligned its outer spacing with Banking.
- 2026-08-28 — Outstanding VAT actions chip is now **Ask Priya** (the accountant in this prototype), and her reply is in first person instead of referring to Sam.
- 2026-08-27 — Copilot VAT canvas now uses the same VAT return breakdown table as the VAT Returns page (labels, amounts, and row layout).
- 2026-08-27 — Aligned the For You VAT return (priority pod, Copilot chat, and canvas) to the same Q2 quarter as the VAT Returns page: 1 Apr to 30 Jun 2026, due 7 Aug 2026, net VAT £15,470.00.
- 2026-08-26 — Added Personal → Navigation as a working framework switcher: AI Accounting Navigation remains the default, while the optional Global Navigation vision adds a Sage/app/business header, role-aware app chooser, flat two-level Helix menu, tablet icon rail with focus/hover labels, and mobile drawer.
- 2026-08-26 — Added a reusable, two-second, reduced-motion-safe `ArrivalGlow` pattern and applied it to the outstanding VAT actions card on `/vat`, using the same Sage AI green, teal, and violet tokens as the `/welcome` background wash without introducing a runtime dependency.
- 2026-08-18 — Populated the Bills Drafts, For approval, For payment, and History tabs with workflow-specific searchable Carbon tables and realistic paginated supplier records, while preserving the Overview upload experience.
- 2026-08-18 — Replaced the Customers, Expenses, Suppliers, and Employees placeholders with consistent Invoices-style listing pages, including page-specific actions, status tabs, searchable Carbon tables, realistic mock records, and pagination.
- 2026-08-18 — Refined the connected accounting shell after browser review: Bills now uses the Banking segmented-tab treatment and shared page width, replaces manual bill creation with a companion-app download hand-off, Banking and Home menus link directly to Copilot control, connected-account logos fill their frames, the automation slider has a larger grab area, and placeholder Settings headings align left.
- 2026-08-14 — Swapped reconnect and Copilot banner placement when both show: expiry alert uses the top strip, Copilot control sits in the account summary. Banner copy now leads with the illustration on the right.
- 2026-08-13 — Refined the bank transactions filter popover: dialog-style header, hairline section dividers, single-column status list, lighter footer, and styling aligned with the Copilot control panel.
- 2026-08-13 — Copilot bank banner action and dialog retitled to “Set Copilot control”, with banner copy that reflects the selected automation level (Manual, Suggest, Auto).
- 2026-08-13 — Bank header logos on the transactions page now show tooltips on hover (e.g. “Barclays Business connected”), matching the Home feed connector pattern.
- 2026-08-13 — Bank header menu: replaced “Disconnect bank” and “Add an Account” with “Manage accounts”, linking to Settings → Connections (`/settings/connections`).
- 2026-08-13 — “See how it works” on the Copilot bank banner now opens a small explainer dialog covering Pending, Posted, Excluded, and how Copilot matches and posts transactions.
- 2026-08-13 — Restored the full-bleed Copilot summary banner at the top of Bank transactions, including the abstract transaction illustration and “Walk through with Copilot” action.
- 2026-08-11 — Added the Fusion DS bulk-actions pattern to Banking. Row checkboxes stay visible and the responsive action bar replaces the tab/search/filter controls only after a selection, supporting page/all-item selection, shared Contact/Category/VAT updates, Post, Exclude, Undo, Restore, and nearby success feedback.
- 2026-08-10 — Made the shared Taxes navigation, overview, VAT Returns child, and placeholder Income Tax/CIS child routes available in Business Feed V1, V2, and V3.
- 2026-08-07 — Switched the pending bookkeeping paths so Canny Cakes opens as a matched customer receipt, while IKEA opens in Create with an Office equipment suggestion.

- 2026-08-07 — Renamed the Category helper to “Suggest a category” across bank and split transactions. The coaching prompt now asks “What was this transaction for?”, the CTA says “Suggest category”, and results are consistently described as Copilot suggestions.
- 2026-08-07 — Connected Copilot bank-review decisions to the shared bank feed. Posting a category suggestion now moves that transaction from Pending to Posted across routes, updates the summary count, and supports Undo from the Posted table or completion canvas; choosing another category leaves it pending.
- 2026-08-07 — Added the seven completed review rows to the final Copilot canvas using the existing processed-transactions table, preserving the bank feed's merchant details, logos, categories, amounts, and source accounts.
- 2026-08-07 — Replaced the five legacy Copilot bank-review examples with the seven transactions currently shown in Pending. The sequence now uses the queue's merchant, amount, contact, VAT rate, processing route, and category suggestion, with tailored rationale and a final review summary.
- 2026-08-07 — Shortened the canonical banking routes to `/bank` and `/bank/:accountId`, with redirects from `/banking/*`, and updated the split attachment picker to use the shared subtle Upload file button with a Tabler upload icon.
- 2026-08-07 — Added a Sage Carbon file upload beneath Add lines so users can attach a receipt or supporting document to a split transaction, and inset the delete action to keep its hover and focus states inside the table frame.
- 2026-08-06 — Rebuilt Split transaction lines with the same Sage Carbon FlatTable structure, row sizing, headers, cells, and colour theme as Bank transactions. Contact remains shared above the table, inputs use their standard bordered state, columns run Description / Category / VAT rate / Amount, Description flexes while accounting controls keep fixed widths, the delete action sits beside Amount, and category coaching reuses the banking row’s interaction and motion.
- 2026-08-06 — Completed the Split transaction workspace with reusable Contact, Category, Description, Amount, and VAT rate lines; add and delete controls; live split/original/difference totals; exact-balance validation; and a sticky Post footer that uses the existing posted-transaction flow.
- 2026-08-06 — Wired the Create-mode Split action to a dedicated “Split transaction” workspace that reuses the Find a match shell and transaction summary, leaving the remaining canvas blank for the split UI to be designed next.
- 2026-08-06 — Added an accounting summary to Find a match showing the bank transaction amount, signed selected total, and remaining difference. Match transaction is now available only when the selected Sage records balance exactly to the bank amount.
- 2026-08-06 — Added selectable bank transactions to the Copilot review canvas; selected rows now appear as removable context inside the chat composer and are included with the next question.
- 2026-08-06 — Moved “Find a match” into the same embedded split workspace used by Copilot chat. Users can select multiple Sage records for one bank transaction, review the stacked selection beside the searchable canvas, and confirm the matches together.
- 2026-08-05 — Replaced the compact immediate bank transaction filter menu with a tab-scoped, draft-then-apply Carbon filter panel for date range, money direction, absolute amount, and meaningful transaction statuses; added Clear all, Cancel, validation, and an applied-filter count.
- 2026-08-05 — UIFork: removed Bank Accounts **v1** (baseline) and renamed **v3** to **v1** as the current screen.
- 2026-08-04 — “Not sure? Describe it” is pinned as Carbon’s sticky list action under the Category dropdown (outside the scrollable options), using FilterableSelect so categories can still scroll independently.
- 2026-08-04 — “Describe it” sits as a quiet always-visible control under the Category field (sparkle + text link), instead of living inside the select menu, so unsure users can find it without opening the dropdown.
- 2026-08-04 — Category dropdown adds **Not sure? Describe it…**: users type what they spent or received money on, a dummy Copilot suggestion picks a category after a short pause, and the choice is remembered for that merchant and similar descriptions later in the session.
- 2026-08-04 — Seeded 50 bakery-themed Posted transactions across Barclays, Starling, and Amex (wholesale, marketplace payouts, utilities, equipment), and bundled matching LogoKit brand marks into `public/logos/`.
- 2026-08-04 — Removed the obsolete `/spend` URL prefix so product routes match the sidebar IA (`/banking`, `/invoices`, `/bills`, `/vat`, etc.). Legacy `/spend/*` bookmarks redirect to the new paths.
- 2026-08-04 — Bank Accounts landing (`/banking`) now merges Barclays, Starling, and American Express into one transaction stream via the same `BankAccountsScreen` used by individual accounts, so Pending / Posted / Match / Create / Post / Undo stay consistent as the prototype evolves. Combined header shows stacked institution logos; merchant rows include the source account name.
- 2026-08-04 — Merged latest VAT designs from `ai-accounting-vat`: V3 overview with ProductPageTabs, HMRC connection status, obligation cards, and Morning bookkeeping tasks pod; updated return detail styling and activity rail.
- 2026-08-03 — Unified pending-row commitment actions under a compact Post split button, moved matched-invoice View and Undo actions into its contextual menu, and added the same reduced-motion-safe sliding selection surface to the Match / Create control used by the account status switcher.
- 2026-08-03 — Replaced the bank transaction status tabs with a compact Pending / Posted / Excluded segmented control while preserving the three table views and their existing workflows.
- 2026-08-03 — Simplified the transaction processing choice to Match or Create, removing Transfer from the toggle, saved state model, Posted view, and table heading.
- 2026-08-03 — Posted bank transactions now reuse the Pending table structure in a read-only form, preserve the saved processing choice and accounting values, and provide an Undo action that restores the transaction to Pending.
- 2026-08-03 — The first two Barclays transactions now start in Create mode, and the compact Bookkeeping selector adds Transfer as a third reversible path alongside Match and Create.
- 2026-08-03 — Match mode now replaces Contact, Category, and VAT with a single compact result: confirmed matches show a seeded SI reference and Undo match, while unmatched transactions offer Find a match. Create mode restores the editable accounting fields.
- 2026-08-03 — Category suggestion sparkles now reveal a keyboard-accessible confidence overlay with High, Medium, or Low confidence and a conversational Copilot explanation derived from the merchant, transaction type, selected category, and matching history.
- 2026-08-03 — Submitting a category-override explanation now confirms that Copilot will learn from the response, holds the acknowledgement briefly, then slides and collapses the coaching row so subsequent transactions move up smoothly while preserving the selected category.
- 2026-08-03 — Category overrides now distinguish Copilot suggestions from user decisions: selecting a different category swaps the category sparkle for a profile icon and reveals a reduced-motion-safe follow-up row. The Copilot question opens an inline Carbon comment field, reveals Submit only after the user types, supports Enter-key submission, and keeps the saved explanation available for editing.
- 2026-08-03 — Reframed the bank transaction Description column as Merchant: rows now use a two-line merchant identity with name, business type, circular brand favicon where an official domain is available, and an initials fallback for local or fictional businesses.
- 2026-08-03 — Flattened the pending-row controls after browser review: Match/Create is now a subtle token-based segmented choice, and Save plus its ActionPopover chevron render as one continuous accessible component instead of visually separate Carbon controls.
- 2026-08-03 — Consolidated each pending transaction’s row actions into a single split Save control backed by Carbon ActionPopover. The menu now groups Edit and Save, Add attachment and Add comment, plus a destructive Delete placeholder that requires a future confirmation flow.
- 2026-08-03 — Upgraded pending bank transactions to the supplied interactive bookkeeping-table pattern: added Carbon row selection, select-all, sortable date/description/amount columns, attachment counts, Match/Create controls, editable contact/category/VAT fields, Sage suggestions, per-row Save feedback, and compact read-only history views.
- 2026-08-03 — Rebuilt the Barclays Business Current account detail from the AI-driven banking wireframe: added derived reconciliation balances, Pending / Posted / Excluded / All transaction views, matching and category context, responsive pagination, and disabled Copilot/row Review actions while the interaction remains out of scope.

- 2026-08-10 — VAT Payments now presents previous HMRC payments in the Banking page's sortable Carbon table treatment, while the latest submitted return remains a summary card.

- 2026-08-07 — VAT Scheme now explores an active-scheme header, full-width three-card summary, and Copilot recommendation to compare a potentially lower-cost scheme.

- 2026-08-07 — VAT Schedule now includes an interactive tax-year forecast, adapting the `ai-accounting` bank-summary component's two-column insight and area-chart treatment to VAT history and forecast data.

- 2026-08-07 — VAT attention card now summarizes two outstanding actions without exposing line-item details and uses a concise Review action.

- 2026-08-07 — VAT current return summary now uses three side-by-side cards for the current period, expected VAT payable, and the amount set aside, with a stacked mobile layout.

- 2026-08-03 — VAT overview, app v3 only: added an independent copy of the Business Feed V3 Morning bookkeeping tasks pod below the Q2 2026 VAT return card; its content and controls are local to the VAT overview rather than linked to the Business Feed workflow.
- 2026-08-03 — VAT overview, app v3 only: aligned `/vat` to the Copilot Tax Assistant Workshop foundation with a pure-white canvas, ProductPageTabs, HMRC connection status, and the Business Feed V3 pod surface, type scale, spacing, footer and secondary action while retaining the Q2 2026 return data and detail link.
- 2026-07-31 — VAT overview, shared across all app versions: `/vat` lists the Q2 2026 return as a single summary row linking to `/vat/2026-q2`.
- 2026-07-31 — VAT return detail, shared across all app versions: aligned `/vat/2026-q2` to the Agentic UX vision frame with the current-return header, £15,470 summary, two Copilot review actions, expandable nine-box breakdown, HMRC confirmation flow, and sticky VAT activity rail. `/vat` remains the VAT landing route.
- 2026-07-31 — Bank Accounts adopts the Ask Copilot `Major010` canvas and shared Carbon tab chrome so navigation patterns remain visually consistent across product areas.
- 2026-07-31 — Business feed V2 and V3 use a connected hierarchy icon for **My workflows**, including its empty state, separating workflow orchestration from the sparkle reserved for **Ask Copilot**.
- 2026-07-31 — Business feed V3 adds a separate **Home** page above **Ask Copilot**. Home uses the house icon and Ask Copilot uses the sparkle icon; V1 and V2 remain unchanged.
- 2026-07-31 — Business feed V3 labels the primary sidebar destination **Ask Copilot**. V2 remains **Home**, and the obsolete V3-to-V2 local-storage migration has been removed so the V3 selection survives refresh.
- 2026-07-31 — Running **Create invoice** now starts a new Copilot conversation with the action prompt, asks for the customer and invoice details, then generates the draft invoice in the existing canvas after the user's reply. Closing the thread saves its messages and canvas state into Recent activity so selecting the row resumes the exact conversation.
- 2026-07-31 — Guided invoice replies now parse the customer, product quantities and products from the user's message. The Greenfield Café example generates a new billing address, priced croissant and sourdough rows, accurate VAT and totals, concise review copy, and the conversation title **Sales Invoice for Greenfield Café**.
- 2026-07-31 — Recent activity follows a three-level timeline hierarchy: muted actor and timestamp metadata, a stronger task title, and a quiet one-line preview of the latest chat response. Copilot is the default actor, with explicit user and connected-account exceptions.
- 2026-07-30 — Business feed **v4 only**: Copilot composer gains structured action discovery (Pinned / Recently used / All actions), pin/unpin, localStorage persistence, and custom workflows with a + Workflow chip, editor dialog, and composer context cards (Send still required to run).
- 2026-07-29 — Business feed v2: added a **Daily briefing** For you pod (after bookkeeping) that opens the seeded business health canvas.
- 2026-07-29 — UIFork: renamed Business feed **v3** to **v2** (v1 baseline + current Home feed); localStorage `v3` migrates to `v2` automatically.
- 2026-07-29 — Business feed v3: removed For you / Pinned / Snoozed tabs; Pinned is a section at the top and Snoozed at the bottom, each only when they have items.
- 2026-07-29 — Business feed v3: “Today’s priorities” pill matches Figma — Carbon outlined information, size M.
- 2026-07-29 — Business feed v3: “Today’s priority” pill sits on Morning bookkeeping (not the VAT return pod).
- 2026-07-29 — Business feed v3: Morning bookkeeping pod is first in For you (above VAT return).
- 2026-07-29 — Business feed VAT return pod: due copy is 14 days (was 7); removed the “Today’s priority” pill.
- 2026-07-29 — Business feed: overflow “more” triggers (feed access, priority pods, task tiles) use Tabler `IconDots` / `IconDotsVertical` via ShellIcon instead of Carbon’s Sage ellipsis icon font.
- 2026-07-29 — Business feed v3 only: priority pod overflow **Add to Copilot** drops a removable context pill **inside** the ask field (not the invoice-style drawer). Backspace/Delete at the start of an empty field removes the last pill; ← moves focus to the pill remove control; users can keep typing in the same composer.
- 2026-07-28 — Business feed v2: For you filter uses accounting areas (Sales, Purchases, VAT, Banking, Payroll) instead of individual task titles; pods and tasks map to those themes.
- 2026-07-28 — Business feed v2: For you gains a filter menu (top right) to select or deselect which tasks and priority pods appear in the feed.
- 2026-07-28 — Business feed v2 only: **Bank transactions to review** is a For you pod (third, after the VAT return and bookkeeping workflow) and pins, snoozes and dismisses like the others — no separate Banking tab. Review with Copilot opens a six-exchange conversation: 42 transactions processed automatically, hotel spend on a client-meeting day, a direct debit that never arrived, a repeat coding rule, three identical Screwfix charges, and an unexplained £1,000 receipt. Each question has a matching canvas view (focus card + supporting bank feed lines), and the receipt step is settled by ticking invoices on the canvas, which sends the allocation back into the chat. Allocation arithmetic is derived from the selection, so the reply always matches what was ticked.
- 2026-07-28 — Business feed v2 only: “42 bank transactions coded automatically” (7:40 am) sits in the Latest activity rail as completed history and opens the same review conversation. Excluded from the v1 baseline feed.
- 2026-07-28 — UIFork: renamed Business feed **v3** to **v2** (v1 baseline + current Home feed); localStorage `v3` migrates to `v2` automatically.
- 2026-08-05 — Bank Accounts v3: grouped Posted and Pending counts with the Copilot walkthrough in a restrained AI-gradient summary pod, making the assisted activity easier to scan.
- 2026-08-05: Bank Accounts v3 now labels the reconciled figure “Balance in Sage” and lets reviewers switch Bank activity between seven days, one month, one quarter, six months, and one year. Each mock series ends at the displayed current balance.
- 2026-07-28 — Business feed: For you priority pod renamed from time-of-day “admin” to “bookkeeping” (e.g. Morning bookkeeping); Copilot CTA and seeded chat copy aligned.
- 2026-07-28 — Business feed: morning bookkeeping pod’s remaining step is “Code 4 purchase receipts” (replacing VAT return); Continue workflow opens uncoded receipts on the canvas instead of the VAT nine-box.
- 2026-07-28 — Business feed v2 only: added a “Today’s priority” VAT return pod (due in 7 days, net VAT amount, completed compliance checks) with Review and submit opening the seeded VAT chat and canvas.
- 2026-07-28 — Business feed: replaced the priority pod's inert "Remind me later" action with a Snooze submenu (Later today, This evening, Tomorrow, This weekend, Next week, Choose a date, Unsnooze). Snoozing a pod moves it to the Snoozed tab in v3 and clears its pin; preset return times are relative to now, so past options are omitted.
- 2026-07-28 — Business feed v3: renamed the root sidebar destination from Business feed to Home and replaced the feed icon with a home icon.
- 2026-07-28 — Business feed v3: when pinned or snoozed items exist, For you becomes a For you, Pinned, and Snoozed tab group with helpful empty states; otherwise the original For you heading remains.
- 2026-07-27 — UIFork: renamed Business feed **v3** to **v2** (v1 baseline + v2 feed with skills composer); localStorage `v3` migrates to `v2` automatically.
- 2026-07-27 — Business feed v2: Create quick action opens slash skills (`/create-invoice`, `/create-quote`, `/create-estimate`) with hover preview and click to prefill the ask box.
- 2026-07-27 — Business feed v3: subtle quick-action chips under Copilot ask box (Create, Report, Chase, Reconcile, Pay).
- 2026-07-27 — Business feed Copilot: opening a seeded thread (e.g. Morning admin) scrolls to the latest message; scroll up to read history.
- 2026-07-27 — Business feed v3: top Latest activity time (Morning admin workflow) is always two minutes before the feed opened, formatted as clock time.
- 2026-07-27 — Business feed v1: removed completed “Quote SQ-1184 sent to Belmont Kitchens” tile (kept on v3 Latest activity).
- 2026-07-27 — Business feed v3: Carbon Preview skeleton while hub data loads (~1s prototype delay); matches greeting, composer, For you pods, and Latest activity layout.
- 2026-07-27 — Business feed v3 polish: activity row hover/focus green underline, matched section headings, tighter For you rhythm.
- 2026-07-27 — Business feed v3: Latest activity rail excludes tasks that duplicate For you priority pods (VAT threshold, Anderton Fuels hold, submitted VAT return); shows other completed history instead.
- 2026-07-27 — Business feed v3: Copilot ask box opens at two lines with inline actions (no bottom action footer); composer drawer grab handle hidden.
- 2026-07-27 — Business feed v2/v3: Today’s priorities workflow pod title follows time of day (Morning / Afternoon / Evening admin), aligned with the page greeting.
- 2026-07-27 — Business feed v2: centred layout max width matches v3 (~1267px).
- 2026-07-27 — Business feed v2: restored centred ~1152px layout and soft Copilot gradient wash (UIFork v2 only; v3 stays flat grey).
- 2026-07-27 — Business feed v2: dropped `ask-sage--feed-v3` hook and default Copilot composer so v3-only layout/CSS no longer applies under UIFork v2.
- 2026-07-27 — Business feed v3: centred layout max width increased 10% (~1267px, was ~1152px).
- 2026-07-27 — Business feed v3: structural borders use `colorsUtilityMajor075` (pods, task rows, composer, Latest activity rail).
- 2026-07-27 — Business feed v3: removed Copilot AI gradient wash; page canvas matches v2 flat grey with solid white feed cards.
- 2026-07-27 — Business feed v3: page canvas uses the same soft Copilot AI gradient wash as v1 (replacing the flat white canvas).
- 2026-07-27 — Business feed v3: Latest activity sits in a top-aligned right column beside the greeting and main feed (two-column layout from the header down).
- 2026-07-27 — Business feed v3: centred layout max width reduced 10% (~1152px).
- 2026-07-27 — Business feed v3: Latest activity items open their seeded Copilot chat and canvas (same flow as feed task tiles).
- 2026-07-27 — Business feed v3: added “Latest activity” side rail (changelog-style timeline of completed work) at a 75/25 split beside the composer and For you feed.
- 2026-07-27 — Business feed v3: morning admin pod lists reconciliation progress (2 done, VAT return remaining); supplier bank verification is a second pod in For you with seeded paying-suppliers chat.
- 2026-07-27 — Business feed v3: feed section and pod titles use Carbon heading ramp (h1 30px, h2 24px, h3 21px).
- 2026-07-27 — Business feed v3: added “For you” section heading above the priority pod and attention list; pod workflow title is h3 for heading order.
- 2026-07-27 — Business feed v2/v3: priority pod and task tile borders use Major050 to match copilot chat/canvas dividers.
- 2026-07-27 — Business feed v3: page title is a time-of-day greeting (Good morning / afternoon / evening, Kyle!) instead of “Business feed”.
- 2026-07-27 — Business feed v2: skeleton loading only for For you priority pods and Latest activity; hero, composer, and task list render immediately.
- 2026-07-27 — Business feed v2: simplified IA to To do + Activity; Pinned / Snoozed are filters inside To do. Activity is history-only (completed events).
- 2026-07-27 — Business feed v2: added a “Today’s priorities” workflow pod (Morning admin) above the Recommended feed with step checklist, progress, and Continue workflow CTA.
- 2026-07-27 — Business feed v2: tab bar (Recommended, Activity, Pinned, Snoozed) between Copilot composer and feed lists.
- 2026-09-08 — UIFork v2 grid: 8px base (--spacing100), 24px inset/radius, layered spacing rhythm; typography stays on Carbon / agent-hub defaults.
- 2026-09-08 — UIFork v2 layout: single-column flow with Copilot first, horizontal For you pod rail, and wrapping Business snapshot cards below.
- 2026-09-08 — Re-enabled UIFork on Business feed: current experience is **v1**, **v2** is a fork for exploration (promoted in Sep 2026; versioning restored).
- 2026-07-27 — Renamed page component `AskSageCopilotPage` to `BusinessFeed` (UIFork wrapper and v1/v2 version files).
- 2026-07-23 — Dark mode nav chrome uses Sage black (`colorsUtilityYin100` / `#000000`) to match the S logo plate; splash, theme-color, and body background aligned.
- 2026-07-27 — Enabled UIFork on Business feed (`BusinessFeed`) for comparing page-level UI variations (v1 baseline, v2 fork).
- 2026-07-21 — Replaced bank-transactions Yesterday item with Belmont £7,400 unanswered quote; opens seeded chat + sales quote canvas (SQ-1904).
- 2026-07-21 — Renamed Flagged to Pin (section, Pin/Unpin actions, Pin icons).
- 2026-07-21 — Renamed “Business inbox” back to “Business feed” in nav, page title, and related UI copy; nav icon is now Rss (feed) instead of Inbox.
- 2026-07-21 — VAT To review title: “VAT return May to June 2026 · Due 07 Aug (17 days left)”.
- 2026-07-21 — Daily business brief: added Review VAT return as a third contextual action (opens the VAT canvas).
- 2026-07-21 — Daily business brief: added Pay bills alongside Chase overdue invoices.
- 2026-07-21 — Daily business brief chat: added Chase overdue invoices contextual action under the summary reply.
- 2026-07-21 — Added View all under Last month (prototype link; no full history page yet).
- 2026-07-21 — Flagged items always show a calendar date on the right; Today (unflagged) still shows clock time.
- 2026-07-21 — Today inbox rows show clock time on the right (e.g. 8:15 a.m); older buckets keep DD MMM dates.
- 2026-07-21 — Replaced Recent with time dividers (Today, Yesterday, Last week, This month, Last month); empty buckets stay hidden. Flagged still sits above when present.
- 2026-07-21 — Added Flag / Remove flag on Recent items; Flagged section appears above Recent only when it has items (same list style as former To review).
- 2026-07-21 — Merged To review and Recent into one Recent list; orange dots mark new items and clear when a chat is opened then closed.
- 2026-07-21 — Added Paying suppliers (Anderton Fuels payment hold) as a To review task and recent chat that opens a seeded fraud-hold conversation.
- 2026-07-21 — Replaced Outlook with Gmail as the email connector in the Business inbox stack and Connections settings.
- 2026-07-21 — Connector stack opens Personal → Connections settings; renamed Connected apps to Connections and listed Outlook, Monzo, and HMRC.
- 2026-07-21 — Replaced Business inbox header people avatars with connector brand marks (Outlook, Monzo, HMRC) and tooltips for mailbox, bank connection, and HMRC.
- 2026-07-20 — Hid the Connected sources strip under the Business inbox composer for now.
- 2026-07-20 — Show connected inbox sources (Outlook, bank accounts, Stripe) under the Business inbox composer.
- 2026-07-20 — Removed the “Sage Copilot” heading above Business inbox, Insights, and Pulse in the sidebar.
- 2026-07-20 — Added Payroll sidebar section with placeholder pages: Employees, Pay runs, Leave, Pensions.
- 2026-07-20 — Added Pulse to the Sage Copilot sidebar (`/pulse`) as a placeholder page.
- 2026-07-20 — Business inbox is the default landing page at `/`; setup guide moved to `/setup-guide`; inbox keeps the main product sidebar (no drill-down nav).
- 2026-07-20 — Renamed Copilot sidebar “Recent tasks” to “Recent”; search/empty copy no longer says “tasks”.
- 2026-07-20 — Renamed “Daily health brief” to “Daily business brief” across the inbox task, chat card, canvas labels, and loading states.
- 2026-07-19 — Added a separate horizontal ActionPopover (⋯) to the right of the Business inbox avatar stack for inbox-level actions.
- 2026-07-19 — Renamed “Business feed” to “Business inbox” in nav, page title, and related copy (route stays `/business-feed`).
- 2026-07-20 — “Account and settings” (org menu) opens a settings drill-down: the left nav swaps to a searchable settings nav (Back to app + grouped sections — Personal, Sage Copilot, Business, Bookkeeping) at `/settings/:section`; each item routes to a placeholder page.
- 2026-07-20 — Product shell follows system light/dark preference; dark mode keeps near-black (#070707) nav chrome, light mode uses Sage tokens.
- 2026-07-20 — Renamed the Business inbox “Done” section to “Recents”.
- 2026-07-19 — Renamed the Business inbox “Completed” section to “Done”.
- 2026-07-19 — Opening then closing the Daily business brief moves it to Recents and decreases the Business inbox nav badge.
- 2026-07-19 — Daily business brief always uses today’s date; related To review task dates and in-brief chart/due dates are relative to today.
- 2026-07-19 — Added a Daily business brief canvas skeleton that ghosts the KPI strip, cash chart, sales bars, lists, VAT callout, and next steps.
- 2026-07-19 — Added a VAT return canvas skeleton that ghosts the hero, nine-box list, and submission footer (replacing the shared invoice skeleton).
- 2026-07-19 — Simplified the Daily business brief canvas: flattened the four bordered panels into a single-column flow of divided sections, removed the redundant AR-aging bar chart (kept the overdue table), and split Bills & VAT into focused sections for a more digestible read.
- 2026-07-18 — Replaced the bank-transactions To review task with a Daily business brief (17 Jul) that opens a business performance dashboard canvas (cash, bank rec, turnover, debtors, payables, VAT).
- 2026-07-18 — Moved Canny Cakes sales invoice task into To review; removed the In progress section from the Business feed.
- 2026-07-18 — VAT “To review” task opens a seeded Kyle / Priya / Copilot chat with a UK nine-box VAT return canvas.
- 2026-07-17 — On task hover, the date swaps for a subtle horizontal ActionPopover (⋯ only); row height and padding unchanged.
- 2026-07-17 — Moved Sage Copilot capabilities into a right-side Manage feed drawer; added Manage feed CTA in the Business feed header.
- 2026-07-17 — Added To review / Suggested / Complete tabs on Bank Accounts (landing and account screens); panels empty for now.
- 2026-07-17 — Cleared bank account detail screens to blank placeholders (title only) while the layout is explored.
- 2026-07-17 — Bank Accounts nav opens the submenu and a blank landing page (`/spend/banking`); choosing an account opens its detail screen (`/spend/banking/:accountId`).
- 2026-07-17 — Bank Accounts submenu opens a bank account detail screen (`/spend/banking/:accountId`) with balance and transaction feed.
- 2026-07-17 — Polished Business feed for a quieter Sage feel: simplified status treatments and copy, reduced composer height, removed staged entrance motion, and made agent settings reflect saved changes.
- 2026-07-17 — Split Business feed into a left task queue and right Copilot Agents settings summary with editable agent controls.
- 2026-07-17 — Modernised Business feed tasks into a token-based work queue with status summaries, counts, full-row actions, and quieter completed items.
- 2026-07-17 — Home is Setup guide at `/`; removed Home and Create from nav; added Insights (`/insights`); Business feed uses inbox icon.
- 2026-07-16 — Business feed route moved from `/spend/ask-sage` to `/business-feed`; legacy path redirects.
- 2026-07-16 — Home moved to `/`; `/spend/home` redirects to root.
- 2026-07-16 — Business feed nav always resets to the Agent Hub landing (clears chat/canvas state when re-entering or clicking while already on Ask Sage).
- 2026-07-16 — Business feed hub loads with a subtle staggered entrance animation (title → composer → task sections); respects reduced motion.
- 2026-07-16 — Business feed content uses Agent Hub layout (composer, To review, In progress, Complete); left copilot nav unchanged.
- 2026-07-16 — Business feed opens Ask Sage Copilot; removed footer Copilot link.
- 2026-07-16 — Added Business feed to Overview nav between Create and Home.
- 2026-07-16 — Moved Create into the Overview nav group beside Home as a standard nav item.
- 2026-07-16 — Moved Create into the left nav (between setup guide and Home); replaced header create with a help icon.
- 2026-07-16 — Removed Company from sidebar; renamed Reports → Overview to Reporting; moved VAT beside Reporting under Reports.
- 2026-07-16 — Made every nav area labelled (Overview, Banking, Sales, Expenses, Reports, Taxes, Settings) so nothing sits without a heading.
- 2026-07-16 — Reframed IA around QuickBooks-style hubs (Sales, Expenses, Banking, Taxes); Business → Settings; VAT under Taxes.
- 2026-07-16 — Added VAT under Reports (`/spend/vat`).
- 2026-07-16 — Replaced legacy Spend nav with SMB platform IA; area labels in sidebar; default landing Home; legacy path redirects.
- 2026-07-16 — Renamed from Bill Pay to Bills (nav, route `/spend/bills`, removed page eyebrow).
- 2026-07-16 — Polished Bills overview: spacing, tab chrome, dropzone/card states, drag reliability, live status announcements, and icon accuracy.
- 2026-07-16 — Added Bills overview empty state, wired to `/spend/bills`.
