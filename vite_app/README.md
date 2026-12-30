# Run Companion Deck

UI work follows the [style](../.agents/skills/app-development/frontend-development/references/UI_STYLE_GUIDE.md), [interaction](../.agents/skills/app-development/frontend-development/references/INTERACTION_GUIDE.md), [component](../.agents/skills/app-development/frontend-development/references/COMPONENT_GUIDE.md) and [accessibility](../.agents/skills/app-development/frontend-development/references/ACCESSIBILITY_GUIDE.md) guides.

Run Companion Deck is the browser app for browsing the training-card library, exploring coaching philosophies, and building training pathways.

The Python package remains responsible for Google Drive sync, JSON validation, card schemas, and library authoring. The web app reads a public static bundle prepared from the validated local cache; no Drive credentials are used by the browser.

## Local development

Install the web dependencies once:

```powershell
pnpm install
```

Prepare the browser data from the validated local Drive cache and start the app:

```powershell
pnpm prepare:data
pnpm dev
```

Create a production build with:

```powershell
pnpm build
```

The generated `public/data/library.json` is ignored by Git because the accepted card library remains in Google Drive and the local cache remains a working copy.

## Session discovery and checks

Choose a card type first in Explore cards. Browse cards and By philosophy share that choice and its filters. Each type retains its own search, phase and duration selections when switching types; coaching philosophies and focus tags remain shared across modes.

Explore, Find a session and plan card pickers use the same search and filter engine. Names & tags searches names, tags, session families and linked training phases, ranking title matches first. All card text also searches written coaching guidance and workout options. Multiple search words combine, so `base easy` can find easy sessions in a base phase without matching incidental warm-ups in harder workouts. Phase labels match whole words so `base` does not match `effort-based`.

Every card type has Focus, Training phase, Duration and Coaching philosophy. Micro adds Training block and uses Focus / week purpose for the written focus tags. Session adds Session type and Activity / variation; the latter lists named main-workout options, while terrain keywords are available under Focus. No experience-level filter is used. Choices are generated from the loaded cards and hierarchy, not a maintained list of phase names, focus tags or workout types. A refreshed library automatically contributes new options.

All menus allow multiple selections. Choices within a filter use OR; different filters use AND. Counts apply the other filters while leaving the menu's own group unrestricted. Zero-count choices remain selectable, and selected values remain visible even if they no longer occur in the current card source. Remove individual selections beneath the controls or use Clear filters. Menus support option search, outside dismissal, Escape and an explicit Done action.

Duration choices are generated within the written ranges, in weeks for macro/mezzo, days for micro, and 15-minute steps for sessions. Short ranges with no standard step contribute their starting duration. Other weeks/days/minutes accepts a custom positive duration. A selection matches a card whose written overall range includes it; `+` keeps the upper end open. A rest choice appears when a card specifies no exercise. Unrecognized duration prose is not guessed. Session ranges can cover several variations, so open the card to check the individual workout option.

Philosophy filters include explicitly inherited and reused cards as well as that philosophy's own cards. Shared cards retain their original coaching provenance. Parent search context stays inside the selected philosophy and follows hierarchy references and reuse metadata. Support and sequencing references do not create phase ancestry. Card library uses the same context inside each philosophy group.

After preparing the current data, run `pnpm test:discovery` for filtering, phase isolation, workout-option search, and pathway reachability checks. From the repository root, run `py -m training_cards.scripts.cache.audit_session_content` to check standalone selection guidance and written workout durations.

Run `py -m training_cards.scripts.cache.audit_pipeline` after hierarchy, weekly content, or reuse changes. It checks every effective philosophy from macro to session, week guidance, reviewed recovery exclusions, and essential session roles. Conditional reference tags appear as tooltips on linked cards in the detail view.

## My Plan

Open My Plan after Build pathway. Start with a macro card, choose its dates, and use the add actions to grow mezzo blocks, micro blocks, and sessions when needed. Multiple sessions can share a day. Child pickers default to Linked cards from the selected parent. Free choice shows the remaining cards at that same level, with the same search, tag and philosophy filters. Free choices stay within the parent dates; they do not change library relationships.

