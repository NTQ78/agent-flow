---
description: Verify — tests, builds, drive the real app, slop-test, code-review
argument-hint: card link | LF-N (empty = oldest card in In progress)
---

Read `~/.claude/flow/CONVENTIONS.md` first, then the project's `.claude/flow.md` for test/build
commands and how to run the app.

Card: $ARGUMENTS — a link, or `LF-N`. If empty, `LF ls <project> --column "In progress"` and take
the oldest. `LF` means `node C:\Users\VNT\.claude\flow\lf.js`. `LF get <card>` first.

This command exists to catch **green tests over a broken app**. **The unit of verification is the
build block's file list, not the working tree** — a tree carrying unrelated uncommitted work has no
usable "current diff", so scope every file-level check and the review to that list.

## 1. Gates, scaled to reach — run LAST, once

**Order: §2 spec → §3 review → §4 walk → fix → these gates on the final code.** A fix after them means
running them again, so nothing here starts while a finding is open; until then, only related tests.
Scale them to what the change can reach, **not to the card's size label**; the build block's file list
decides the tier and the verify block says which and why.

**Wide** — a changed file is shared (UI primitives, `lib/`, hooks, i18n, config, an entry point),
or the card carries a migration or a BE change: the full declared set, suites through `suite.js`.
**Confined** — every changed file is a leaf nothing else imports:

- **typecheck project-wide, unscoped** — the one check that sees files this change did not touch
- lint and the formatter over the card's files only (only the formatter catches rewritten line endings)
- tests **related to** those files — `vitest related --run <files>`, or the equivalent; "No test
  files found" exits 0 and is reported as *no coverage reaches these files*, never a pass
- the production build **only** when the change adds an import, dependency, config or entry point

Logs go in the card's folder; name them, `/ship` reuses them. **Peers in the tree** (`/s` Step 0): note
the card files' mtimes around the gates and re-run what moved; a peer's red build goes to `/ship`.

## 2. Reconcile the spec against the code, then the test list

**First, read every file the spec block named and confirm the code says what the spec says** —
signatures, file names, the shape of what is passed. **The code wins** on a small divergence:
rewrite the spec block so it stops lying (`LF section <card> spec --file ...`) and say so; a
contradiction big enough to change the design goes back to the user.

Then the numbered case list: for each case, is there a test, and does it exercise that case? List
the cases **with no test** — that matters more than the suite passing.

## 3. Code review — before the app is driven

Run `/code-review` scoped to the card's files, **and walk every guard yourself, both ways**: for each stored
status, flag or date it reads, list what sets it, what returns the subject to normal (undo, cancel,
reactivate, another door, another tab) and what is then offered; a state with no way out is the finding.
Fold all into the verify block: must fix / should fix / noted. Code this card only moved past is **noted,
not fixed** (`LF work <card> --defer "…"`, never a new card). Deferred items do not block closing.

## 4. Drive the real app (only when FE changed)

- **One probe per card, on the project's kit, through `probe.js`** (command in `flow.md`): its watcher
  reports overflow, cut text, raw keys, broken values, console and request errors on every frame, so
  your own checks are for what the card promises. No kit yet? Write one, record it in `flow.md`
- **Walk every state a person passes, not only the happy end**, and name each to the probe, which fails on
  one never reached: the gate or code before it, empty, loading, filled with the longest value, wrong
  input, refused, closed elsewhere, reopened. Also **every screen that renders what changed** — each
  route importing a changed component, each reader of a set or token the card touched (grep)
- **Look at the pictures once per state**, at 375 and the widest: a toolbar row shares one top, the primary
  action is in view. A defect you see is fixed here, shown red first, deferred only on the owner's word
- **While fixing, one combination; at the end, the four `pairs`** (every two of locale, width and look meet).
  A red is read before it is re-run; a check that never went red proves nothing (put the defect back)
- **Interactive states take real input** (hover, focus, click), never a computed style nobody touched
- When the environment cannot supply the identity the card is about, drive the branch at the
  client boundary, never by writing to the server, and **say the identity was simulated**
- **The running API can lag the FE**: a DTO field it lacks is an environment gap the FE must survive
- **Verify the outcome, not the mechanism.** A 302 whose target bounces back is a loop; a
  page-load screenshot says nothing about the sheet, toasts and Zod messages behind a click

## 5. Slop-test the new UI

Only when there is new or substantially changed UI. Compare the screenshots just captured
against CONVENTIONS §7 and apply its precedence clause: fix what the agent chose, report what the
requester specified. Record both in the verify block.

## 6. Handling failures

- **Technical failures** (wrong type, missing key, imports, lint, build config): fix, re-run,
  record. A **deployment-config** defect counts — fix it in the repo, not in a paragraph.
- **Reproduce a failing external call standalone before changing any code.** A log line names the
  symptom; the response body names the cause.
- **Business-logic failures** (wrong result, transition, permission): **STOP**. Measure the cause
  and which paths show it, *then* offer options and ask; the card stays In progress (§7).
- **A fix at `/c` is new code**: before closing a finding, grep its siblings (same pattern in the
  file, every parameter on the same input path) and re-run related tests over what it touched; a
  fix adding a branch or state gets its own scoped `/code-review` before the verdict.
- **A red test is a claim about the product**: find which side a person decided before making the
  assertion match. A red no card owns is raised with the owner for its own card, never parked.
- **Record friction** per CONVENTIONS §9 — an untested case, a failure a soft gate let through.

## 7. Verdict

Write the verdict to a scratch `.md`: pass/fail per item, gate tier and why, untested cases, spec
divergences, review findings, slop-test result, screenshot paths, and the points re-checked.
**Every `[ASSUMPTION]` or owner question still open is asked now** if the owner is at the
keyboard, else it fails the card below; Review never carries "open before `/ship`".

Always `LF section <card> verify --file <scratch.md>`. Then, **pass** — every item green, no
untested case unexplained — `LF move <card> Review` and `LF tick <card> Verify`.

**Fail, or an escalation you refused to guess — the card goes back, loudly:** `LF move <card>
"In progress"` and `LF comment <card> --text "Blocked: <what is undecided>"`. Never leave a
blocked card in Review: prose in a verify block is invisible on the board.

Review is where a card rests. Name the other cards in Review and offer `/ship` for the group.
