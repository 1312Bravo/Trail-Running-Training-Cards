# AGENTS.md

## Purpose
This repository contains the standalone Training Cards library.

## Working Principles
- For browser interactions and shared components, read `.agents/skills/app-development/frontend-development/references/interaction_guide.md`, `.agents/skills/app-development/frontend-development/references/component_guide.md` and `.agents/skills/app-development/frontend-development/references/accessibility_guide.md` alongside the UI style guide.
- For new features or structural changes, consult `notes/feature_development.md` and `notes/project_structure.md`. Select checks using `notes/testing_guide.md`.
- Before changing the app UI, read `.agents/skills/app-development/frontend-development/references/ui_style_guide.md` and the relevant existing components and styles. Follow the guide and document any necessary exceptions.
- Treat Google Drive JSON as the source of truth for card content.
- Use training_cards/local_cache/ only as a temporary downloaded working copy.
- Use training_cards/cards/examples/ as Python authoring references only; do not maintain a full duplicate Python seed-card library beside the Drive JSON library.
- Run validation after editing JSON or syncing with Drive.
- After session-content reviews, also run `py -m training_cards.scripts.cache.audit_session_content` to check standalone guidance and written workout durations.
- After pipeline or reuse reviews, run `py -m training_cards.scripts.cache.audit_pipeline` to check effective philosophy reachability, weekly guidance, and reviewed session-menu contracts.
- Keep routine checks proportional to the change:
  - Avatar-only SVG changes usually need visual preview, not automated tests.
  - CSS or card-layout styling changes usually need app preview; run focused checks only when Python rendering logic changes.
  - Python renderer, catalog, or cloud-sync changes should get a focused compile or targeted test.
  - Full test runs are for larger checkpoints, schema/content changes, or deployment prep.
- Consult `.agents/skills/coaching-philosophies/references/coaching_foundation.md`, `.agents/skills/card-authoring/references/card_authoring_guidance.md`, and the relevant philosophy skill under `.agents/skills/coaching-philosophies/` before changing card content, schemas, or coaching logic. Each skill's `references/` contains its summary, philosophy and source record.
- Keep code readable and avoid unnecessary abstraction.
- Preserve secrets and local cache files out of git.

## Philosophy Coaches

The main agent coordinates coaching work, integrates findings and resolves cross-philosophy decisions with the user. Each specialist coach has a definition in `.codex/agents/coaching-philosophies/` and one primary philosophy skill.

| Coach | Primary skill under `.agents/skills/coaching-philosophies/` |
| --- | --- |
| `mainstream_endurance_coach` | `mainstream-endurance/SKILL.md` |
| `cts_coach` | `cts/SKILL.md` |
| `evoke_endurance_coach` | `evoke-endurance/SKILL.md` |
| `swap_coach` | `swap/SKILL.md` |
| `sharman_ultra_coach` | `sharman-ultra/SKILL.md` |
| `endurance_80_20_coach` | `80-20-endurance/SKILL.md` |
| `lydiard_coach` | `lydiard/SKILL.md` |

- Select the coach relevant to the requested method. Give it a bounded assignment, relevant athlete and goal context, the planning level, existing cards or source material, and the expected result. Include the authorized editing scope when changes are requested.
- For small tasks, the main agent can apply the relevant skill directly. Use separate coach contexts when independent perspectives help a comparison or substantial review, and give them the same relevant scenario and constraints.
- Use named custom agents when the runtime exposes them. If only general subagents are available, supply the matching definition's instructions and primary skill explicitly. If delegation is unavailable, apply the instructions in the main thread. Describe the actual execution and distinguish self-review from an independent review.
- Coaches return proposals, edits or review findings to the main agent. Coordinate shared-file edits and collect dependent findings before integrating them. Use the existing authoring and testing guidance for the work performed.

## App Development

App developer definitions live in `.codex/agents/app-development/` and use the matching skills under `.agents/skills/app-development/`.

| Agent | Primary skill and responsibility |
| --- | --- |
| `backend_developer` | `backend-development/SKILL.md` for Python domain logic, schemas, validation, hierarchy/reuse and generated app-data contracts. |
| `frontend_developer` | `frontend-development/SKILL.md` for visual design, UX, React/CSS, accessibility, browser logic and saved-plan behavior. |

The main agent coordinates assignments and shared-file edits. For substantial code changes, use a fresh instance of the relevant existing developer for the [independent technical review workflow](notes/feature_development.md#independent-technical-review). Distinguish self-review when a separate context is unavailable. For data-contract changes, review the Python producer and browser consumer together. Coordinate cache operations and Drive transfers with `library_engineer`, and coaching decisions with the relevant philosophy coach. The named-agent and fallback guidance above applies to these roles as well.

## Library Engineering

Use `library_engineer`, defined in `.codex/agents/library_engineer.toml`, for assigned cache preparation, metadata and bundle validation, Drive transfers, readback verification and storage/sync tooling. Its primary skill is `.agents/skills/library-sync/SKILL.md`.

Give it the intended changes, target library, files or levels involved, and the operations authorized by the user. The main agent coordinates the handoff from coaching work and integration of technical findings. Use the named-agent or fallback behavior described above, and report actual execution and verification coverage. Substantial storage/sync implementation changes use the same independent technical review workflow with a fresh library engineer instance.

## Reusable Skills
- For frontend design, UI/UX, browser behavior or React/CSS work, use `.agents/skills/app-development/frontend-development/SKILL.md`. For Python domain logic, schemas or generated app-data work, use `.agents/skills/app-development/backend-development/SKILL.md`.
- For library preparation, download, upload or readback work, use `.agents/skills/library-sync/SKILL.md`. Its `references/` owns the detailed storage and sync workflow moved from `notes/`.
- For philosophy research, source verification or checking specific training claims, use `.agents/skills/training-research/SKILL.md` alongside the relevant philosophy skill. The existing coaches perform this work.
- For individual-card review, use `.agents/skills/card-review/SKILL.md` and the relevant macro, mezzo, micro or session reference. For connected-card, sequencing or reuse review, use `.agents/skills/pathway-review/SKILL.md`. Apply the selected philosophy alongside these shared review skills.
- For card proposals, new cards or edits to existing cards, use `.agents/skills/card-authoring/SKILL.md` alongside the relevant philosophy skill.
- Project philosophy skills live in `.agents/skills/coaching-philosophies/`. See its `README.md` for the mapping from stable card profile IDs to skill folders.
- Use data-science-project-workflow for analysis, evidence notes, or data-backed card review.
- Repository-specific skill sources and references are maintained in `.agents/skills/`. Cross-project reusable skill sources live in `C:\Users\Urh\Desktop\Urh\Github Repositories\Codex-Instructions\skills\`, with installed copies under `C:\Users\Urh\.codex\skills\`.