Outline shows a compact tree of titles, dates, block types, and stars. Branch shows one chosen placement and its ancestors with larger previews. Show whole plan clears branch focus and returns to the outline. Full tree uses smaller versions of the shared card preview and offers the tree size control. Card proportions remain fixed.

Each tree level has its own In progress / Future / History / Full selectors immediately above its cards. Macro filters sit above the root cards; mezzo, micro and session filters sit above their sibling groups. A level's setting is shared across its groups and leaves other level settings unchanged. In progress is the default at every level, with the current period first, then future, history and the full plan. Filtering a parent hides that branch and its descendants; filtering a child level leaves its visible parents in place. Empty groups keep their selector and explain that no cards match. Reset filters restores Full at all levels; Show whole plan also clears branch focus. The same filters work in Overview, Branch and Full tree, and opening a calendar branch restores Full so every planned card on that day is reachable. Filters only change the view, never saved placements. Tree actions, titles, tags and size controls are plain at rest and underline on hover or keyboard focus. View and level selectors underline only the selected option, close beneath the text; unselected selectors stay plain even on hover, with keyboard focus outlines retained.

History includes ended placements and checked sessions; elapsed dates alone never mark a session complete. History items are gray throughout, including dates, duration notes, card previews, and clickable actions; actions remain usable with gray hover feedback. Only In progress has a gold side line. Future placements use the standard card and title styling. Period names remain in the selectors and screen-reader text rather than visible labels on each placement. Completed sessions enter History independently of their ongoing parents.

Choose a start date and either a duration or an end date. Macro and mezzo duration inputs use weeks; micro uses days; sessions use a single date. The date range summary always uses weeks and days. The calendar popup, dates, and controls use English regardless of the browser language. New placements suggest a full-duration free range, preferring the selected calendar day or a later gap, then an earlier gap within the parent. If nothing fits, the form explains the available room without reducing the requested duration or moving saved cards. Manually chosen dates stay fixed; Use suggested dates explicitly restores an available suggestion. Save to plan commits the choice. Open card shows existing card details; Edit dates revises a saved placement.

Child dates must stay inside their parent, and blocks at the same level cannot overlap. Live date checks explain overlaps, exact shared dates, parent limits and children affected by an edit. View details opens a centered popup with a blurred backdrop. Duplicate sessions show a warning, and other same-day sessions show an informational note; both remain saveable. Checks never move or trim existing placements. Removing a card asks for confirmation and removes its child branch too. Missing library cards retain their dates.

The calendar uses the same placements as the tree. Selecting a day opens a centered popup and keeps the calendar scroll position. Its Macro/Mezzo/Micro selector shares the Build pathway component, with Open card actions above the day's session previews. The popup date includes the weekday, with previous/next-day arrows that keep the calendar month synchronized. Missing-level add actions sit in their own selector; Add session stays beside the sessions. Open tree branch explicitly navigates to the matching tree branch. Add session starts on the selected day; incomplete or empty days can add the next missing level. If edits or removals empty a focused day, Overview reappears with a small dated note. A removed manually focused branch also returns to Overview; valid remaining day branches stay open. Month puts session titles first, with small colored marks for active macro/mezzo/micro blocks and a count for additional sessions. Phone cells use session counts to stay readable; block-only days show the most specific active block. Year marks days with sessions more prominently. Whole-week rows, quiet weekend shading and selected/today indicators keep the calendar easy to scan. Today uses a gold underline. Level accents progress from charcoal to gold for sessions, with neutral text. Navigation arrows appear above and below the calendar.

Each planned session has its own completion check in the day popup, available on its date and earlier dates. Checks can be corrected later and save with the plan. Repeated cards are tracked separately. The calendar shows completed session checks and daily progress. Editing a session without changing its day keeps its check; moving it to another day clears completion.

Plans save in localStorage for this site's address, browser profile, and device. Local development addresses and the published site have separate plans. Clearing site data removes the saved plan. Saving failures pause or report the change rather than silently discarding data. Changes from another browser tab update this view and close a stale editor.

Run `pnpm test:plan` for date conflict, overlap, hierarchy and saved-plan compatibility checks.

## Source ownership

