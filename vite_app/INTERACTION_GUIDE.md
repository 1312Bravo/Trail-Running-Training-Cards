# Interaction rules

Read this alongside [UI style rules](UI_STYLE_GUIDE.md) before changing interactions. The existing views are the reference for behavior.

## Navigation and state

- Keep the active app mode visible in the header. Preserve each mode's working selections when switching modes unless the action explicitly resets them.
- Keep shared state in the app shell when multiple modes use it. Keep temporary editor state in the owning feature.
- Use explicit actions for opening, selecting, replacing and removing cards. Opening details must not also select or save a card.
- When following a card reference, retain a return path. Reset the detail scroll position when the displayed card changes.

## Discovery

- Put search, level and philosophy filters above results. Show active filters and provide clear controls. Preserve the existing shared search and relationship rules.
- Reset pagination when the result set changes. On page change, return to the start of the result region.
- Show counts where available. Explain empty results and offer a way to clear filters. Distinguish an empty library from no matches.
- Keep multi-select filters open while choosing options. Support outside dismissal and Escape using the shared details hook.
- Select a card type before refining cards. Generate filter choices from the loaded cards and hierarchy. Combine choices within one filter with OR and different filters with AND, including focus tags. Preserve each type's discovery selections when switching types. Coaching philosophies and focus tags remain shared across modes.
- Use the shared card search engine in browsing, session discovery and plan pickers. Default to Names & tags; offer All card text for guidance searches. Duration filters match written ranges without inventing prescriptions.

## Dialogs and edits

- Use the shared Modal for details and confirmations. Support the close control, Escape and backdrop dismissal where appropriate. Restore focus to the invoking control.
- For destructive actions, name the affected item and explain consequences before confirmation. Provide a clear cancel action. Avoid implicit deletion.
- Validate edits as the user changes relevant fields. Explain conflicts near the form. Keep user input available when validation fails.
- Suggest dates without silently moving saved placements. Require an explicit save to commit changes. Report persistence failures visibly.
- Keep keyboard focus inside modal dialogs. Avoid stacking dialogs when replacing their content is sufficient.

## Review

Check keyboard and pointer operation, cancellation, invalid input, empty results, switching modes, and return navigation. Verify that opening a preview leaves saved data unchanged. For plan changes, check persistence and date conflicts.
