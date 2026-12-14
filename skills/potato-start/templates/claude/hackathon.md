## How we build here (hackathon mode)

Speed first, but a demo that breaks on stage is the expensive failure.

- **Prove the demo path before saying done.** Run the real thing once (the page, the CLI, the endpoint) and check what a judge will see. "It compiles" is not done.
- **One way to do each thing.** Don't leave a second copy or a dead attempt in the code; delete it. Agents copy whatever they find.
- **Quick fixes are allowed, and each one goes in `DEBT.md`** (one line: file, what was hacked, the real fix). A fixed sleep, a hard-coded value, a skipped error path all count.
- Comments are fine. No pre-commit checks, no worktrees.
- If this project lives past the event, run `/potato-start product` to tighten up; it starts from `DEBT.md`.
- **Diagnose before fixing.** Use the `diagnose` skill before saying why something failed: label each cause Observed, Counted, Read or Guessed, and fix only what is Observed or Counted.
