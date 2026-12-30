# Mainstream Endurance aerobic-volume pilot review

Reviewed on 2026-12-30 by a separate Mainstream Endurance coach context, using the philosophy, card-review and pathway-review skills. The existing material was independently supplied. The later correction described below is the reviewing coach's own work and receives a separate recheck.

The baseline needs a small revision to its weekly session menus. The phase direction, block logic, recovery choices and eight session cards are otherwise ready within the checked scope. This assessment concerns general library guidance. No individual athlete history, goal date or current workload was supplied, so suitability for a particular runner was not assessed.

The immutable input is `training_cards/local_cache/review_2026_12_30/raw_remote/training_cards_library.json`, obtained from Drive by the library engineer. Its manifest records library `0.10.0`, schema `1.3.0`, 375 cards and update date `2026-11-22`. Its SHA256 is `5C1BAC654088B0F07397986CDB3B37533AE3BCB668F8645D352A48F598AC9036`. Individual-file readback and executable validation are owned by the library engineer and reported separately.

| Card | Title | Level | Baseline disposition |
| --- | --- | --- | --- |
| `macro_002` | Base Development | Macro | Ready as phase context for the aerobic-volume branch |
| `mezzo_004` | Aerobic Volume Block | Mezzo | Ready within this branch |
| `micro_007` | Aerobic Volume Baseline Week | Micro | Needs the short easy session connection |
| `micro_008` | Aerobic Volume Build Week | Micro | Needs the short easy session connection |
| `micro_009` | Aerobic Volume Absorption Week | Micro | Ready |
| `session_001` | Rest Day | Session | Ready |
| `session_008` | Short Easy Run | Session | Workout ready, needs two parent links |
| `session_009` | Easy Aerobic Run | Session | Ready |
| `session_010` | Recovery Run | Session | Ready |
| `session_012` | Long Easy Run | Session | Ready with its existing readiness and duration-selection conditions |
| `session_015` | Low-Impact Aerobic Alternative | Session | Ready |
| `session_031` | Neuromuscular Strides | Session | Ready as optional support |
| `session_078` | Repeatable Aerobic Benchmark | Session | Ready as an optional observational comparison |

The complete review covers these 13 cards, including every workout option in the eight sessions. Context checks also covered the transition and alternative roles of `macro_001`, `macro_003`, `macro_009`, `mezzo_005`, `mezzo_020` and `micro_049`. Other Base Development blocks and the pathways of other philosophies were outside the coaching review.

## Consequential finding

`ME-PILOT-01` concerns a missing short easy choice in `micro_007` and `micro_008`, through the missing parent relationships on `session_008`. Its consequence is incomplete selection support for runners whose established easy runs are short, and for runners adding a short running day. This is a moderate coverage and usability issue. The current guidance does not demonstrate an unsafe prescription.

Both weeks are marked `suitable_levels = ["all"]`. The baseline entry condition is that ordinary easy running is repeatable at the selected frequency. The build week requires a comfortably absorbed baseline and explicitly permits frequency or duration progression. Neither entry condition requires ordinary easy runs to last at least 30 minutes.

However, their main easy-development choice is `session_009`, whose selectable options start at 30 minutes. `session_008` already provides the missing role. It explicitly fits frequency building and base support, and its Very Short Easy option says to choose it when introducing another running day or keeping cost very low. It is connected to the absorption week, but lacks connections to the baseline and build weeks.

`session_009` does allow shortening when conversation or mechanics become difficult. That is useful regression guidance, but it does not supply a clear initial selection for a comfortably tolerated short baseline. `session_010` has shorter options, but its explicit instruction to avoid turning recovery into aerobic development gives it a different coaching job. Reusing its duration to fill a development role would blur a distinction the cards already explain well.

The correction is to connect existing `session_008` to `micro_007` and `micro_008`, and acknowledge the short easy role in their key sessions and weekly structure. An added running day should be the selected progression, with established runs held steady. Existing shared workout prescriptions can be retained. No new card, dose formula or readiness threshold is needed.

## Weekly choices and load interactions

