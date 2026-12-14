---
name: potato-build
description: Build an implementation plan to the end, milestone by milestone, the potato "flow" way. Every commit runs the check gate, each kind of change runs the check that fits it, each milestone gets a slop pass on its diff and a code review (in the background), and the owner's questions wait for the final report. Use for /potato-build, "build the plan", "build it in full", "run the plan to the end", "do M3 to M7", or any long multi-milestone implementation from a plan in a potato project.
---

# potato-build

Runs a plan from `docs/plans/` to the end without stopping for the owner, and without leaving slop behind. The owner is at the two ends: they approve the plan, and they read the final report and run the test sheets. The middle is yours.

Read the project's `CLAUDE.md` first: its potato block names the checks by trigger, the high-stakes changes and the risk class. Where it says something different from this skill, the project wins.

## 0. The plan

No plan yet: write one and stop for the owner's go. That is the only stop at the start. Shape:

```
# Plan: <what a person can do when it is done>
Goal: one paragraph.
Status: one line, kept current.
## Decisions this plan assumes
  Said by the owner (dated) / Proposed by me (they stand unless the owner changes them)
## Where things are today      (read from the code, with file paths)
## In scope / Not in this phase
## Owner steps                 (what only a person can run: a production migration, a deploy, a store form; and the milestone that needs it)
## Milestones
### <TAG>0: <title>
  What is built, in two to five lines.
  Risk: normal | high-stakes (<which check>) | risk class
  Proof: the exact checks that show it works (unit tests for X, access test for Y, a look at screen Z, test sheet).
## Built, and what changed on the way   (filled during the build)
## For the owner                        (filled during the build)
```

A milestone is small enough to review in one sitting (roughly under 800 changed lines) and ends in a working state. A `Proof:` line that says only "works" or "tests pass" is not a proof: name the test or the look. Ask for the owner steps at the start, when the owner is there: a plan whose end-of-plan pass waits on an owner step that nobody asked for ends with nothing verified.

## 1. Each milestone

1. `git switch -c <tag>-<slug>` from an up-to-date `main`. Risk class: a worktree instead, per the project's rule.
2. **Subtract first.** Read the code the milestone touches. Remove what it makes dead before writing the new thing.
3. Build in small commits, one logical change each. The pre-commit gate runs on each; a failure is fixed, never skipped.
4. **Logic goes in plain functions with unit tests**, outside UI, handlers and glue. Write the test with the function.
5. **Run the triggered checks** the milestone touches (the project's "Checks by trigger"). A high-stakes check is never deferred.
6. **A visible change gets a look**: the changed screens on the real surface beside the design they were built from, at the sizes the project names. Not the journey suite.
7. **Slop pass** on `git diff main...HEAD` (section 2). Fix in a commit of its own.
8. Write the milestone's lines in the test sheet (`docs/test-sheets/<tag>.md`): 5 to 10 rows of Where / Do / You should see, for someone holding the real device.
9. **Start the `code-review` skill on the branch in the background** and start the next milestone on a new branch from this one's tip. When the review lands: fix every finding on the reviewed branch, or answer it in the fix commit, then merge (fast-forward). Commit subject: `Fixes from the <TAG> review`, body a numbered list, one line per finding: what it was and what changed.
10. Record any change from the plan, and why, in the plan's "Built, and what changed on the way" as it happens. Put questions for people in "For the owner", not in the chat.

## 2. Slop pass

Read the whole diff once as a reviewer who will keep this code for years. For each hit, fix it; do not explain it.

| # | Look for | Do instead |
|---|---|---|
| 1 | A second way of doing a thing: a new helper, type, hook or constant beside one that exists (`grep` the name's words before adding) | use or extend the existing one; delete the loser |
| 2 | Logic (a branch, a rule, a calculation) inside UI, a handler, a route or glue | a plain function with a unit test |
| 3 | An option, parameter, flag, interface or config entry with one caller or one value | inline it |
| 4 | Defensive code for states the types or the caller rule out; a `catch` that swallows; a fallback that hides a failure | delete it, or fail loudly with a message that names the cause |
| 5 | Dead code: unused exports, an old path kept "in case", commented-out code | delete it; git keeps it |
| 6 | Comments that narrate, TODOs, "for now" | a better name, a type, a test, or the commit message |
| 7 | Three or more near-identical blocks | data plus one loop |
| 8 | Vague names: `data`, `info`, `handle`, `manager`, `util`, `helper`, `process` | a name that says what it is in this domain |
| 9 | A test that asserts mocks were called, or snapshots a whole output | assert the behaviour a person would notice |
| 10 | A fixed sleep, a blind retry, a timeout with no condition | wait for the condition against a deadline |
| 11 | More lines than the milestone needs | subtract until it does exactly what the plan says |
| 12 | A doc, plan line or README that now says the old thing | update or delete it in the same branch |

The checks already catch some of these (comments, sleeps). The pass is for what a script cannot see. When the same hit shows up in two milestones, it is a candidate for a rule: note it under "For the owner" with the check you would write (`/correct` writes it).

## 3. The end of the plan

1. The regression pass of the saved journeys (`verify-<app>`), and a risk-class before/after against `main` if the plan has any. Each failure gets the `diagnose` skill before a fix.
2. The plan's Status line says what is built, merged and shipped, and what is not.
3. The final report, in the chat and in the plan's "For the owner":
   - **Before users get it (owner):** each step, in order, with the command.
   - **Test sheets:** the paths.
   - **Changed from the plan, and why:** one line each.
   - **For people to review:** wording, legal, design, content, each with where it is.
   - **Proposed rules:** slop that repeated, with the check that would stop it.

## When to stop mid-plan

Only for:
- something irreversible or outward-facing the plan did not cover (a production migration, a publish, a message to people, money);
- a high-stakes check that fails and the fix would change the plan's decisions;
- a measurement that shows the plan's premise is wrong.

Say what you found, what you propose, and keep building whatever does not depend on the answer.

## Measuring the process

If a check costs more than it finds (runs that fail on the harness, not the app; minutes per milestone with no finding), write the numbers down and propose the change. A process rule changes with its evidence in the commit message, the same as code.
