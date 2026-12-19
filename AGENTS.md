# AGENTS.md

## Purpose
This repository contains the standalone Training Cards library.

## Working Principles
- For browser interactions and shared components, read `vite_app/INTERACTION_GUIDE.md`, `vite_app/COMPONENT_GUIDE.md` and `vite_app/ACCESSIBILITY_GUIDE.md` alongside the UI style guide.
- For new features or structural changes, consult `notes/feature_development.md` and `notes/project_structure.md`. Select checks using `notes/testing_guide.md`.
- Before changing the app UI, read `vite_app/UI_STYLE_GUIDE.md` and the relevant existing components and styles. Follow the guide and document any necessary exceptions.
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
- Consult coaching/coaching_foundation.md, coaching/card_authoring_guidance.md, and the relevant coaching philosophy profile before changing card content, schemas, or coaching logic.
- Keep code readable and avoid unnecessary abstraction.
- Preserve secrets and local cache files out of git.

## Reusable Skills
- Use data-science-project-workflow for analysis, evidence notes, or data-backed card review.
- Reusable skill source files live in C:\Users\Urh\Desktop\Urh\Github Repositories\Codex-Instructions\skills\ and installed copies live under C:\Users\Urh\.codex\skills\.
