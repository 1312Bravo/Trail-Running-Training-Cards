# Card library review

## Publication status

This document records the initial pilot against version 0.10.0. The subsequent seven-philosophy review integrated the pilot correction and additional changes into version 0.11.0. All 27 changed Drive files were verified by readback. The [updated app](https://run-companion-deck.netlify.app/) uses the published library. See [the app publication review](app_publication_review.md) and the individual philosophy reports for the later review scope.

This record tracks the specialist review of existing cards and their connections, started on 2026-12-30. Philosophy skills and agent definitions provide the review criteria. The work assesses general library guidance using each card's stated entry conditions. No individual athlete or race was supplied.

## First pilot

The selected branch is Mainstream Endurance Base Development (`macro_002`), Aerobic Volume Block (`mezzo_004`), and its baseline, build and absorption weeks (`micro_007`, `micro_008`, `micro_009`). The complete session menus contain eight unique sessions. The pilot covers 13 primary cards. Other Base Development blocks and other placements of shared sessions remain outside its coaching assessment.

The Mainstream Endurance coach reviews independently supplied content using the philosophy, card review and pathway review skills. The library engineer prepares and verifies Drive material and runs validation. The main agent integrates findings, checks index agreement and coordinates corrections. Detailed card dispositions, session menus and duration calculations belong in [the coach report](mainstream_endurance_pilot_coach_review.md).

## Reviewed source

- The configured [Drive library](https://drive.google.com/drive/folders/1Y7lXD-wr3kQH9QVbsi_nrkK9ihDrKKPV) is the source of truth.
- The raw published bundle downloaded on 2026-12-30 has library version `0.10.0` and schema version `1.3.0`.
- It contains 375 cards, comprising 34 macro, 80 mezzo, 182 micro and 79 session cards.
- The raw bundle SHA-256 is `5c1bac654088b0f07397986cdb3b37533ae3bcb668f8645d352a48f598ac9036`.
- The immutable working input is `training_cards/local_cache/review_2026_12_30/raw_remote/training_cards_library.json`. Temporary snapshots and generated outputs remain outside Git.
- The old local cache contained 163 individual card files, including one invalid JSON file. Its 162 valid cards matched the published bundle, and 213 published cards were absent locally. The library engineer preserved that cache before preparing a complete working copy.

## Finding and correction

The baseline and build weeks allow easy-volume progression through frequency, but their linked menus omit `session_008`, Short Easy Run. Its short option explicitly supports introducing another running day. Easy Aerobic Run starts at 30 minutes, while Recovery Run has a different recovery purpose. This is a practical menu gap for runners whose established baseline or added running day is shorter.

The agreed local correction links Short Easy Run to both weeks and makes its weekly role explicit. The build week explains that an added running day is the selected progression while established runs stay unchanged. The baseline retains a longer run only when already familiar. The coach prepared three revised existing cards and self-checked their exact field changes. Workout options, numerical durations, card identities and provenance remain as reviewed.

A fresh Mainstream Endurance coach agent independently compared the proposed cards with the immutable source and assessed the corrected branch. It found no consequential remaining issue and judged the correction ready within this scope. Its [focused recheck](mainstream_endurance_pilot_recheck.md) is distinct from the original reviewer's self-check and from executable audits.

## Reuse and integration coverage

All 13 primary card entries agree with the Mainstream library index for identity, title, summary and direct provenance. No explicit reuse entries target Mainstream Endurance in the reviewed published bundle.

Sharman Ultra explicitly reuses the Aerobic Volume Block and inherits its three weeks. Rebuilding metadata generated exactly two inherited Sharman session entries. The eight sessions in the source pilot have 657 explicit reuse entries across the six other philosophies. This pilot does not certify those other placements. The correction concerns weekly availability and guidance rather than the shared workout prescriptions.

## Remaining review coverage

| Area | Coaching review coverage |
| --- | --- |
| Mainstream Aerobic Volume branch | 13 primary cards reviewed, one menu correction prepared and independently rechecked |
| Mainstream Long Endurance Development | Next connected branch, including accumulated endurance and consolidation |
| Mainstream remaining Base Development blocks | Strength and Movement Support, Trail Skill and Terrain Familiarity remain unreviewed |
| Mainstream other phases | Return, capacity, specificity, taper, competition, recovery, off-season and maintenance remain unreviewed |
| Six named philosophies | Dedicated card and pathway reviews remain unperformed in this review series |
| Reused cards in other philosophies | Assess each placement when its consuming branch is reviewed |

## Verification

The library engineer downloaded all 375 individual card files and six non-bundle root metadata files. Their parsed content matches the separately preserved raw published bundle. The complete working cache was restored after preservation of the old incomplete cache. Local provenance is recorded in `training_cards/local_cache/review_2026_12_30/baseline_verification.json`.

The Windows `py` launcher has no registered interpreter in this environment. Checks use the repository virtual environment.

```powershell
.venv/Scripts/python.exe -m training_cards.scripts.cache.validate_cache
.venv/Scripts/python.exe -m training_cards.scripts.cache.audit_pipeline
.venv/Scripts/python.exe -m training_cards.scripts.cache.audit_session_content
```

All three checks pass on both the restored source baseline and the corrected local draft. The pipeline audit covers all 375 cards across the seven effective philosophy libraries. The session audit covers all 79 session cards. The coach additionally read and manually checked all 17 main workout options in the eight assigned sessions. Passing library-wide audits provide structural and configured-contract coverage. Specialist coaching coverage remains limited to the assigned cards and connections.

The final draft changes exactly five JSON files, both semantically and bytewise.

- `cards/micro/mainstream_endurance/mainstream-aerobic-volume-baseline-week.json`
- `cards/micro/mainstream_endurance/mainstream-aerobic-volume-build-week.json`
- `cards/session/mainstream_endurance/mainstream-short-easy-run.json`
- `micro_session_reuse.json`
- `training_cards_library.json`

The regenerated library index is identical to its source. Session reuse entries increase from 1223 to 1225. Comparing every effective weekly menu across all seven philosophies finds exactly four additions, all for `session_008`, in Mainstream and Sharman `micro_007` and `micro_008`. Other menus are unchanged.

Final evidence is recorded in `training_cards/local_cache/review_2026_12_30/draft_verification.json`. The intended bundle SHA-256 is `007a472f7ca83295410cac991c7f7969eedc86d701e23e47cf7acdee01435300`.

The corrected local draft is ready within the reviewed scope after the independent specialist recheck and executable audits. It is unpublished and still carries source version `0.10.0`. No version constants, application code or Drive files were changed. Publication would need an assigned transfer and version update, with the usual remote readback. The immutable source bundle and the proposed cards are preserved separately from the working cache.
