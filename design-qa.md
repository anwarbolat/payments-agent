# Business Feed Transaction review card — design QA

- Source visual truth:
  - `/Users/Jason.Bateman/Downloads/Step 1.png` — decision state, 400 × 312 px
  - `/Users/Jason.Bateman/Downloads/Step 2 processing.png` — processing state, 400 × 250 px
  - `/Users/Jason.Bateman/Downloads/Step 3.png` — suggestions ready, 400 × 417 px
  - `/Users/Jason.Bateman/Downloads/Step 4.png` — completed review, 400 × 438 px
- Implementation: `http://127.0.0.1:5174/`
- Implementation screenshots:
  - `/tmp/transaction-review-step-1-responsive.png` — 296 × 410 px
  - `/tmp/transaction-review-step-2.png` — 296 × 306 px
  - `/tmp/transaction-review-step-3.png` — 296 × 454 px
  - `/tmp/transaction-review-step-4.png` — 296 × 496 px
- Browser viewport: 1200 × 2029 CSS px; implementation card width 296 CSS px.
- Density normalization: all source and implementation captures are 1× PNGs. The app's three-column layout produces a narrower card than the standalone 400 px source, so comparison focused on component treatment, hierarchy, state, and responsive containment rather than identical line wrapping.
- States: decision, processing, suggestions ready, completed review.

## Full-view comparison evidence

All four source images and all four browser-rendered implementation captures were opened together in source/implementation order. The implementation preserves the source hierarchy, Sage type treatment, two-step progression, outlined and primary actions, semantic status icons, pill treatments, and right-aligned CTAs. User-specified copy intentionally supersedes the screenshot where they differ: singular “Transaction review”, the revised body without the week-ending date, and the exact initial button label.

## Focused region comparison evidence

Focused card captures were used because the surrounding Home page is not part of the visual target. At the narrower 296 px live width, the initial action row now wraps without clipping; at the 400 px source width both controls remain on one row. Card `scrollWidth` and `clientWidth` were checked after the fix and show no horizontal overflow.

## Findings

No actionable P0, P1, or P2 visual differences remain.

## Required fidelity surfaces

- Fonts and typography: existing Sage Carbon typography is retained; hierarchy, weight, muted supporting copy, and responsive wrapping match the source intent.
- Spacing and layout rhythm: existing card padding, radius, step grid, step spacing, pill gaps, and CTA alignment are reused. Narrow-card action wrapping prevents overflow.
- Colors and visual tokens: existing Sage design-token colors drive surfaces, borders, muted text, positive states, and actions.
- Image quality and asset fidelity: no raster assets are required. Existing Carbon spinner and Tabler status icons match the source roles.
- Copy and content: user-specified title, body, and primary action are present. Exactly two steps are used; the four requested states contain the expected labels and descriptions.

## Interaction checks

- Initial “Yes, review transactions” action: passed.
- Processing state and automatic transition: passed.
- Suggestions-ready state and “Review 3 transactions” action: passed.
- Completed state and “View reconciliation” action: passed.
- Final route `/bank/transactions`: passed.
- Tiles 2 and 3 retaining their VAT flow: passed through browser snapshot.
- Targeted data tests: passed.
- Changed-file lint: passed.
- Production build: passed with the repository's existing font, chunk, and unrelated CSS warnings.
- Browser console: no tile-specific errors. Existing UIFork localhost WebSocket and library `ref` warnings remain unrelated to this change.

## Comparison history

- Pass 1: initial 296 px capture exposed the “Not now” control spilling beyond the card edge.
- Fix: allowed the Transaction review action row to wrap when the equal-width grid column is too narrow.
- Pass 2: recaptured all four states; card width is contained, every state is legible, actions remain reachable, and no P0–P2 differences remain.

## Follow-up polish

- At narrow desktop widths the decision actions use two rows rather than the source's single 400 px row. This is intentional responsive behaviour and avoids clipped controls.

final result: passed

---

# Business Feed VAT tile 2 — design QA

- Source visual truth:
  - `/Users/Jason.Bateman/Downloads/Task card 2.png` — decision state, 400 × 348 px
  - `/Users/Jason.Bateman/Downloads/Task card 3.png` — processing state, 400 × 409 px
  - `/Users/Jason.Bateman/Downloads/Task card 4.png` — suggestions-ready state, 400 × 562 px
  - `/Users/Jason.Bateman/Downloads/Task card 5.png` — ready-to-start state, 400 × 424 px
- Implementation: `http://127.0.0.1:5174/`
- Implementation screenshots:
  - `/tmp/vat-tile-2-step-1.png`
  - `/tmp/vat-tile-2-step-2.png`
  - `/tmp/vat-tile-2-step-3.png`
  - `/tmp/vat-tile-2-step-4.png`
- Live implementation width: 296 CSS px; card `clientWidth` and `scrollWidth` both 294 px after responsive containment fix.

## Full-view and focused comparison evidence

All four source images and browser-rendered implementation captures were opened together in source/implementation order. Tile 2 preserves the supplied hierarchy, wording, semantic state icons, per-step responsibility/status pills, outlined review action, primary final action, and locked VAT step. At the narrower live width, the initial actions wrap vertically rather than overflowing; the 400 px reference remains the intended roomy layout.

## Findings

No actionable P0, P1, or P2 visual differences remain.

## Interaction and regression checks

- Decision state with `You` and `Decision needed` pills: passed.
- Processing state with `You`, `Copilot`, and `In progress` pills: passed.
- Suggestions-ready state with `Copilot`, `Needs review`, and `You` pills: passed.
- Ready-to-start state removes step pills and exposes the primary VAT action: passed.
- Tile 1 remains the separate two-step Transaction review journey: passed through browser snapshot.
- Tile 3 retains its prior VAT content, `Review` header pill, and `Yes` / `No` actions: passed through browser snapshot.
- Narrow-column horizontal containment: passed after allowing the longer action row to wrap.
- Targeted data tests, changed-file lint, production build, and `git diff --check`: passed.

final result: passed
