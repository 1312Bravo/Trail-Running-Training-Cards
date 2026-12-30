# Frontend review

Initially reviewed commit `c29af78` on the isolated `frontend-review` branch. The findings below describe the original defects. The authorized fixes and their verification are recorded at the end of this report.

## Findings

### P2 — Card details allow keyboard focus to leave the dialog

Location is `vite_app/src/components/Modal.tsx`, lines 38–43. Related markup is in `vite_app/src/detail.tsx`, lines 194–206.

Open Base Development from Explore cards. Keep the linked-card groups collapsed. Focus the final visible Alternative group button, then press Tab. Browser inspection showed `document.activeElement` becoming the page body while the dialog remained open. Shift+Tab from Close also failed to reach the last visible control.

The focus trap includes buttons within hidden reference lists when calculating its boundary controls. Its final candidate cannot receive focus. Keyboard users can lose their position or reach background controls while the page is presented as modal.

Calculate the boundary from visible, enabled, keyboard-focusable controls. Include native form controls and recover focus if it moves outside the active dialog. Verify both Tab directions with collapsed and expanded reference groups and philosophy notes.

### P2 — Card previews during draft placement dismiss both dialogs and lock page scrolling

Locations are `vite_app/src/plan/PlaceDraft.tsx`, lines 86 and 96, `vite_app/src/App.tsx`, line 122, and `vite_app/src/components/Modal.tsx`, lines 32–49.

In Plan, open Build a block. Start a Micro draft, select a card, and save it. Choose Add to My Plan, then Choose macro. Open a card from this picker and press Escape in its detail dialog.

Browser inspection confirmed two dialogs before Escape and zero afterward. The page body retained `overflow: hidden` after both dialogs closed. This dismisses the placement flow, loses its temporary choices, and prevents normal page scrolling until reload.

Both mounted Modal instances respond to the same window key event and independently restore the previous body overflow value. Use a single dialog with return navigation, or coordinate active-dialog keyboard handling, focus and scroll locking. Verify that closing a preview returns to the intact placement flow and closing the final dialog restores scrolling.

### P2 — Escape in the move date picker also cancels the enclosing editor

Locations are `vite_app/src/components/Modal.tsx`, line 36, and `vite_app/src/plan/DatePicker.tsx`, line 95.

Open Move block on a scheduled placement, then open New start date. Press Escape while a day has focus. Browser inspection confirmed that the entire Move block dialog disappeared, instead of leaving the editor open after closing its date picker.

The shared window Escape handler also processes Escape originating in the native modal date picker. The same composition occurs in other custom dialogs that contain DatePicker, although those callers were not individually reproduced.

Dismiss only the active dialog. Account for native modal children in the shared handler or stop propagation of their cancellation event. Verify Escape closes the picker first, preserves the editor values and focus, and allows a second Escape to close the editor.

## Review coverage

An independent frontend_developer agent inspected the source for app navigation, Explore cards, Find a session, philosophy and library views, discovery/filter helpers, shared controls/cards/Markdown/details, Build pathway, Build a block, draft placement and PlanTree. The coordinating agent reviewed scheduling and persistence source and reproduced the findings in Chrome.

Browser checks covered all four current main modes, Browse cards and By philosophy, library group expansion, session search and empty-result recovery, card and philosophy details, reusable Micro draft creation and parent selection, Macro scheduling, save/reload, edit cancellation, Move block and date-picker arrow-key navigation. Desktop screenshots and mobile previews at 380px and 320px were inspected. The inspected narrow views showed no horizontal page overflow. The browser viewport override was reset afterward.

The review used a copy of the existing generated library bundle containing 375 cards. Its freshness against Google Drive was not established. Dependencies were reused from the existing installation through a local junction. No Drive operations or library-content edits were performed. Disposable browser data was created only on the dedicated review origin `http://127.0.0.1:5188`.

The initial development preview blocked web fonts because the dependency junction resolved outside Vite's serving allow list. After finding that environment issue, the coordinating agent rechecked the production build with bundled fonts, including desktop Explore, mobile session discovery and scheduled plan at 380px, and philosophy cards at 320px. The reported dialog reproductions are independent of font loading.

## Executable checks

- TypeScript checking passed with `node node_modules/typescript/bin/tsc --noEmit`.
- Discovery checks passed, 23 of 23, with `node scripts/test-discovery.mjs`.
- Planning checks passed, 66 of 66, with `node scripts/test-plan.mjs`.
- The Vite production frontend build passed with `node node_modules/vite/bin/vite.js build` using the copied bundle.

Initial pnpm commands could not run because sandbox dependency-registration symlinks were denied. The equivalent installed Node entry points above completed successfully. The normal prebuild data-generation step was not run, so this does not verify the Python export pipeline.

