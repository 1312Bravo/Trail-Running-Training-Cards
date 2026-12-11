# My Plan

## Goal
Build a dated tree of training cards that can grow gradually. The calendar below uses the same placements.

## Decisions
- All app-owned date labels and calendar popups use English explicitly. Use a shared styled picker instead of the browser date popup, which follows system language.
- Work in the Desktop repository on app/features.
- Apply the new tree to My Plan first. Build pathway keeps its existing selection flow.
- One macro can contain multiple mezzo blocks, each mezzo multiple micro blocks, and each micro multiple sessions.
- Start with one card and add children or siblings when needed. Never require a complete tree.
- Show a date range above every planned card. Use a single day for sessions.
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
- [x] Essential date form: start date plus duration, centered underlined Duration and End date selectors below the fields, top-aligned recommended duration, a prominent centered start/end range and plain-English weeks/days duration, and a centered Save to plan text action using the shared card-selection styling.
- [x] Edit dates and remove branches with an inline confirmation.
- [x] Existing calendar remains below, backed by the same placements.
- [x] Preview the tree on desktop and phone, including persistence and multiple siblings.
- [x] Check a Macro with two Mezzo siblings, a Micro and session, branch collapse, parent-date protection and branch removal. Remove sample placements after checking.

## Maintenance
- [x] Separate calendar rendering/navigation from plan persistence and editing.
- [x] Centralize English date helpers and date-only arithmetic in dates.ts.
- [x] Split calendar, tree and schedule CSS and consolidate old overrides.
- [x] Remove unused decoders from the retired per-day selector flow; preserve active placement storage.
- [x] Index tree children once per render and count descendants only when confirming removal.
- [x] Update the app README with current behavior and source ownership.

## Later
- Refine the connected calendar and the relationship between selected dates and tree focus.
- Consider the tree view in other tabs after the My Plan interaction settles.
- Consider moving whole branches and bulk date adjustments.
- Accounts, cloud sync, import and export remain future product decisions.
