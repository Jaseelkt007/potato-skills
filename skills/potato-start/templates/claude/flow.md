## How we build here (flow mode)

Built on Lauren Tan's "Potato Pyramid": trust comes from the codebase first, then automated checks, then verification on the real app, then this file, and human review last. Flow mode keeps every guard against slop and moves the expensive checks from every change to the points where risk actually is. The owner is at the two ends of a plan, not in the middle of it. The `potato-build` skill runs a plan this way.

- **A plan before code.** Work longer than a day starts as `docs/plans/<date>-<slug>.md`: the goal, the owner's decisions, the defaults the agent chose (they stand unless the owner changes them), milestones in order, and a `Proof:` line on each that says what shows it works. Once the owner says go, the plan is built in full without stopping.
- **Never block on the owner mid-plan.** Questions that need a person (wording, legal, design taste, content) go in the plan's final report, not into the middle of the build. Stop only for something irreversible or outward-facing that the plan did not cover.
- **Checks in layers, each paid for where its risk is** (the project's layers are listed in "Checks by trigger" below):
  - every commit: `node scripts/check/run.mjs`, kept under about 30 s;
  - every change of a kind the project names as high-stakes (access rules, money, data that must not leak): its own check, never skipped;
  - every piece of logic (statuses, rules, calculations, anything with a branch) lives in a plain function with unit tests, not inside UI or glue code;
  - every visible change: a quick look on the real surface beside the design it was built from. A look, not the journey suite;
  - each milestone: the `code-review` skill on its diff, every finding fixed on the branch or answered in the fix commit. It may run in the background while the next milestone starts;
  - the end of a plan: one regression pass of the saved journeys (`verify-<app>`), then the owner's hand test from a short test sheet;
  - before a release to users: the full journey set.
- **Slop pass on every milestone's diff before review** (the `potato-build` skill lists it): no second way of doing a thing, no logic in UI, no speculative option or layer, no defensive code for states that cannot happen, no dead code, no new comments, tests that check behaviour.
- **Diagnose before fixing.** Use the `diagnose` skill before saying why something failed: a causes table, each row labelled Observed, Counted, Read or Guessed. A fix names the Observed or Counted row it answers. Reports go in `docs/investigations/<date>-<slug>/` (check `diagnosis-causes-table`).
- **Measure before you fix**, and measure the process too: a check that costs more than it finds is changed, with the numbers, in the commit that changes it.
- **Checks before prose.** When the same correction comes up a second time, add a rule in `scripts/check/rules/`, then delete any paragraph here that said it.
- **Ratchets** (`scripts/check/baseline.json`) cap fixed sleeps, comment lines and other debt per file. A lower count fails until `node scripts/check/run.mjs --tighten`. Never raise a cap by hand.
- **No new comments. No "wait and hope". Delete before adding.**
- **One branch per milestone** in the main checkout; fast-forward merge once the checks pass and the review is answered. A worktree and a before/after comparison against `main` only for the project's risk class (named below), and then once per plan at its end, not per change.
- **A milestone's order:** branch, small commits (checks on each), triggered checks, slop pass, test-sheet lines, `code-review` in the background, fixes, merge.
- **The plan is the record.** What changed from the plan and why goes in its "Built, and what changed on the way" section, written as the work goes. The final report lists what the owner must do, test or decide.
- Checks run on every commit (`.githooks/pre-commit`). Never commit with `--no-verify`. Many small commits, one logical change each.

### Checks by trigger

Fill in for this project; one line each.

| When | Check | Cost |
|---|---|---|
| every commit | `node scripts/check/run.mjs` | |
| high-stakes change: | | |
| visible change | quick look on: | |
| end of plan | `verify-<app>` journeys, owner's test sheet | |
| before release | | |

### Risk class

Changes that still get a worktree and a before/after comparison (once, at the end of their plan): fill in, for example the hot path, prompts, payments.
