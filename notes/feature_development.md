# Feature development guide

Use this workflow for new features and substantial changes. Small fixes can use the relevant steps only.

## Define the behavior

1. State the user task, entry point and expected outcome.
2. Identify existing components and data owners using [project structure](project_structure.md) and the app guides.
3. Describe normal, empty, loading, error and cancellation states where relevant. Identify what is saved and when.
4. Check whether the change affects card content, schemas, reuse, cloud operations or browser storage. Consult the corresponding owner documents before changing those contracts.

## Implement

1. Put state and logic with the module that owns them. Reuse existing controls and keep presentation separate from data rules.
2. Follow the UI, interaction, component and accessibility guides for browser work. Check desktop and mobile layouts.
3. Preserve existing saved data and public interfaces unless the feature explicitly requires a migration. Explain any migration and test compatibility.
4. Keep changes focused. Document exceptions beside the implementation and update the relevant durable guide when a rule changes.

## Review and finish

1. Run the checks appropriate to the change in [the testing guide](testing_guide.md).
2. Walk through the user task, including failure and cancellation paths. Check keyboard operation for changed UI.
3. Review the diff for unrelated changes, secrets, generated files and local cache data.
4. Report behavior changed, checks performed and any remaining limitations. Put future ideas in the backlog only when they remain actionable.

## Independent technical review

For substantial code changes, the main agent assigns a fresh instance of the relevant existing developer to review the finished implementation. Use `backend_developer` for Python/domain contracts, `frontend_developer` for browser behavior and visual/UX work, and `library_engineer` for storage/sync implementation. For changes spanning roles, cover the producer and consumer together and identify each reviewer's scope. Keep small, low-impact changes proportional to the testing guide.

Give the reviewer the requested behavior, the final diff or changed files, relevant source and consumer contracts, available fixtures or previews, and the reported checks. Start a fresh context when supported. The reviewer should inspect the implementation and relevant callers, assess the important failure and cancellation paths, and verify claims against code or observable behavior. The author's explanation and a passing test result are evidence to assess alongside the implementation.

Review correctness, regressions, compatibility, scope and maintainability as relevant. For frontend work, include appearance, interaction and accessibility against the maintained guides. For backend and sync work, include data contracts, validation, side effects and partial-failure behavior. Use existing checks and run additional focused checks when a finding or unresolved concern justifies them. Use disposable fixtures or plans for checks that change local data, and keep remote operations within the assignment's authorization.

Return consequential findings first. Identify the affected file and location or symbol, the triggering condition, user or data impact, supporting evidence and a proposed correction. State when there are no material findings within the checked scope, and report unverified behavior and unavailable checks. Apply edits only when the review assignment includes them. The main agent routes corrections to the implementation owner and obtains a focused recheck of affected material when substantive findings are addressed.

A separate review by the implementation author is a self-review. If a separate context or delegation is unavailable, state that limitation and describe the actual review performed. Report executable checks and independent review as distinct results. Review conclusions do not expand the assignment's publication or transfer scope.
