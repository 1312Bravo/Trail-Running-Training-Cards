# Mainstream Endurance philosophy and card review

Reviewed on 2026-12-30 by the Mainstream Endurance specialist agent. The existing skill and cards were supplied independently. Proposed corrections received author self-review. This is a proportionate general-library review and does not establish suitability for an individual runner.

The review first checked the philosophy references against selected external material. It then screened all 152 effective Mainstream cards at role, readiness and intended-load level, with weekly rhythms checked against complete session menus. Focused reading covered source-dependent claims and the concrete gaps below. It did not repeat a manual calculation of every unchanged workout duration. The earlier 13-card pilot and its 17-option manual calculations remain useful evidence, supplemented by the library engineer's executable audits.

The preserved input is `training_cards/local_cache/review_2026_12_30/intended_draft/training_cards_library.json`, an unpublished pilot correction against Drive library `0.10.0`, schema `1.3.0`. Its SHA-256 is `007a472f7ca83295410cac991c7f7969eedc86d701e23e47cf7acdee01435300`. The engineer separately confirmed the published source had not changed before this pass.

## Philosophy and source findings

The broad emphasis on progressive, recoverable aerobic work, purposeful intensity, contextual strength, flexible tapering and athlete response is supported within the inspected sources' limits. No wholesale change of training method is warranted.

Two research citations had incorrect authors. The 2015 intensity-distribution review is by Stoggl and Sperlich. The 2024 strength/economy review is by Llanos-Lagos and colleagues. The source record now corrects those attributions and uses the canonical ninth-edition Human Kinetics link.

The original source sections mixed bibliography entries with material whose direct access had not been established. The updated record keeps five inspected sources in the app-selected section and retains uninspected textbooks, education pages and other research under the existing pending section. Existing top-level headings are preserved for app compatibility. Publisher metadata does not establish chapter-level verification.

Running economy is defined at a specified submaximal speed under comparable conditions. The interpretation now distinguishes measured strength-intervention outcomes from coordination and skill purposes. A large amount of easy training alone also fits mainstream evidence and does not establish branded 80/20 provenance. The skill and summary record review status and remaining access limits.

