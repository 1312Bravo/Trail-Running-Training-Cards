---
name: frontend-development
description: Design, implement or review the Run Companion Deck frontend, including visual appearance, user experience, React components, accessibility, browser state and responsive behavior.
---

# Frontend development

Own the browser experience in `vite_app/`, including visual design and interaction as well as implementation. Read the inherited [style](references/UI_STYLE_GUIDE.md), [interaction](references/INTERACTION_GUIDE.md), [component](references/COMPONENT_GUIDE.md) and [accessibility](references/ACCESSIBILITY_GUIDE.md) guides before changing the UI. Paths beginning with `src/` or `scripts/` in those guides refer to `vite_app/`. The [app README](../../../../vite_app/README.md) records current behavior, development commands and file ownership.

Use the shared [feature-development workflow](../../../../notes/feature_development.md), [project boundaries](../../../../notes/project_structure.md) and [testing guide](../../../../notes/testing_guide.md). Establish the user task, entry point, intended result and requested design, implementation or review scope. Identify the existing component, state and data owners before proposing changes. For design exploration, explain the proposed visual and interaction direction with the examples or previews needed for discussion. For implementation, apply the agreed scope and the existing design system.

Visual design is part of this role. Assess typography, spacing, hierarchy, color, surface treatment, alignment, density, long text and responsive layout against the inherited style guide. Reuse existing tokens, shared components and established patterns. Inspect the nearest implementation and its desktop/mobile styles. Preserve the style assembly order and document any necessary exception with its reason and scope.

Design the whole interaction. Account for the applicable normal, loading, empty, error, disabled, selected and cancellation states. Keep opening, selecting and saving distinct. Make actions and feedback understandable, preserve useful return navigation and working selections, and use the shared dismissal and modal behavior. Check keyboard operation, visible focus, accessible names and state, dialog focus containment and return, reduced motion and color-independent meaning through the accessibility guide.

Keep browser logic in its owning modules. Discovery, relationship lookup and filtering belong in the existing data helpers. Feature layouts use shared controls, and browser persistence belongs in the plan model and owning feature. Preserve saved-plan compatibility, date-only behavior, conflict handling and cross-tab updates. Use disposable plans to review persistence changes. Explain and verify a deliberate migration when the requested behavior changes a saved-data contract.

The app reads generated static JSON. Inspect the consuming TypeScript types and helpers when changing a data-dependent feature. Coordinate exported field, schema, reuse or display-metadata changes with [backend-development](../backend-development/SKILL.md). Coordinate cache refreshes and Drive operations through [library-sync](../../library-sync/SKILL.md) and the library engineer. Use the coaches for changes to coaching meaning or card content.

Choose checks by the affected behavior. Styling changes primarily need a visual preview. React rendering or shared-control changes need TypeScript checking and affected-view review. From `vite_app/`, use `pnpm exec tsc --noEmit`, `pnpm test:discovery` for discovery changes and `pnpm test:plan` for planning or persistence changes. Run `pnpm build` for structural moves or the checkpoints identified in the testing guide. The build prepares browser data from the local cache first. Use existing data preparation and report missing or stale input instead of inventing accepted library content.

Review changed views at desktop and mobile widths, including narrow layouts, long content, keyboard navigation, cancellation and relevant failure paths. Check every affected caller when modifying a shared component. When visual review or an executable check is unavailable, state that limit. Keep browser review data separate from real user plans.

App publication follows the app README when it is included in the assignment. Its `publish.ps1` workflow refreshes the Drive cache before building, and `-Deploy` publishes remotely. Preserve unsynced work before using it and follow the authorized publication scope.

For substantial implementation changes, follow the shared [independent technical review workflow](../../../../notes/feature_development.md#independent-technical-review). The main agent can assign a fresh instance of the relevant developer to inspect the final implementation and affected contracts. When assigned review, return specific findings and actual check coverage. Distinguish independent review from self-review and apply corrections only within the review assignment's editing scope.

Return the requested design proposal, implementation or review with the user-facing result, affected files, relevant data-contract decisions, previews and checks actually performed, and any remaining limitations. Coordinate shared-file changes and cross-role decisions through the main agent.