These are complete baseline menus under `mainstream_endurance`. Parent relationships from sessions provide their hierarchy reachability. Same-level links and support relationships were not treated as hierarchy.

| Week | Complete baseline session menu | Roles and allowed combinations |
| --- | --- | --- |
| `micro_007` Baseline | `session_009` Easy Aerobic, `session_010` Recovery, `session_012` Long Easy, `session_031` Strides, `session_078` Benchmark | Establish the current recoverable easy pattern. A longer run belongs only if already familiar, with easy recovery or rest around it. Strides are optional and require normal easy movement and relaxed accelerations. A familiar benchmark can occupy an easy-run role when its task is already tolerated. The menu does not require every session. |
| `micro_008` Build | `session_009` Easy Aerobic, `session_010` Recovery, `session_012` Long Easy, `session_031` Strides | Progress one easy-volume variable while retaining route and intensity. A longer run is conditional on tolerance and recovery. Optional strides should be omitted when the new volume is noticeable. The correction supplies a short easy option for frequency progression or shorter normal easy runs. |
| `micro_009` Absorption | `session_001` Rest, `session_008` Short Easy, `session_009` Easy Aerobic, `session_015` Low-Impact Alternative, `session_078` Benchmark | Hold or reduce the stressor responsible for fatigue. Choose easy volume only when comfortable. Low-impact work replaces running and should preserve the intended easy or recovery effort. Rest takes priority if movement delays recovery. The benchmark requires normal recovery and should be postponed when fatigue or soreness makes comparison unrepresentative. |

The explicit lower-cost alternative `micro_049` matches accumulated fatigue and weakened repeatability. The baseline-to-build transition requires a comfortably absorbed baseline. The build-to-absorption transition and absorption-to-baseline link support a response-based loop. A two-to-six-week block can repeat these roles as response warrants, without requiring each week to escalate. The eight-to-sixteen-week macro duration describes a broader phase containing other blocks and does not conflict with this block's duration.

The absence of a linked Rest Day card from the baseline and build menus is not a separate consequential finding. Those weeks already permit rest around their anchor, and the linked Recovery Run explicitly allows walking or rest. Adding a dedicated rest relationship could improve selection convenience, but the reviewed guidance already supports the decision.

## Session execution and duration checks

All 17 selectable main options were read. Every main block uses `choose_one`. Warm-up and cooldown blocks in the strides and benchmark sessions use `do_all`. No conditional warm-up is incorrectly required, and no repeated part duplicates the complete repeated set. The strides explicitly include the recovery after every round, including the final round.

| Session | Option calculations | Whole-session envelope and assessment |
| --- | --- | --- |
| `session_001` Rest Day | Full Rest and Travel Or Logistics Rest both prescribe no structured exercise | Non-duration prescription is appropriate |
| `session_008` Short Easy Run | Very Short Easy 15–20 minutes, Short Easy 25–40 minutes | 15–40 minutes matches the stated envelope |
| `session_009` Easy Aerobic Run | Standard 30–60 minutes, Extended 60–75 minutes | 30–75 minutes matches |
| `session_010` Recovery Run | Very Easy Jog 15–30 minutes, Recovery Run-Walk 15–40 minutes | 15–40 minutes matches |
| `session_012` Long Easy Run | Intro 60–90 minutes, Standard 90–150 minutes, Extended 150–180 minutes | 60–180 minutes matches. Options are gated by recent tolerance and the surrounding week |
| `session_015` Low-Impact Alternative | Easy Bike Or Elliptical 30–75 minutes, Recovery Cross-Training 20–45 minutes | 20–75 minutes matches, with effort and mode familiarity conditions |
| `session_031` Strides | Flat has 10–20 minutes preparation plus 4–8 rounds of 15–20 seconds work and 60–120 seconds recovery, giving 15–38 minutes 40 seconds. Gentle uphill has the same preparation plus 4–6 rounds of 10–20 seconds work and 60–120 seconds recovery, giving 14 minutes 40 seconds–34 minutes | Combined exact envelope is 14 minutes 40 seconds–38 minutes 40 seconds. The stated 14–39 minutes contains that envelope |
| `session_078` Benchmark | Short has 5–10 minutes preparation + 15–20 minutes observation + 5–10 minutes finish, giving 25–40 minutes. Standard uses a 25–35-minute observation, giving 35–55 minutes total | 25–55 minutes matches |

