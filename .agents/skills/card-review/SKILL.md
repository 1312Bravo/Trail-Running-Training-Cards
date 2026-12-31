---
name: card-review
description: Review an individual macro, mezzo, micro or session training card for coaching quality, philosophy fidelity, clarity and readiness for use, with checks specific to its planning level.
---

# Card review

Use this skill with the relevant [philosophy skill](../coaching-philosophies/README.md). Read the [coaching foundation](../coaching-philosophies/references/coaching_foundation.md), [authoring guidance](../card-authoring/references/card_authoring_guidance.md) and relevant [hierarchy guidance](../card-authoring/references/card_hierarchy.md). These remain the maintained coaching standards.

Establish the requested cards, athlete and goal context, philosophy, review scope and whether corrections are authorized. Use supplied drafts or current Drive-backed material. Identify the version or working copy reviewed and any missing context. Read neighbouring cards when they are needed to understand placement, overlap or a proposed correction. Keep the assessment proportional to the assignment.

Read the reference for each card type included in the assignment.

| Card type | Review reference |
| --- | --- |
| Macro phase | [macro.md](references/macro.md) |
| Mezzo block | [mezzo.md](references/mezzo.md) |
| Micro week | [micro.md](references/micro.md) |
| Session workout | [session.md](references/session.md) |

Apply the following shared checks together with the relevant level guidance.

- Establish whether the card solves a clear coaching problem, belongs at its stated level and is meaningfully distinct from nearby cards. Compare a named-philosophy variant with the matching mainstream concept and consider appropriate reuse.
- Check purpose, entry conditions, intended stress, expected response, watchouts, progression and regression for agreement. General guidance should state useful selection conditions and preserve athlete agency.
- Trace philosophy claims and precise prescriptions to the relevant source record. Preserve its review status, uncertainty and distinction between published principles, interpretation and trail adaptation. State when evidence is insufficient to assess a claim.
- Check that the summary supports comparison and the detail supplies useful coaching context. Identify repetition, vague placement, unsupported ability labels and contradictions between fields. Inspect the applicable [schema](../app-development/backend-development/references/schema_design_and_validation.md) when a structured field or relationship needs checking.

For connections across multiple cards, use [pathway-review](../pathway-review/SKILL.md). An individual-card review can identify a relationship problem and explain the needed follow-up. Report the scope actually checked before drawing conclusions about an entire pathway.

Return an assessment of ready within the reviewed scope, needs revision or unable to assess. For each consequential finding, identify the card ID and field or passage, the coaching consequence, supporting source or relationship where relevant, and a proposed correction. Separate consequential issues from minor wording improvements. State important strengths when they support retaining the current approach, and report missing inputs and unavailable checks.

Apply corrections when editing is included in the assignment. Follow [card-authoring](../card-authoring/SKILL.md) for revisions and the existing proposal stage for new cards, carrying forward approvals already given. Recheck affected fields and nearby relationships after changes. State whether this was self-review or review of independently supplied work.

After JSON edits, run `py -m training_cards.scripts.cache.validate_cache`. After session-content review, also run `py -m training_cards.scripts.cache.audit_session_content`. After pipeline, weekly guidance or reuse review, also run `py -m training_cards.scripts.cache.audit_pipeline`. Follow the [testing guide](../../../notes/testing_guide.md) for additional checks. Report failures and unavailable checks. These commands inspect cached library content, so distinguish their coverage from a supplied draft that has not been added to the cache. Record human coaching findings alongside executable results.
