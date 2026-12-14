# potato-skills

![The Potato Hourglass: the owner plans at one end and verifies at the other, the agent builds milestones in the middle without stopping, all resting on the Potato Pyramid](docs/potato-hourglass.png)

Claude Code skills for building any project the "Potato Pyramid" way, from Lauren Tan's talk *All code is slop (except mine)*: trust comes from the codebase first, then automated checks, then verification on the real app, then a thin rules file, and human review last.

## The Potato Hourglass (flow mode)

Time runs left to right.

- **Owner, before.** One sitting: research and the code as it is, the owner's decisions and the agent's defaults, milestones each with a `Proof:` line, the risk named and the owner's own steps listed. Then "go: build it in full". Questions for people wait for the final report.
- **Agent, no stops.** The commit gate runs on every commit (about 15 to 30 s). Each milestone is built, gets a slop pass on its diff, and goes to `code-review` in the background while the next milestone starts; findings are fixed on its branch before it merges. A high-stakes check (access rules, money, data that must not leak) is never skipped. Large mode put the owner here after every change; flow mode does not.
- **Owner, after.** Once, at the end of the plan: the saved journeys (and a before/after for the risk class), the test sheet on the real device, the final report, then the release with the full journey set. Findings go to fix branches built the same way.
- **The pyramid underneath is unchanged:** the codebase (one way to do each thing, logic in plain tested functions), checks (gate per commit, ratchets, triggered checks), verification (a look per change, journeys per plan), a thin CLAUDE.md, and the owner at the top. Slop seen twice becomes a check.

Flow came from a real project that started in large mode and relaxed it with measurements: one day, 51 automated device runs took 87 minutes, and 24 of the 25 failures were the test harness or the devices, not the app. The expensive checks moved to where the risk is; nothing that guards against slop was dropped.

## Modes

| | hackathon | product | flow | large |
|---|---|---|---|---|
| For | an event or a spike | real users coming | long-lived code built from plans by agents | code where any regression reaches paying users at once |
| Prove the work on the real app | the demo path | verification skill | a look per visible change; saved journeys at the end of a plan | before/after per behaviour change |
| Unit tests | optional | where they fit | in the commit gate; all logic in plain tested functions | where they fit |
| Code review | none | the owner | `code-review` on every milestone, in the background | the owner, per change |
| Quick fixes | allowed, logged in `DEBT.md` | a check after the second time | ratcheted down | ratcheted down |
| Comments | allowed | no new ones | ratchet | ratchet |
| Pre-commit checks | off | on | on | on |
| Worktrees | off | risky changes | the named risk class only, once per plan | every behaviour change |
| The owner | tests the demo | tests features | approves the plan, then reads the final report and runs the test sheets | approves each change |

Most agent-built projects belong in **flow**. Large mode is for the code where per-change comparison is worth its cost; a flow project names that code as its risk class instead of putting everything there.

## Skills

| Skill | What it does |
|---|---|
| `/potato-start hackathon\|product\|flow\|large` | Sets up, adopts or upgrades a project: a managed block in its CLAUDE.md, and for product/flow/large the `scripts/check` gate, ratchets, pre-commit hook and a verification skill |
| `/potato-build` | Builds a plan to the end the flow way: milestone loop, checks by trigger, slop pass, background review, final report |
| `/potato-help` | Lists every command here and the pstack skills that go with them |

## Install

```sh
git clone https://github.com/Jaseelkt007/potato-skills ~/potato-skills
sh ~/potato-skills/install.sh
```

`install.sh` links each skill into `~/.claude/skills` and adds a SessionStart hook to `~/.claude/settings.json`. Run it again after pulling; it is idempotent. To update: `git -C ~/potato-skills pull`.

Requires git and Node (the check gate runs on Node). The pstack skills that `/potato-help` lists (and `/potato-start` uses for verification) come from Lauren Tan's [pstack](https://github.com/cursor/plugins/tree/main/pstack) and are installed separately; `install.sh` checks for them and prints the command if they are missing:

```sh
npx skills add backnotprop/pstack -g
```

## Updating existing projects

The block `/potato-start` writes is tagged `<!-- potato-start:begin mode=<mode> version=<n> -->`. When `skills/potato-start/VERSION` goes up, the SessionStart hook tells every project with an older block to run `/potato-start <mode>`, which replaces only that block and adds what is new. A project with a CLAUDE.md but no block is never nagged; a git project with no CLAUDE.md gets a one-line suggestion.

Adopting an existing project starts every ratchet at today's counts, so nothing has to be fixed on day one, and deletions are only proposed.

## Changing the skills

Edit under `skills/`, test in a throwaway repo, and bump `skills/potato-start/VERSION` when the CLAUDE.md templates or check files change, so projects get the update reminder.
