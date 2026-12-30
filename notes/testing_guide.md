# Testing guide

Choose checks by the behavior affected. Run commands from the repository root unless a different directory is shown. Record failures and checks that could not run.

| Change | Checks |
| --- | --- |
| Documentation only | Check links, references and `git diff --check`. |
| CSS or visual layout | Preview affected views at desktop and mobile widths. Check long text, focus and overflow. |
| React rendering or shared controls | From `vite_app/`, run `pnpm exec tsc --noEmit` and preview affected callers. Run relevant behavior checks below. |
| Search, filters or relationships | From `vite_app/`, run `pnpm test:discovery` after preparing current data. |
| Plan dates, storage or hierarchy | From `vite_app/`, run `pnpm test:plan`. Check editing, cancellation, reload and conflicts in the browser. |
| Python package logic | Run the relevant modules with `py -m unittest`. Use the full suite at larger checkpoints. |
| Card JSON or Drive sync | Run `py -m training_cards.scripts.cache.validate_cache`. Follow the cloud workflow for targeted transfers and readback. |
| Session content | Also run `py -m training_cards.scripts.cache.audit_session_content`. |
| Pipeline, weekly guidance or reuse | Also run `py -m training_cards.scripts.cache.audit_pipeline`. |
| Deployment or major checkpoint | Run the full Python suite, applicable audits, app behavior checks and `pnpm build` from `vite_app/`. The build prepares data first. |

## Browser review

- Check the changed user task from entry to completion, including cancellation and error paths.
- For shared controls, check each affected view. Verify keyboard focus, dialog dismissal, selected states and narrow layouts.
- For saved plans, check reload and data compatibility using a disposable test plan. Avoid changing real saved plans during review.
- For styling changes, prioritize visual inspection. Add automated tests when behavior changes or a meaningful regression needs coverage.

## Reporting

State which checks ran and their results. Distinguish a failed check from one that could not run. Report [independent technical review](feature_development.md#independent-technical-review), self-review and executable checks separately, including the scope and any unverified behavior. Keep generated bundles, credentials and local cache files out of commits.
