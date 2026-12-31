---
name: library-sync
description: Prepare and validate the Drive-backed training-card library, perform assigned downloads or uploads, and verify remote card files, metadata and bundles against the intended local result.
---

# Library sync

Read the [card storage architecture](references/card_storage_architecture.md) and the [storage and sync reference](references/cloud_library_storage_workflow.md) for configuration, command meanings, storage structure, versioning, authoring helpers and recorded library history. Google Drive JSON is the source of truth. The local cache is a temporary working copy. Use the assignment to establish whether work includes inspection, download, local preparation, upload or readback. Carry forward authorization already given for those operations.

Inspect the configured target in [cloud_config.py](../../../training_cards/cloud_config.py) and the existing [storage helpers](../../../training_cards/cloud_store.py) before selecting an operation. Treat recorded counts and versions as dated context. Use the current configuration, inspected files and validation results to describe the actual state. Coordinate with the main agent and the coaches providing the intended card changes.

Before a download, preserve unsynced local changes and the intended result separately. `download_cloud_library` clears existing cache JSON before downloading and then regenerates the bundle during validation. Preserve the comparison baseline needed for the assignment. Run download, preparation, validation and upload sequentially so one operation cannot replace files another is reading.

Prepare coach-approved card content and the required metadata in the working copy. Check stable IDs, slugs, profile storage paths, manifest counts, references, reuse maps, display configuration and generated browse/index data. Follow [card-authoring](../card-authoring/SKILL.md) for content changes and [the schema guide](../app-development/backend-development/references/schema_design_and_validation.md) for contracts. Preserve the distinction between schema and library versions. Temporary Python authoring scaffolding returns to JSON for accepted library content.

Run `py -m training_cards.scripts.cache.validate_cache` after JSON changes or downloads. Build the validated bundle with `py -m training_cards.scripts.cache.build_bundle` when preparing publication. Inspect regenerated metadata against the intended change. Include `py -m training_cards.scripts.cache.audit_session_content` for session-content work and `py -m training_cards.scripts.cache.audit_pipeline` for pipeline, weekly guidance or reuse work. Follow the [testing guide](../../../notes/testing_guide.md) for storage or sync code changes. Report failed and unavailable checks before treating the prepared result as validated.

Choose a transfer that matches the assignment's scope. The existing commands have different write sets.

| Operation | Existing behavior |
| --- | --- |
| `upload_metadata_cache` | Refreshes and uploads all seven root metadata/bundle files. |
| `upload_mezzo_cache`, `upload_micro_cache`, `upload_session_cache` | Refreshes and uploads root metadata plus every cached card file in the selected level. |
| `upload_cache` | Refreshes and uploads root metadata and card files across all levels. |
| A targeted transfer through the existing client | Requires an explicit file set and an execution plan covering its dependent metadata and verification. |

Normal uploads create missing files and update existing files by name in their owning folder, preserving existing Drive file IDs for those updates. They do not remove obsolete remote files. Local removal or a slug/storage-path change can leave an older remote file behind. Identify that consequence in the transfer plan and follow the appropriate removal or replacement workflow within the authorized scope.

Full and level upload helpers publish their selected card files first, then root metadata, then the complete bundle last. The root-only helper publishes root metadata before the bundle. Record the operation selected and its real write set. Recheck remote content against the downloaded baseline before replacing it during substantial updates and resolve conflicting changes with the main agent. A failed transfer can leave a partial update, so identify completed and pending writes before retrying.

Verify the uploaded result from Drive against a preserved copy of the validated intended result. Use a separate verification location when necessary to protect local work. For substantial updates, compare individual card and root-file readback, IDs, counts, versions and relationships, and run the applicable audits on the downloaded result. Inspect the raw remote bundle before regenerating local outputs when verifying that published artifact. A regenerated local bundle alone cannot establish what was stored remotely. For a browser-prepared bundle containing additional philosophy descriptions, compare the shared library fields. State whether verification covered every affected file, selected samples or only the bundle.

For a deliberately requested full replacement or destructive cleanup, read [the rebuild workflow](../../../notes/card_library_rebuild_workflow.md) and follow its applicable scope and approval checkpoints. Prepare the complete validated replacement before the required cutover approval. Ordinary uploads are additive/update operations and cannot clear an active library. Keep credentials, downloaded caches and generated artifacts out of Git and credential values out of logs.

For substantial storage/sync implementation changes, follow the shared [independent technical review workflow](../../../notes/feature_development.md#independent-technical-review) with a fresh library engineer instance. Report the scope of review separately from transfer validation and remote readback.

Return the target, authorized operations performed, affected card/file sets, significant metadata or version changes, validation and readback results, and remaining conflicts or partial work. Distinguish a local prepared draft, an uploaded result awaiting verification and a Drive-verified result. Record meaningful completed sync checkpoints in the maintained reference when documentation is part of the assignment.
