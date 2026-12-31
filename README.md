# Trail Running Training Cards

This repository stores the standalone training-card library used by the Training Platform app.

The active card source is Google Drive JSON. The local cache is downloaded into `training_cards/local_cache/cloud_library/` and validated by the Python schemas.

## Project Structure

- `training_cards/`: importable Python package with schemas, registry, JSON/Drive sync, scripts, and card-authoring examples.
- `.agents/skills/coaching-philosophies/` contains the shared coaching foundation and philosophy profiles. Card guidance lives in `.agents/skills/card-authoring/references/`.
- [Philosophy skills](.agents/skills/coaching-philosophies/README.md) contain each method's skill entry point, interpretation and source record.
- App development uses [frontend development](.agents/skills/app-development/frontend-development/SKILL.md) for design and browser behavior and [backend development](.agents/skills/app-development/backend-development/SKILL.md) for Python logic and data contracts. Their inherited guides live under the corresponding `references/` folders.
- `notes/` contains shared feature, structure and testing guidance, project decisions and rebuild notes.
- `vite_app/`: browser interface for browsing cards, building pathways, and reviewing coaching philosophies.

For code ownership and maintenance checks, see [Project structure](notes/project_structure.md). The browser app file map is in [vite_app/README.md](vite_app/README.md).

## Card Workflow

Google Drive JSON is the source of truth for real card content. The local cache is only a working copy, and Python card files are examples or temporary authoring scaffolds.

For storage and sync work, use [library-sync](.agents/skills/library-sync/SKILL.md). Its supporting reference contains the detailed workflow and recorded library history.

## Useful Commands

```powershell
py -m training_cards.scripts.cloud.print_cloud_config
py -m training_cards.scripts.cloud.download_cloud_library
py -m training_cards.scripts.cache.validate_cache
py -m training_cards.scripts.cache.build_bundle
py -m training_cards.scripts.cloud.upload_cache
py -m training_cards.scripts.cloud.upload_metadata_cache
py -m training_cards.scripts.cloud.upload_mezzo_cache
py -m training_cards.scripts.cloud.upload_micro_cache
py -m training_cards.scripts.cloud.upload_session_cache
```

Run the browser app locally from `vite_app/` with `pnpm dev`.

See `notes/README.md` for the documentation map.