These are manual checks of the written prescriptions. The library engineer runs the executable session audit against the prepared complete cache. A duration calculation establishes internal consistency and does not establish that the longest option suits every athlete.

## Sound decisions retained

The macro and block keep aerobic repeatability central and account for climbing, surface and downhill cost. The weeks name entry and response conditions, protect easy effort, and allow holding or reducing load. Their flexible days fit general guidance without implying an individual training calendar.

The baseline long run is explicitly optional and familiar. Long Easy Run calls duration relative to the runner, gates longer options by preparation, and reduces terrain cost when recovery deteriorates. Its 180-minute upper option is not a requirement for using the block.

Absorption does not offer long-development or stride sessions simply because they share the philosophy. Its low-impact alternatives retain effort boundaries and acknowledge incomplete transfer to running impact and technical skill. Recovery Run and Rest Day preserve their recovery jobs.

The benchmark preserves a fixed comparison task, records conditions, discourages racing, and says that one result does not establish a fitness change or physiological threshold. The ordinary easy, short easy, long easy and recovery concepts remain meaningfully different. Their overlap does not justify merging them.

## Metadata, reuse and source boundaries

The 13 core cards retain `mainstream_endurance` provenance. Their generated index entries identify direct ownership. The main agent separately checked all 13 index records against their card IDs, titles and summaries. No reuse map grants additional cards to `mainstream_endurance` in this branch. Outbound reuse places this block, its weeks or shared sessions in other philosophies. Those placements were identified as impact context and were not certified by this review.

The coach read the maintained Mainstream summary, philosophy and source record, the shared coaching foundation, hierarchy, authoring guidance, card matrix and all four card-review level references. Source claims assessed within the cards were their use of conversational easy effort, progressive load with recovery, terrain-dependent cost, optional relaxed coordination work, cross-training transfer limits and an observational benchmark. These are consistent with the maintained interpretation and its stated limits.

No external article, textbook or original study was directly inspected in this pass. No new efficacy claim or source-specific numerical rule was introduced. The workout durations and phase ranges were assessed as adaptable coaching examples, not as verified quotations from a named source. Exact source attribution, physiological validation of an assessment and individual appropriateness remain outside this pass. The finding is supported by the cards' own roles, entry conditions and relationships, so external research is not needed to establish it.

## Local correction and verification

The main agent authorized a local correction to the three existing cards after the baseline review. Prepared JSON is in `training_cards/local_cache/review_2026_12_30/proposed_cards/`, preserving the raw remote bundle.

| Card | Exact field scope of local correction |
| --- | --- |
| `micro_007` | `key_sessions[0]` permits a short familiar run. `week_structure[0]` explicitly retains short familiar baseline runs and the existing optional familiar long run |
| `micro_008` | `key_sessions[0]` permits Short Easy Run. `key_sessions[1]` makes the longer run familiar or the sole progression. `week_structure[0]` places a new short running day within the one-variable progression and holds established runs steady |
| `session_008` | Two `parent` references target `micro_007` and `micro_008`, using existing `mainstream_session_fit` tags |

Author self-review compared every property of each proposed JSON with its baseline card. Only the fields listed above changed. Stable IDs, slugs, provenance and all workout prescriptions were retained. All nine Short Easy Run parent references are unique. Recalculation of the raw bundle SHA256 confirmed that the baseline remained unchanged. Reading the corrected weeks with Short Easy Run supports the same baseline, build and absorption loop at a smaller starting dose. The local coaching correction is ready for independent recheck.

At coach handoff, the existing metadata generator was expected to inherit the two new session connections into Sharman's reuse metadata. The proposed files were separate from the canonical cache and Drive. The coach did not execute package audits while the library engineer owned cache preparation and validation. Subsequent integration, executable validation, the fresh specialist recheck and current publication status are recorded separately in the [review record](card_library_review.md).