- `src/App.tsx`: app state, library loading, shared filters and detail navigation. Tab-specific state stays here so switching tabs preserves selections.
- `src/app/`: header/navigation and contact footer.
- `src/features/`: controlled Browse, Today session, Card library and Coaching philosophies tab layouts. Build pathway remains in `src/PathwaySelector.tsx`.
- `src/components/`: shared cards, filters, level tabs, pagination, markdown and modal controls, exported through one index. Reuse `PaginatedCards` instead of repeating page calculation and grid markup.
- `src/hooks/useDismissableDetails.ts`: shared outside-click and Escape behavior for information/filter dropdowns.
- `src/presentation.ts`: field labels and detail-value formatting.
- `src/styles.css`: ordered imports of shared styles in `src/styles/`. Keep responsive overrides last to preserve the cascade.
- `src/data.ts` and `src/discovery.ts`: card lookup, relationships and discovery rules.
- `src/plan/MyPlan.tsx`: plan placements, browser persistence and editor coordination.
- `src/components/PathwaySteps.tsx`: shared parent-card selector for Build pathway and calendar day details.
- `src/plan/PlanDay.tsx` and `PlanDay.css`: selected-day popup, parent links, session previews and explicit planning/tree actions.
- `src/plan/PlanCalendar.tsx` and `PlanCalendar.css`: month/year rendering and calendar navigation.
- `src/plan/PlanTree.tsx` and `PlanTree.css`: tree views, branch focus, collapse, scale and actions.
- `src/plan/BlockScheduleForm.tsx` and `BlockScheduleForm.css`: date selection and scheduling form validation.
- `src/plan/PlanCardPicker.tsx` and `PlanCardPicker.css`: Linked / Free choice source selection, parent-aware filtering and shared card choices.
- `src/plan/PlanConflicts.tsx` and `PlanConflicts.css`: live date feedback and detailed conflict explanations.
- `src/plan/DatePicker.tsx` and `DatePicker.css`: shared English calendar popup and keyboard navigation.
- `src/plan/suggestions.ts`: full-duration gap finding, selected-day priority, parent bounds and room explanations.
- `src/plan/dates.ts`: English date labels, formatting, date-only arithmetic and duration summaries.
- `src/plan/model.ts`: placement types, active storage key, decoding and hierarchy/range validation. Preserve the active storage format when changing UI code.
- `src/plan/plan.css`: shared plan/editor layout and component stylesheet imports. Keep component rules in their owning file rather than adding overrides at the bottom.

Add future tab layouts in `src/features/`, reuse shared controls, and keep app-wide state in the shell when it must survive tab changes. The repository boundaries are described in `../notes/project_structure.md`.

## Publish updated cards

After cards change in Google Drive, run this from the repository root:

```powershell
./vite_app/scripts/publish.ps1
```

The command downloads and validates the current Drive library, builds the Vite app, and creates `vite_app/training-cards-vite-dist.zip`. In the [existing Netlify project](https://app.netlify.com/projects/run-companion-deck), upload that ZIP as a new deploy. Upload to this project so the public URL stays `https://run-companion-deck.netlify.app/`. The ZIP and downloaded card cache are ignored by Git.

To publish from the same command, set a Netlify personal access token in your local terminal and add `-Deploy`:

```powershell
$env:NETLIFY_AUTH_TOKEN = "your-token"
./vite_app/scripts/publish.ps1 -Deploy
```

The script sends the built ZIP to the existing Netlify project and waits for Netlify to report that it is live. Keep the token in your terminal or a private credential store; do not put it in Git or the app's public environment. This deployment remains manual or command driven until a separate continuous deployment workflow is configured.

### Build Plan

Build Plan stores one reusable browser draft under run-companion-deck.builder.v1. Start at Macro, Mezzo or Micro, set durations and relative day positions, and add child blocks through the shared plan tree and card picker. My Plan keeps its existing dated storage format.

Placement accepts an existing immediate parent or walks through creating missing Macro and Mezzo blocks. It suggests dates, validates hierarchy and overlaps, checks for concurrent plan changes, and writes independently identified scheduled copies only after confirmation. The reusable draft is retained. The builder supports one draft at a time. Overlaps are reviewed during placement using the same intentional-overlap choice as My Plan.