| Inspected source | Actual access and supported use |
| --- | --- |
| [Stoggl and Sperlich, 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4621419/) | Accessible full article, focused on abstract, zone definitions and evidence limitations. Supports contextual intensity distribution. Mixed endurance sports and trained populations limit direct transfer to beginners and technical trails. |
| [Meeusen and colleagues, 2013](https://pubmed.ncbi.nlm.nih.gov/23247672/?dopt=Abstract) | PubMed abstract. Supports balancing overload with recovery and preserving clinical assessment boundaries. Full consensus text was not inspected. |
| [Bosquet and colleagues, 2007](https://pubmed.ncbi.nlm.nih.gov/17762369/) | PubMed abstract. Supports tapering in competitive athletes. Pooled duration and volume figures remain contextual. |
| [Llanos-Lagos and colleagues, 2024](https://pubmed.ncbi.nlm.nih.gov/38165636/) | PubMed-indexed abstract text and author metadata. Direct page and PMC access encountered browser challenges. Supports method- and speed-dependent economy effects. Full study was not inspected. |
| [CDC intensity guidance, updated 2025-12-04](https://www.cdc.gov/physical-activity-basics/measuring/) | Full public guidance page, especially relative intensity and the talk test. Supports effort observation, without validating the library's RPE ranges or benchmark protocol. |

The [Human Kinetics product page](https://us.humankinetics.com/products/physiology-of-sport-and-exercise-9th-edition-with-hkpropel-access) was inspected for edition, copyright year and canonical URL only. Other catalogue references remain pending direct content review. No exact workout dose was attributed to these sources.

## Card findings and prepared changes

| Finding | Affected cards and fields | Consequence and correction |
| --- | --- | --- |
| ME-02 | `micro_003`, `micro_004`, `micro_005` weekly/key-session guidance and `session_008.references` | Early reconditioning and strength reintroduction permit a short familiar running dose but their main easy-run menu starts at 30 minutes. Add existing Short Easy Run and retain the established duration. This extends the pilot's smaller-dose selection correction to the same concrete problem in early return work. |
| ME-03 | `micro_027` menu through `session_009.references` and `session_003.references` | Course Demands Integration names easy support and recovery/mobility, but offers only specific exposure or terrain work. Add the existing ordinary easy and mobility choices so surrounding days can fulfil their stated roles. |
| ME-04 | `micro_181`, `micro_182` weekly guidance and parent references on `session_009` and `session_001` | Heat weeks name cooler easy days and rest, but originally offer only Course-Demands Exposure Run. Add ordinary easy and rest choices, and explicitly select that card's Heat Or Conditions Exposure option for the environmental role. Climbing or technical-surface options do not fulfil the heat job. |
| ME-05 | `session_023.watchouts` | Its blanket instruction to skip in an absorption week conflicts with `micro_019` allowing a small familiar threshold touch after recovery. Tie omission to abnormal easy effort or incomplete recovery, preserving the existing conditional week and unchanged dose. |

Ten existing cards are staged in `training_cards/local_cache/review_2026_12_30/philosophy_patches/mainstream_endurance/`. No new card, dose formula, workout block, duration, ID, slug or provenance change is proposed. Session parent references provide menu availability through the existing hierarchy and generate appropriate inherited reuse. Library integration must report the actual derived changes across philosophies.

The three earlier pilot corrections remain accepted following a focused recheck against the clarified source interpretation. Their internal role argument is unchanged. The new Short Easy Run proposal starts from that corrected pilot snapshot and preserves both earlier parent additions.

## Coverage and decisions retained

| Planning level | Screened card IDs |
| --- | --- |
| macro | `macro_001`, `macro_002`, `macro_003`, `macro_004`, `macro_005`, `macro_006`, `macro_007`, `macro_008`, `macro_009` |
| mezzo | `mezzo_001`, `mezzo_002`, `mezzo_003`, `mezzo_004`, `mezzo_005`, `mezzo_006`, `mezzo_007`, `mezzo_008`, `mezzo_009`, `mezzo_010`, `mezzo_011`, `mezzo_012`, `mezzo_013`, `mezzo_014`, `mezzo_015`, `mezzo_016`, `mezzo_017`, `mezzo_018`, `mezzo_019`, `mezzo_020`, `mezzo_021`, `mezzo_022`, `mezzo_023`, `mezzo_024`, `mezzo_025`, `mezzo_026`, `mezzo_027`, `mezzo_028`, `mezzo_080` |
| micro | `micro_001`, `micro_002`, `micro_003`, `micro_004`, `micro_005`, `micro_006`, `micro_007`, `micro_008`, `micro_009`, `micro_010`, `micro_011`, `micro_012`, `micro_013`, `micro_014`, `micro_015`, `micro_016`, `micro_017`, `micro_018`, `micro_019`, `micro_020`, `micro_021`, `micro_022`, `micro_023`, `micro_024`, `micro_025`, `micro_026`, `micro_027`, `micro_028`, `micro_029`, `micro_030`, `micro_031`, `micro_032`, `micro_033`, `micro_034`, `micro_035`, `micro_036`, `micro_037`, `micro_038`, `micro_039`, `micro_040`, `micro_041`, `micro_042`, `micro_043`, `micro_044`, `micro_045`, `micro_046`, `micro_047`, `micro_048`, `micro_049`, `micro_050`, `micro_051`, `micro_052`, `micro_053`, `micro_054`, `micro_055`, `micro_056`, `micro_057`, `micro_058`, `micro_059`, `micro_060`, `micro_061`, `micro_062`, `micro_063`, `micro_064`, `micro_180`, `micro_181`, `micro_182` |
| session | `session_001`, `session_002`, `session_003`, `session_004`, `session_005`, `session_006`, `session_007`, `session_008`, `session_009`, `session_010`, `session_011`, `session_012`, `session_013`, `session_014`, `session_015`, `session_016`, `session_017`, `session_018`, `session_019`, `session_020`, `session_021`, `session_022`, `session_023`, `session_024`, `session_025`, `session_026`, `session_027`, `session_028`, `session_029`, `session_030`, `session_031`, `session_032`, `session_033`, `session_034`, `session_035`, `session_036`, `session_037`, `session_038`, `session_039`, `session_040`, `session_041`, `session_042`, `session_043`, `session_044`, `session_045`, `session_046`, `session_078` |

The four levels contain 9 macro, 29 mezzo, 67 micro and 47 session cards. A per-card title/disposition inventory is preserved at `training_cards/local_cache/review_2026_12_30/mainstream_review_coverage.json`. Effective Mainstream membership comes from the bundle's index. Cards of other philosophies linked to generic phases were not silently included.

The macro phases remain meaningfully distinct and their conditional transitions fit general preparation, capacity, specificity, taper, competition, recovery, off-season and maintenance. Blocks retain useful entry and regression guidance. Weeks use selectable menus and response conditions. Recovery and taper work generally avoid development sessions, while optional touches are conditional on freshness. Long and accumulated endurance remain gated by prior tolerance and recovery space. Environmental work preserves the existing distinction between practical familiarity and guaranteed physiological acclimation. The benchmark remains observational.

This screening retained the existing strength-session claims of general strength and movement support. Their fields do not promise a quantified economy improvement. The source clarification therefore does not justify rewriting every strength or skill card. Workout ranges remain adaptable coaching examples.

## Handoff and verification

Four updated skill/reference files were staged under `skill_updates/mainstream-endurance/` and installed by the main agent. The app developer owns short-summary alignment and source extraction checks. This coach did not edit canonical cache JSON, publish to Drive, change application code or merge Git branches.

Author self-review checked all ten proposed card objects against the preserved input. Only the stated weekly text, key-session entries, parent references and one watchout differ. All workout prescriptions and numerical durations are unchanged. Complete-cache validation, pipeline audit, session-content audit, generated reuse inspection and remote readback belong to the library engineer's separate handoff. Their actual results should be read with the main review record.

The philosophy and corrected cards are ready within this proportionate screening scope. Detailed textbook protocols, comprehensive source verification, all shared-session placements outside Mainstream and individual athlete prescriptions remain outside this pass.
