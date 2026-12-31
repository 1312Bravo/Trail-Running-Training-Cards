# Run Companion Deck UI rules

This guide governs new and changed UI in `vite_app`. Read it before designing a feature or changing presentation. The current CSS and components are the implementation reference. The rules below capture their shared conventions and view-specific exceptions. Where existing code differs, check the relevant view before changing it. Avoid broad restyling as part of a feature change.

## Design and color

- Use a white page and white surfaces. Let typography, spacing and thin rules organize the interface. Reserve framed surfaces for card previews, dialogs, and content that needs clear grouping.
- Use `var(--ink)` for primary text, `var(--muted-ink)` for supporting text, `var(--line)` for separators, and `var(--soft-surface)` for quiet grouping. Definitions live in `src/styles/foundation.css`.
- The shared accent is `var(--card-gold)` (#b99a3f). Use it for selected controls, link underlines, card borders, and small indicators. Hover underlines commonly use #8f7428. Avoid large saturated fills and new accent colors without a specific semantic need.
- Keep borders thin, usually 1px. Use 6px radii for menus, 8px for inset sections, 12px for preview cards, and 16px for desktop dialogs. Use square edges for tabs, text actions, fields and tables.
- Shadows belong mainly to cards, floating menus and dialogs. Follow the existing low-opacity shadows. Avoid adding shadows to ordinary rows and section headings.
- Use semantic colors sparingly. Existing errors use warm red/brown tones. Plan levels use the established `--plan-color` and `--plan-tint` pairs in `src/plan/plan.css`. Always provide a text or shape cue alongside color.

## Typography

- The base family is Source Sans Pro with a sans-serif fallback. Inherit it for controls and body copy. The app title uses Nunito Sans with the base family as fallback.
- Keep the app title centered, medium weight, with the deck mark and subtitle flanked by short gold rules. Its desktop size is `clamp(2.25rem, 4.6vw, 3.35rem)`.
- Use Georgia for philosophy card titles and the first heading of Markdown documents. Keep ordinary card titles in Segoe UI or Trebuchet MS with a sans-serif fallback. Preview titles use 1.16rem, weight 400, centered.
- Use roughly 0.88–0.98rem for reading text, with line heights around 1.4–1.5. Detail headings generally use 1.1–1.35rem and weight 600. Supporting metadata generally uses 0.7–0.84rem.
- Use uppercase, spaced lettering for section labels and compact metadata where existing components do so. Keep sentences, action labels, and normal field values in sentence case. Avoid uppercase paragraphs.
- Center titles and short summaries when the surrounding view is centered. Left-align long prose, field values, lists, and table content. Allow long names to wrap.

## Page structure and spacing

- Use `app-shell` for the shared page. Its desktop width is `min(100% - 2rem, 92rem)` with 3.1rem top and 4rem bottom padding. Keep content within the existing shell.
- Keep the header, mode navigation, feature controls, results, and footer in that order. Place feature-specific controls immediately above the content they affect.
- Center most toolbars and reading areas. Existing widths are around 980px for navigation and filters, 660px for detail prose, 432px for a preview card, and 1320px for My Plan. Choose the closest existing width for the same kind of content.
- Use rem for spacing and font sizes. Common gaps are 0.4–0.8rem inside controls, 1–1.5rem between related blocks, and 1.9–2.7rem between major regions. Use spacing and separators before adding another container.
- Use grid for aligned columns and repeated items. Use flex for rows of actions, wrapping tags and navigation. Use `minmax(0, 1fr)` where long content could force columns wider.
- Keep one clear reading order in the DOM. Avoid fixed heights for new prose unless the existing view explicitly uses a scrollable summary. Never clip essential text without a way to open the full content.

## Navigation and controls

- Main modes use `mode-tab` inside `mode-navigation`. Scope filters use `scope-tab` and show counts beneath the label. Selected tabs use `is-selected` and a gold bottom border. Leave inactive tabs plain at rest.
- Use `text-action`, `plain-button` or `button` for compact actions. Underline inline links and standalone text actions that need it for recognition. Quiet borders on card and philosophy actions, arrows on reference rows, and icons on footer links already identify those controls. Preserve the shared focus outline.
- Use a real button for actions and an anchor for navigation to a URL. Give icon-only controls an accessible name. Keep labels short and descriptive. Avoid making a whole card clickable when it contains other controls.
- Search and form fields use transparent backgrounds and a single bottom border. Keep labels visible for inputs whose purpose is not clear from nearby text. Use the existing profile picker and date picker patterns for comparable inputs.
- Disabled controls lose their underline and use reduced opacity where the component does so. Set the native `disabled` attribute. Represent toggle state with `aria-pressed` and the current page with `aria-current` where applicable.
- Preserve visible keyboard focus. The shared outline is 2px with a 2px offset. If a component uses a border for focus, ensure the focused control is still clearly identifiable. Do not remove focus styling without an equivalent visible indicator.
- Place active filters near the results and provide a way to remove or clear them. Keep result counts and empty states visible when filters produce no matches. Reset pagination when filters change.
- Card discovery uses the shared `CardSearchFilters` surface with a labeled search field, text scope actions, and a three-column grid of labeled filter disclosures that reflows to two columns on phones. Allow long labels to wrap. Reuse the philosophy menu styling and shared dismissal hook. Menus flip above their trigger when space below is limited. Keep selection counts in the triggers and removable selections immediately below the grid. Feature rules live in `src/styles/discovery.css`.

## Cards and detail views

- Reuse `CardPreview`, `CardsGrid`, `CardPips` and `TagLabels` from `src/components/Cards.tsx` for training-card previews. Keep the existing field labels and display configuration in use.
- Preview cards use a white-to-warm-white gradient, a gold border, subtle inset gold rings and a soft shadow. Desktop grids use two columns up to 432px each within 1020px. Center a single card. Standard cards have a 520px minimum height on desktop. Compact and mobile cards may shrink.
- Show the centered title first, with gold pips for the level. Macro has four, Mezzo three, Micro two and Session one. Pips are decorative and hidden from assistive technology. Show the written card type as well.
- Follow the title with the type and open action, then the highlighted summary, labeled fields and footer tags. Use a gold outlined summary with an 8px radius. Separate fields with thin horizontal rules. On desktop align labels and values in two columns.
- Put selection actions above previews when the user is building a pathway. Preserve the distinction between opening a card and selecting it. Interactive tags filter results and expose their selected state. Use noninteractive tags in read-only contexts.
- Detail views use a centered title, a small gold type label, a highlighted summary where present, and sections separated by rules. Use compact uppercase section labels and readable values. Group key facts in three columns on desktop and one on mobile.
- Use the existing reference list for linked cards. Show a clear return action when navigating through card references. Keep workout blocks and coaching notes visually distinct using their existing subtle borders and surfaces.

## Dialogs and floating content

- Use `Modal` for dialogs. Desktop panels are white, centered, up to 760px wide, with a thin border and soft shadow. Library previews use the narrower 540px panel. Confirmations use a centered 440px panel.
- The backdrop dims the page. Confirmation dialogs also use a light blur. Keep the close button in the upper right with an accessible label. Scroll the dialog body when content exceeds the available height.
- Preserve Escape dismissal, focus containment, focus return and background scroll locking. Use a meaningful dialog label. Use the confirmation variant for consequential choices and describe the action clearly.
- Floating menus use a white background, thin gray border, small radius and soft shadow. Keep them within the viewport and allow scrolling for long lists. Dismiss them when appropriate on outside interaction or Escape.

## Library, pathway and plan views

- Library groups expand in place. Use a disclosure indicator, a subtle divider, and full-width expanded content. Align table columns for name, description and metadata. On narrow screens put the name and description on their own rows.
- Philosophy cards use top and bottom rules, centered serif titles, compact text actions and a scrollable desktop summary. Let summaries flow naturally on mobile.
- Pathway selection displays the levels in order, with a label, selected title or empty state, and actions per level. Use vertical dividers on desktop. The selector may stick to the top on desktop and flows normally on mobile. Keep clear and replace actions explicit.
- My Plan uses the same text actions and gold selection marks. Calendar cells use thin grid lines, level markers and readable date numbers. Use the established level colors for markers and include a legend. Keep calendar navigation and view switching close to the calendar.
- Tree views use subtle connectors, compact text or preview nodes, and horizontal scrolling when needed. Preserve the distinct overview, branch and full views. Current placements use gold indicators. Historical placements use the existing muted treatment. Provide text for status where needed.
- Scheduling forms use underlined fields, a concise context label and a clear date or range preview. Reuse `DatePicker` and existing confirmation patterns. Keep errors close to the relevant form and explain how to resolve them.

## Responsive behavior

- Use the existing 760px breakpoint for the main mobile layout. At this width, stack card grids, library grids, philosophy grids and toolbar fields. Reduce shell top padding and retain side space.
- Keep all four main modes visible. At 480px and below, lay them out in two rows of two with the mode help control alongside. Wrap scope tabs. Increase common interactive targets to about 2.75rem where space allows. Use at least 1rem for mobile search input text.
- Stack preview field labels above values. Move pips into the title layout so long titles cannot overlap them. Let tags and actions wrap. Remove fixed card minimum heights on mobile.
- On mobile, detail dialogs sit near the bottom with safe-area spacing and scroll within the available height. Confirmations retain their centered treatment. Give the close button a generous target.
- Use two columns for the mobile pathway selector and one column for its detailed day summary where the existing view does so. Calendar layouts retain seven days and simplify cell content at narrow widths. Stack the year view's months at 540px and below. Check the calendar at 540px and 380px as well as the main breakpoint.
- Check the existing 420px and 440px adjustments for compact cards and scheduling fields. Avoid horizontal page overflow at 320px. Where a tree needs horizontal scrolling, confine it to the tree region.

## Implementation and review

1. Find the closest existing component and reuse its markup and classes. Inspect its desktop and mobile CSS before adding a new pattern.
2. Put shared rules in the appropriate file under `src/styles/`. Keep plan-specific rules beside the plan component. Preserve the import order in `src/styles.css`, with responsive overrides last. Scope new selectors to the feature when possible.
3. Use existing CSS variables for shared colors. Introduce a new token only when a repeated need cannot use an existing one. Avoid global element overrides for a single feature.
4. Review the normal, hover, focus, selected, disabled, loading, empty and error states that apply. Check keyboard operation, accessible names, long text and color-independent state cues.
5. Preview the changed view at desktop and mobile widths, including a narrow phone. Check that controls remain reachable, dialogs scroll, and text does not overlap. For styling-only changes, visual review is the primary check. Run the relevant build or focused checks when rendering logic changes.
6. If a feature needs an exception, document its reason and scope beside the implementation and update this guide when the exception becomes a reusable pattern.

## Reference files

- `src/styles/foundation.css` and `src/styles/responsive.css` define shared tokens, shell, controls and responsive rules.
- `src/styles/cards.css`, `pathway.css`, `library.css` and `details.css` define the corresponding views.
- `src/components/` contains shared card, tab, pagination and modal components.
- `src/plan/` contains calendar, tree, scheduling and plan styles. Check component CSS as well as `plan.css` before changing plan views.
