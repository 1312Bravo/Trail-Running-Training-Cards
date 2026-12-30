# Card Philosophy Inventory

This inventory records the card-level philosophy provenance model and historical Drive/cache snapshots. Use the current validated manifest for active library counts and versions.

## Current Rule

- Every card must include `philosophy_profile_ids`.
- `common` is not a valid philosophy profile.
- The shared coaching foundation applies to every card, but it is not stored as card provenance.
- `mainstream_endurance` is a real training-method profile, not a fallback for unclear cards.
- Python-authored temporary cards should use profile ID constants from `training_cards/philosophy_profiles.py` before being converted to JSON.
- Philosophy-specific implementation filenames, object names, and slugs should be prefixed when the same visible card concept could exist under multiple philosophies.
- A named-philosophy card should exist only when the philosophy meaningfully changes the app choice, explanation, structure, filtering, or sequencing.

## Recorded Drive/Cache Library

The earlier snapshot recorded below contained the accepted 365-card macro, mezzo, micro and session library. The [later Drive/readback checkpoint](../.agents/skills/library-sync/references/cloud_library_storage_workflow.md#recorded-google-drive-library-state) records 375 cards on 2026-11-22. The status table and counts below preserve the earlier record.

| Level | Status |
| --- | --- |
| Macro | Accepted and uploaded |
| Mezzo | Accepted and uploaded |
| Micro | Accepted and uploaded |
| Session | Accepted and uploaded |

## Earlier Card Counts

| Level | Accepted cards |
| --- | ---: |
| Macro | 33 |
| Mezzo | 78 |
| Micro | 177 |
| Session | 77 |

Total accepted cards in this earlier snapshot: 365.

## Review Standard

When we build or revise macro, mezzo, micro, and session cards, review each proposed card against the matching mainstream concept first.

Create a named-philosophy version only when the profile changes a meaningful coaching decision. Small wording, tone, or emphasis differences should stay in the philosophy notes or in card explanation, not create duplicate cards.
