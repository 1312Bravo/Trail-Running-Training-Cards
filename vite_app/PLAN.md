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
- [x] Session date panel uses one prominent centered date picker, a singular heading and compact spacing. Remove the repeated date, 1-day summary, Single day recommendation and routine suggestion text; retain meaningful conflict feedback and the explicit restore-suggestion action. Calendar content discussion remains pending.
- [x] Child pickers default to Linked; Free choice shows other cards at the same level, excluding all linked and reused children. Search, tags and philosophy filters apply to both. All choices retain the parent date bounds and conflict checks; the library relationships stay unchanged.
- [x] Essential date form: start date plus duration, centered Duration and End date selectors below the fields, sharing the tree view tabs' selected-only underline, top-aligned recommended duration, a prominent centered start/end range and plain-English weeks/days duration, and a centered Save to plan text action using the shared card-selection styling.
- [x] Live date checks name overlapping blocks and exact overlap ranges, parent bounds, affected descendants, and duplicate placements. Same-day sessions show an informational note; duplicate sessions warn without blocking. View details uses the shared blurred popup.
- [x] Keep conflicting dates unsaved until corrected; checking never moves or trims another placement.
- [x] Edit dates and remove branches with a centered confirmation popup and blurred backdrop.
- [x] Existing calendar remains below, backed by the same placements, with centered top period navigation.
- [x] Calendar day clicks open a centered day popup without changing page scroll. Shared pathway-style Macro/Mezzo/Micro selectors open parent cards above the day's session previews. Open tree branch explicitly focuses all active placements and their ancestors; Show whole plan clears tree focus.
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
The user asked to retain this review and work through it step by step. Handle small fixes autonomously; discuss larger features or changes to planning behavior with the user before starting. This is the proposed order; detailed behavior can be refined before each increment.

### First: smarter date suggestions (completed)
- [x] Use an explicitly selected calendar day as the starting point when it fits the parent and current period rules.
- [x] Suggest a suitable free range within the parent, including gaps between siblings, instead of always appending after the last sibling.
- [x] Explain when the parent has no suitable room; do not jump back to its start and immediately create a conflict.
- [x] Keep the card's recommended duration visible. Do not silently shorten the duration or move existing placements to make a suggestion fit.
- [x] Preserve inclusive date ranges, existing conflict checks, and the ability to place multiple sessions on a day.
- [x] Keep manual start dates and custom end-date choices fixed. Offer an explicit Use suggested dates action; capture the preferred day when opening the editor so later calendar clicks do not shift an unfinished draft.
- [x] Check focused gap-finding tests and desktop/mobile flows, including full parents, shorter gaps, selected-day priority and manual recovery.

### Next: reliable focus and useful calendar days
- [x] Return to Overview with a quiet dated note when moving/removing the last placement active on a calendar-focused day; bring the tree into view and keep other planned branches reachable. Also reset a manually focused branch if its placement disappears. Keep valid day branches open while any active cards remain. Checked date moves, child-only removal, root removal, and an empty plan in isolated browser storage.
- [x] Improve calendar session visibility: Month shows up to two session titles plus an accurate overflow count, with thin colored marks for active blocks. Phone cells use readable session counts; block-only days show their most specific level/title. Year gives session days stronger marks. Keep English labels, centered navigation, complete week rows and day-to-branch behavior. Checked three sessions with all parent levels, 320px/390px layouts, year/month switching and branch opening in isolated storage.
- [x] Add a selected-day popup showing active macro -> mezzo -> micro, that day's session previews, and an Add session action for the selected date. Reuse PathwaySteps with Build pathway. Empty/incomplete days can continue from their deepest planned parent, and unavailable cards retain their dates. Close the popup before opening full card details to avoid stacked dialogs. Check desktop/phone layouts, scroll preservation, card opening, explicit branch navigation, empty days and Build pathway resets.
- Calendar interaction approved: a centered popup keeps the calendar position and exposes the parent names plus sessions. Date clicks never auto-scroll to the tree. Today uses a gold underline rather than a dark circle, and calendar accents progress from charcoal through warm gray/bronze to gold for sessions; text stays neutral. Month-cell contents can be refined further with the user.
- [x] Refine the day popup with restrained gold framing, date/action hairlines and app-style session section labels. Keep neutral text and the approved layout. Free choice uses the same brief descriptive note styling as Linked: Other [level] cards in the library; omit date-boundary wording.
- [x] Place Add macro/mezzo/micro in the matching empty selector; reserve Add session for the session heading. Include an English weekday and previous/next-day arrows in the popup. Keep the calendar month/year synchronized and return keyboard focus to the selected date on close. Checked 320px layout, December/January navigation, contextual actions and selected-day defaults without saving changes.

### Session completion and current/history styling - 2026-12-13
- [x] Add per-placement session completion checks in the day popup, enabled only today or earlier; allow first checks and later corrections. Persist through refresh without changing existing saved-plan compatibility. Keep repeated cards independent.
- [x] Show completion progress/checks in Month and Year and a Completed label in every tree view. Keep normal card proportions and neutral text with restrained gold accents.
- [x] Mark today's sessions and their active parent blocks in all tree views, independently of the calendar day being browsed, with a slim gold rail and matching connectors.
- [x] Gray past placements and completed sessions individually. Keep ongoing parents active and all historical cards reachable; elapsed dates alone never mark a session complete. Preserve completion on unchanged-day edits and clear it on rescheduling.
- [x] Add In progress / Future / History / Full selectors above each block level, defaulting every level to In progress. Full remains the explicit way to reveal all periods. Macro sits above the root cards; lower levels sit above their sibling groups. Each level has an independent setting shared across its groups. Parent filters hide excluded branches with their descendants; child filters leave visible parents in place. Keep empty-group controls reachable, provide Reset filters and Show whole plan recovery, and reset all levels to Full when opening a calendar branch. Check mixed level states, excluded ancestors, empty levels, all three views, grouped controls and 320px/390px layouts. Filters never alter saved placements.
- [x] History uses gray throughout each item, including dates, duration/completion notes, previews and clickable actions, with gray hover feedback. Only In progress has a gold side line. Future uses the standard card and title styling without extra decoration. Keep per-placement period names accessible to screen readers without visible labels. A completed session is History even today; its ongoing parents remain In progress.
- [x] Reduce tree underline clutter: actions, titles, preview tags and size controls underline on hover/focus only; view and level selectors underline only the selected option, close to the text. Retain hit areas, keyboard focus outlines and gray history styling.
- [ ] Consider archiving or a separate History window later; current filters never remove saved placements.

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
