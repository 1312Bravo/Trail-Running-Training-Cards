# My Plan

## Goal
Build a dated tree of training cards that can grow gradually. The calendar below uses the same placements.

## Decisions
- All app-owned date labels and calendar popups use English explicitly. Use a shared styled picker instead of the browser date popup, which follows system language.
- Work in the Desktop repository on app/features.
- Apply the new tree to My Plan first. Build pathway keeps its existing selection flow.
- One macro can contain multiple mezzo blocks, each mezzo multiple micro blocks, and each micro multiple sessions.
- Start with one card and add children or siblings when needed. Never require a complete tree.
- Show a date range above every planned card, with its inclusive duration in plain-English weeks and days beneath. Use a single day for sessions.
- Choose dates when adding a card. Display its recommended duration and offer an editable midpoint, plus a custom end date.
- Macro and mezzo use weeks. Micro uses days. Child dates stay within their parent.
- Keep existing overlap validation: periods at the same level cannot overlap. Sessions may share a day.
- Save placements in this browser using the existing plan store and preserve existing saved blocks.
- Use existing card relationships, philosophy filters and card previews for choices.
- Reuse the existing card surface, title treatment, stars and neutral-black text actions. Keep gold on borders and underlines.
- Default to a plain-text tree overview: title, then block type and stars below, with no card-shaped surface. Clicking a title opens one placement and its ancestors in Branch view. Show whole plan clears branch focus and returns to the fully expanded overview. Full tree shows all branches with uniformly scaled shared card previews; Open card opens normal-size details.
- Keep tree previews small without changing their proportions. Allow horizontal scrolling on narrow screens. Branches can collapse in Overview and Full tree.

## Current increment
- [x] Compact overview, focused ancestor branch and scaled full tree views, with a shared tree-size slider and reset action.
- [x] Dated tree with add actions and expandable branches.
- [x] Add multiple children under each parent.
- [x] Card picker and recommended date form, including single-day sessions.
- [x] Child pickers default to Linked; Free choice shows other cards at the same level, excluding all linked and reused children. Search, tags and philosophy filters apply to both. All choices retain the parent date bounds and conflict checks; the library relationships stay unchanged.
- [x] Essential date form: start date plus duration, centered Duration and End date selectors below the fields, sharing the tree view tabs' selected-only underline, top-aligned recommended duration, a prominent centered start/end range and plain-English weeks/days duration, and a centered Save to plan text action using the shared card-selection styling.
- [x] Live date checks name overlapping blocks and exact overlap ranges, parent bounds, affected descendants, and duplicate placements. Same-day sessions show an informational note; duplicate sessions warn without blocking. View details uses the shared blurred popup.
- [x] Keep conflicting dates unsaved until corrected; checking never moves or trims another placement.
- [x] Edit dates and remove branches with a centered confirmation popup and blurred backdrop.
- [x] Existing calendar remains below, backed by the same placements, with centered top period navigation.
- [x] Calendar day clicks open all active placements and their ancestors in Branch view, including multiple sessions on one day. Unplanned days return to Overview; Show whole plan clears day focus.
- [x] Keep Choose dates / Edit dates, parent context and Close in the date panel beside the card on desktop and below it on mobile.
- [x] Preview the tree on desktop and phone, including persistence and multiple siblings.
- [x] Check a Macro with two Mezzo siblings, a Micro and session, branch collapse, parent-date protection and branch removal. Remove sample placements after checking.

## Maintenance
- [x] Separate calendar rendering/navigation from plan persistence and editing.
- [x] Centralize English date helpers and date-only arithmetic in dates.ts.
- [x] Split calendar, tree and schedule CSS and consolidate old overrides.
- [x] Remove unused decoders from the retired per-day selector flow; preserve active placement storage.
- [x] Index tree children once per render and count descendants only when confirming removal.
- [x] Update the app README with current behavior and source ownership.

## Review roadmap - 2026-12-12
The user asked to retain this review and work through it step by step. This is the proposed order; detailed behavior can be refined before each increment.

### First: smarter date suggestions
- [ ] Use an explicitly selected calendar day as the starting point when it fits the parent and current period rules.
- [ ] Suggest a suitable free range within the parent, including gaps between siblings, instead of always appending after the last sibling.
- [ ] Explain when the parent has no suitable room; do not jump back to its start and immediately create a conflict.
- [ ] Keep the card's recommended duration visible. Do not silently shorten the duration or move existing placements to make a suggestion fit.
- [ ] Preserve inclusive date ranges, existing conflict checks, and the ability to place multiple sessions on a day.

### Next: reliable focus and useful calendar days
- [ ] Return to Overview or explain the empty day when moving/removing the last placement active on a calendar-focused day; other planned branches must remain reachable.
- [ ] Improve calendar session visibility: macro, mezzo and micro currently occupy the first three visible slots, pushing sessions into '+ more'.
- [ ] Add a selected-day summary showing active macro -> mezzo -> micro, that day's sessions, and an Add session action for the selected date. Incomplete branches remain valid.

### Then: easier editing
- [ ] Replace a saved card while keeping its placement dates, reviewing any affected children and relationships before saving.
- [ ] Add undo for branch removal and date changes.
- [ ] Move a whole branch with its children, showing all proposed dates and conflicts before saving.
- [ ] Support explicitly accepted parallel blocks after defining main/supporting roles, scope rules and how acceptance is stored. Parent date bounds remain enforced.
- [ ] Repeat a micro block into the next available period, optionally including sessions, with a date review before saving.

### Smaller improvements
- [ ] Remember calendar position, selected day, tree view/size and useful focus when switching tabs.
- [ ] Protect unfinished edits when closing an editor, switching cards or leaving My Plan.
- [ ] Subtly identify Free choice cards in the plan so users can recognize a deliberate selection outside the parent's library links.

## Later
- Consider a compact timeline and quiet indicators of unplanned gaps. Gaps are normal; never require a complete tree.
- Consider the tree view in other tabs after the My Plan interaction settles.
- Accounts, cloud sync, import and export remain future product decisions.
