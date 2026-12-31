# Coaching Philosophy Skills

This folder holds skills and documented interpretations of actual training-method profiles: broad evidence-informed endurance training, named coaching systems, teams, or platforms. A profile may draw on textbooks, institutional guidance, research reviews, books, articles, courses, interviews, podcasts, or other published material that supports that training method.

Profiles are not official material from, endorsements by, or claims to represent the named team or platform. They are our own structured interpretation of the source material for use in this training-card library.

Every card must follow `.agents/skills/coaching-philosophies/references/coaching_foundation.md`. The foundation is always-on library guidance, not a card-level philosophy profile.

## What Belongs Here

- The shared rules that apply to every card live in `.agents/skills/coaching-philosophies/references/coaching_foundation.md`, not in a philosophy profile.
- Each profile describes a distinct training method or coaching system and how we interpret its principles for this library.
- A profile may explain how that system approaches training load, intensity, progression, trail-specific preparation, athlete feedback, and decision-making.
- Each profile records the material that informed it, along with concise notes about what each source supports.

For provenance rules and historical library snapshots, consult the [card philosophy inventory](references/card_philosophy_inventory.md).

## Profile Structure

Each skill folder contains a short `SKILL.md` entry point and three supporting references.

```text
<skill-name>/
  SKILL.md
  references/
    summary.md
    philosophy.md
    sources.md
```

The summary provides a practical overview and review status. The philosophy records our detailed interpretation. The sources record the supporting material, interpretation limits and outstanding review work. Read the relevant references for the assignment. The app also reads the detailed philosophy and reviewed source sections from these references.

Use `_template/` when creating a new profile. Refine the template as we learn what every profile genuinely needs, rather than creating many files before they are useful.

## Profile IDs And Cards

Card profile IDs remain stable. [The canonical registry](../../../training_cards/philosophy_profiles.py) defines those IDs and their display names. Skill folders replace underscores in the ID with hyphens, following the skill naming convention. Examples include `mainstream_endurance`, `cts`, `evoke_endurance`, `swap`, `sharman_ultra`, `80_20_endurance`, and `lydiard`.

- Use one or more canonical profile IDs when a card is shaped by specific training-method profiles.
- Do not use `common`; the shared coaching foundation is always-on and is not a card-level philosophy profile.
- Keep card JSON and Drive storage IDs unchanged when organising skills.
- Do not create a profile ID until its skill folder, documented method and source record exist.

## Source And Interpretation Standards

Use the shared [training-research skill](../training-research/SKILL.md) when investigating sources, updating these profiles or verifying specific training claims. Each philosophy coach can apply this workflow to its own method.

- Record the source clearly enough that we can revisit it.
- Separate what the source directly says from our interpretation, adaptation, or practical implementation.
- Do not treat a source as universal proof or present one system's preference as the only valid way to coach.
- Preserve uncertainty, disagreement, and limits of transfer when they matter.
- Update the profile and its sources when new material changes our interpretation.

## Adding A Profile

1. Choose one training method, named coaching system, or team with enough accessible source material to interpret responsibly.
2. Choose a stable lowercase, underscore-separated card profile ID and the corresponding hyphenated skill folder name.
3. Copy `_template/` and identify the source material before writing broad claims.
4. Write the interpretation in `references/philosophy.md`, distil it in `references/summary.md`, and record supporting material in `references/sources.md`.
5. Adapt `SKILL.md.template` to explain how to apply the method and rename it `SKILL.md` once its text is ready.
6. Review the profile against the shared coaching foundation before registering and using its ID on cards. Update the mapping below.

## Profile To Skill Mapping

| Card profile ID | Skill |
| --- | --- |
| `mainstream_endurance` | [mainstream-endurance](mainstream-endurance/SKILL.md) |
| `cts` | [cts](cts/SKILL.md) |
| `evoke_endurance` | [evoke-endurance](evoke-endurance/SKILL.md) |
| `swap` | [swap](swap/SKILL.md) |
| `sharman_ultra` | [sharman-ultra](sharman-ultra/SKILL.md) |
| `80_20_endurance` | [80-20-endurance](80-20-endurance/SKILL.md) |
| `lydiard` | [lydiard](lydiard/SKILL.md) |

The [coaching systems catalogue](coaching_systems.md) provides orientation across the methods. Their references determine the actual interpretation and evidence status. Shared standards remain in the [coaching foundation](references/coaching_foundation.md) and [card-authoring guidance](../card-authoring/references/card_authoring_guidance.md).

The app resolves these reference paths in `vite_app/philosophy_content.py` using the same underscore-to-hyphen convention. Existing philosophy material was relocated here without a new evidence review. Its recorded review dates, uncertainty and outstanding primary-source work still apply. Each philosophy has a coach definition under `.codex/agents/coaching-philosophies/`. The [coach routing guidance](../../../AGENTS.md#philosophy-coaches) maps coaches to skills and explains assignments and handoffs.
