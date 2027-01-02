# EmberQuest HD continuity

On feature/emberquest-hd, read the top of [the handoff](docs/emberquest-hd-handoff.md) before planning work. “CHAD” or “Chad” means Continue, Handoff, Act, Document. “EQ” means EmberQuest. A topic after CHAD redirects the current task. Follow the latest user instruction.

Verify the live PR head and the checkpoint before acting. Continue through authorized steps without asking Dan to repeat decisions. Update the current checkpoint in the same commit as each meaningful change, including work in progress. Record new decisions immediately. Check deployment after pushing. Never merge or publish to production without explicit approval.

## Always keep the handoff current

Dan explicitly requests an up-to-date docs/emberquest-hd-handoff.md. After checking the branch and before implementation or verification work, write and push an **In progress** checkpoint with the starting revision, scope, latest instructions, and next step. Preserve any other pending tasks. Update that entry as work proceeds, marking it **Blocked** if interrupted or **Verified** only after the stated checks pass. Do not start this cycle for a status question or a documentation-only closeout. Record new decisions as they happen, checkpoint meaningful progress with each push, and close pending verification notes before the end of a batch. Include the latest playable revision, direct preview links, checks actually run, remaining limitations and the next concrete action. Before pausing or handing off, reconcile the checkpoint against the actual PR. Never mark a pending check as passed.

## Test cadence

For multi-step work, run only new, targeted checks during implementation. After completing all requested steps, run the shared regression suites once for the combined changes. Do not repeat the same suite after each step. If a check fails, fix it and rerun the affected checks. Carry results and pending suites into CHAD across sessions so resumed work avoids duplicate runs. Report skipped or blocked coverage. GitHub and Netlify may run their own automatic checks on push.
