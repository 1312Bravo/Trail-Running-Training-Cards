# Session workout review

Use this reference with the shared [card-review workflow](../SKILL.md). A session card should support choosing and executing a workout. Read [the session schema](../../../../training_cards/schemas/session.py) for its workout structure and the [duration audit](../../../../training_cards/scripts/cache/audit_session_content.py) for the existing executable checks.

- Review the card as a standalone Browse choice and in its stated pathway role. Check its purpose, entry requirements, preparation context and relationship to surrounding training. The athlete should understand when to choose it without reconstructing the pathway.
- Check the session family, terrain, effort, duration and expected adaptations for agreement. Ability labels need support from the actual options and entry conditions. The instructions should offer relevant adjustments and clear cues to reduce or stop the work.
- Read each selectable workout option from preparation to completion. Check that its instructions are executable and that its selection and load notes explain whom it fits and how its cost differs from other options.
- Check workout blocks, options and parts. `DO_ALL` combines the options, `CHOOSE_ONE` selects an option and `OPTIONAL` marks work that can be omitted. Conditional preparation belongs in an optional execution mode.
- Verify repeats mechanically. Parts should describe one round when the round count is stored on the option. Include every written recovery in the calculation. If the last recovery is meant to be omitted, the actual prescription and structure must express that intent clearly.
- Recalculate duration for each option and compare `typical_duration` with the full written envelope. Include warm-up, main work, recoveries and cooldown. In the existing audit, optional work contributes to the upper bound and can be omitted from the lower bound. Review that contribution and the combined envelope across selectable options. Note ambiguous durations or repeat syntax that need manual assessment.
- Evaluate progression and regression against the intended stimulus and total recovery cost. Consider both cardiovascular effort and terrain-related muscular or technical demand where relevant.
- Distinguish repeatable coaching observations from standardised physiological assessments. Check evidence before presenting a workout, comparison or test result as a validated measurement protocol.

After session-content review, run the session audit as directed in the shared workflow. It checks placement text, main-option selection, optional preparation and duration envelopes in the cached library. Assess coaching suitability and claims alongside those mechanical checks, and report the scope of each.
