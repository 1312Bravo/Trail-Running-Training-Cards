# Shared component rules

Read [UI style rules](UI_STYLE_GUIDE.md) and [interaction rules](INTERACTION_GUIDE.md) before adding a component. Inspect the existing implementation and its callers first.

| Need | Existing component | Use |
| --- | --- | --- |
| Card preview | CardPreview, CardsGrid | Shared card hierarchy, actions, tags and level pips |
| Paginated results | PaginatedCards, Pagination | Reuse the grid and paging behavior |
| Level selection | ScopeTabs | Level labels and counts |
| Philosophy and active filters | ProfileFilter, ActiveFilters | Multi-select and removable filters |
| Card discovery | CardSearchFilters | Type-specific multi-select filters, query scope, option counts and removable selections |
| Dialog | Modal | Focus, dismissal and scroll handling |
| Formatted prose | MarkdownContent | Shared Markdown presentation |
| Parent selection | PathwaySteps | Shared hierarchy selection |
| Date selection | DatePicker | Date-only calendar and keyboard controls |
| Plan scheduling | BlockScheduleForm | Date entry, suggestions and validation |

## Ownership

- Shared components live in `src/components/` and are exported through its index. Plan-specific components live in `src/plan/`.
- Feature layouts live in `src/features/` or the existing pathway and plan modules. Pass state and callbacks into reusable components when the caller owns the state.
- Keep field formatting in `presentation.ts` and discovery rules in `data.ts`, `discovery.ts` and `cardFilters.ts`. Avoid implementing search or hierarchy logic inside visual components.
- Prefer extending a shared component with a small, meaningful option when behavior is genuinely shared. Keep a feature-specific wrapper when only layout or orchestration differs.
- Create a new shared component when multiple callers need the same behavior and the interface can be explained clearly. Avoid general-purpose wrappers for a single element.
- Keep CSS in the owning stylesheet. Reuse shared classes and tokens. Preserve the import order in `styles.css` and plan style assembly.

## Review

Before adding markup, search for the equivalent component. Check its props, keyboard behavior, mobile styles and existing callers. After changing shared components, preview each affected context and check for regressions in selection, focus and layout.
