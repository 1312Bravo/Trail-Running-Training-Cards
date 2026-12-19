# Accessibility rules

Apply these rules to new and changed UI. Review the actual rendered view with keyboard navigation as well as pointer input.

- Use semantic headings in a logical order, landmarks for navigation and main content, native buttons for actions and anchors for URLs.
- Give each input a programmatic label. Give icon-only buttons a meaningful accessible name. Hide decorative icons and card pips from assistive technology when equivalent text is present.
- Keep focus visible. Use the shared focus outline or an equally visible component indicator. Never suppress focus without a replacement.
- Use `aria-pressed` for toggle buttons, `aria-current` for the current page and `aria-expanded` for custom disclosure controls. Keep the exposed state synchronized with the visible state.
- Give dialogs a meaningful name. Keep focus inside while open, support Escape, and return focus to the trigger when it still exists. Do not leave keyboard focus behind the overlay.
- Use text or shape alongside color for selection, completion, errors and plan levels. Keep text readable against its background. Check contrast when introducing colors, especially for small metadata.
- Aim for 2.75rem touch targets on mobile. Allow text to wrap and layouts to reflow at narrow widths and increased zoom. Keep horizontal scrolling local to the relevant region.
- Associate validation messages with fields and announce important asynchronous status changes through an appropriate live region. Avoid announcing every keystroke.
- Respect reduced-motion preferences when adding animation or smooth scrolling.

## Review

Tab through the changed view in both directions. Open and close dialogs with the keyboard. Check names and states in the accessibility tree, zoom to 200%, and inspect a narrow mobile viewport. Verify errors and selected states remain understandable without color.