## Limits

This was a broad source review and selected browser walkthrough, not exhaustive coverage of every interaction. Cross-tab races, storage failure injection, full four-level scheduling workflows, all tree views, year-calendar interactions, screen-reader use, 200% zoom, measured color contrast and every responsive breakpoint remain unverified in the browser. Existing automated checks cover several planning and discovery rules but do not cover the dialog findings.

## Fixes and verification

All three fixes live in the shared `vite_app/src/components/Modal.tsx`. Focus boundaries now use visible, enabled controls that participate in keyboard navigation. A focus listener recovers focus when it leaves the active dialog. Mounted panels share one scroll lock, and only the uppermost panel processes keyboard events. Covered panels become inert until the preview closes. Native modal date pickers retain keyboard and focus ownership while open. Stable callback references prevent parent rerenders from unregistering and reordering open panels.

The implementation retains a preview above the placement dialog so its temporary parent selections remain available. No plan storage or generated-data contracts changed.

The coordinating agent verified these behaviors in the production preview in Chrome.

- With Base Development reference groups collapsed, Shift+Tab from Close reaches Alternative and Tab returns to Close. With Alternative expanded, Shift+Tab reaches its Maintenance link and Tab returns to Close. Escape restores focus to Open card and releases the final scroll lock.
- Opening a parent-card preview during draft placement makes the placement panel inert. Escape closes only the preview and restores focus to its Open card button. The placement picker remains available and body overflow remains hidden until placement closes. The preview close button follows the same behavior. Closing placement restores focus to Add to My Plan and clears the scroll lock.
- In Move block, the native date picker accepts arrow-key navigation. Escape closes only the picker, returns focus to New start date, and preserves the enclosing editor and dates. A second Escape closes Move block and restores focus and scrolling.

TypeScript checking, 23 discovery checks, 66 planning checks, and the production Vite build passed again using the installed Node entry points. The existing 375-card bundle was reused, with no Python data regeneration. Browser verification provides the direct evidence for the dialog behavior.

A fresh frontend_developer agent independently reviewed the implementation and relevant callers, then verified all three original bugs in Chrome. It found no material regression in the checked scope. Its placement check preserved a selected Base Development parent, an edited 13-week duration, the Linked source and an Aerobic search across preview Escape and close-button dismissal. The latter was repeated at 380 × 820 with no page overflow. It also checked the lower panel's inert state and modal semantics, native picker Tab navigation through Today and Close, the two-step Escape behavior, and both focus boundaries around collapsed philosophy notes. The viewport override was reset. These checks complement the coordinating agent's card-reference boundary checks above.

Verification remains limited to Chrome and the documented flows. No automated DOM regression suite or cross-browser run was added. The original broader review limits still apply outside these fixes.

## Tree clarity and planning reliability review

The Outline view now groups each placement's dates, coverage, title and level inside a lightly bordered card. Actions sit below a divider in muted text. Historical cards remain visually distinct. Path and Full tree retain their existing layouts. The frontend developer reviewed the tree in Chrome and checked keyboard Tab order.

The scheduled plan now compares the stored value with the last loaded value before saving. A change from another tab updates an idle plan. If an editor or move or duplicate dialog is open, the current edits stay visible and saving pauses until the user reloads the latest plan. Reloading discards those edits. An empty stored string is treated as unreadable for both plans and drafts. Removal confirmation stays open if saving the removal fails.

Chrome checks on a separate local review origin covered creating a macro, mezzo, micro and session, duplicating a week, replacing a session, moving a branch with its children, cancelling and confirming branch removal, and placing a reusable micro draft with its parents. A two-tab check verified that an unsaved duration remained visible after the other tab saved, and that reloading loaded the newer plan. The preview uses the existing 375-card bundle.

The production build, TypeScript check and planning tests passed. Browser storage failures were reviewed in code and covered where possible by storage helper tests. They were not injected in the browser. The plan's localStorage comparison and write are separate operations, so simultaneous writes can still race. Screen-reader and Firefox/Safari checks remain outstanding.

## Adding a block to a covered parent

New child blocks default to the day after the last scheduled child when a full requested duration fits. The existing gap search can find an earlier free range when needed. A fully covered parent has no automatic date range. The scheduling form lists the blocks occupying the parent, including those hidden by status filters, and offers date editing or a returnable view of the full tree. Explicit overlap choices remain available.

Chrome verification used a disposable plan with four consecutive mezzo blocks. It confirmed the full-parent message, distinct date labels, tree reveal and return after filtering the parent out. Extending the parent explicitly produced a next-day suggestion that saved successfully. TypeScript, 70 planning checks, the production build and `git diff --check` passed. A frontend developer independently reviewed the scheduling and navigation changes.
