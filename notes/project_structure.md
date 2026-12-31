# Project structure

Use this as the ownership reference when placing new code. For feature work follow [feature development](feature_development.md) and [testing](testing_guide.md). Browser presentation follows the inherited guides in [frontend-development](../.agents/skills/app-development/frontend-development/SKILL.md).

The project has three main responsibilities. Keep code with the responsibility it owns.

| Area | Owns | Entry points |
| --- | --- | --- |
| Training card package | Card schemas, serialization, validation, hierarchy and reuse | `training_cards/schemas/`, `serialization.py`, `pathway.py`, and the three reuse modules |
| Storage and publishing workflow | Local JSON working cache, validated bundles and explicit Drive operations | `json_store.py`, `cloud_store.py`, `google_drive_client.py`, and `training_cards/scripts/`. Agent workflow lives in [library-sync](../.agents/skills/library-sync/SKILL.md). |
| Browser app | Card discovery, details, pathway selection and personal planning | `vite_app/src/` and `vite_app/README.md` |

## Python boundaries

- `training_cards/json_store.py` owns local file and bundle operations and their validation. Its public imports remain compatible with existing scripts and tests.
- `training_cards/display_config.py` owns generated display labels, preview fields and detail order. Its builder takes the schema version from the storage layer; presentation metadata does not import storage code.
- `training_cards/cloud_store.py` coordinates explicit cloud transfers through the Drive client. Local UI work should not trigger cloud writes.
- Reuse and pathway modules own card relationships. Keep those rules separate from app presentation and storage transport.
- `training_cards/scripts/` provides thin commands grouped by cache, cloud, authoring, workflow and reporting tasks. Shared behavior belongs in package modules.
- `.agents/skills/coaching-philosophies/` owns shared coaching guidance and philosophy interpretation/source references. `.agents/skills/card-authoring/references/` owns authoring and hierarchy guidance. `training_cards/cards/card_matrix.md` owns card taxonomy. Source code organization should not change those decisions.

## Browser boundaries

- Keep domain rules in the Python package or browser data modules that already own them. Review both sides of any generated data contract when changing fields.
- Keep browser persistence and compatibility handling in the plan model and its owning feature. Avoid storage writes from reusable visual controls.
- Prefer dependencies pointing from feature layouts to shared controls and data helpers. Keep shared controls independent of individual feature screens.

`App.tsx` coordinates shared state and navigation. Individual tab layouts live in `src/features/`, while `src/components/` contains reusable card and control surfaces. The header and footer live in `src/app/`. The detailed file map is in the app README.

Keep level tabs and paginated card lists shared across screens. Put view-specific selection and filtering choices in their owning tab; retain the existing search and hierarchy rules in `data.ts` and `discovery.ts`. The planning feature has its own focused folder.

`styles.css` assembles the shared theme, cards, pathway, library, details and responsive files in a fixed order. The planning styles have a separate assembly file. Preserve responsive import order when moving styles.

## Checks for structural changes

- Run TypeScript checking and the Vite production build after moving browser modules or styles.
- Run `node scripts/test-discovery.mjs` from `vite_app/` for card filtering and relationship regressions.
- Run the relevant Python unittest modules when changing package code. Display configuration extraction is covered by JSON storage tests and comparison of the generated configuration.
- Preview the affected tabs, filters and card dialogs after UI refactoring.
- Use the documented content and pipeline audits for actual card, schema or reuse changes.
