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
