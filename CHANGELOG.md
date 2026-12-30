# Changelog

What changed in the flow, why, and — for a `/retro` run — the friction entries that justified it.
Direct decisions are recorded here too, marked as such. The raw friction log stays out of git.

## 2026-12-30 — direct owner decision: checks that take less time and see more

**Decision (owner, verbatim):** "sửa lại đi, hãy tối ưu tiến trình, hiện tại tôi thấy việc test quá lâu nhưng output chưa chắc chắn đã kĩ". Not a `/retro` run, so no clustering.

**What went wrong (LF-309):** the full suite ran at `/s` and again at `/c` and found none of ten defects. Code review, a walk through the screens and the owner did. Browser probes had no limit: a session opened 8 at once, and ran the whole matrix again after small fixes.

- **`flow/probe.js`** (new): browser probes through one queue. At most 2 browsers on the machine and one web server per run, four combinations in which every two settings meet, everything ended and counted afterwards, also when it is stopped from outside.
- **`CONVENTIONS.md` §4** (170 → 170): the machine's budget now covers browsers and servers; each full run happens once per card, last, on the finished code.
- **`s.md`** (110 → 109): the full suite moves out of `/s`; it runs the confined set, callers included, and one browser combination.
- **`c.md`** (110 → 109): review, walk, fix, then the gates once. Every guard is walked both ways, and every state a person passes is visited.
- **`ship.md`** (110 → 110): reuses `/c`'s logs for one card whose code has not moved; a batch or a merge still runs everything.
- **`p.md`** (110 → 110): a screen's cases list its states.

Friction: F-2026-12-23-LF309-c1, -c2, -c3, -c4, F-2026-12-30-HR_APP-01.

## 2026-12-28 — direct owner decision: a closed card gives its disk back

**Decision (owner):** "ok" to adding a step to `/ship` that deletes a card's test builds once the card is finished, after a clean-up of drive D. Not a `/retro` run, so no clustering.

**What went wrong:** every card left at least one 110 MB test build behind, and no command removed them. From August to December 2026 HR_APP collected 289 builds, 4.7 GB of test logs and several browser profiles: 33 GB, on a drive with 29 GB free.

- **`flow/clean.js`** (new): `node ~/.claude/flow/clean.js <project> <folder> … [--delete]`. Without `--delete` it only lists. It reaches direct children of `D:\Agent-Projects\<project>\` and nothing else, and keeps a folder that holds a link, an open file or a note.
- **`ship.md`** (110 → 110): §1 runs it on the cards it has just closed. Paid for by shortening the end of §2 and the final print line.

Friction: F-2026-12-28-HR_APP-01.

## 2026-12-28 — direct owner decision: one heavy test suite at a time on the machine

**Decision (owner, verbatim):** "việc test chạy ngầm tốn quá nhiều bộ nhớ, hãy chỉnh sửa lại quy trình agent_flow". The owner approved the three rules below on 2026-12-28. Not a `/retro` run, so no clustering.

**What went wrong (2026-12-25):** one session split its backend suite into 3–4 processes and ran a second build of it beside them. Seven test hosts filled 32 GB: 99% memory, 100% disk. `/c` and `/ship` said "one suite at a time", `/s` did not, and no rule covered splitting one suite, other sessions, or free memory.

- **`flow/suite.js`** (new): `node ~/.claude/flow/suite.js <label> -- <command>`. The turn is a localhost port, so all sessions queue and a killed run gives it back; a killed run also stops its command. It waits for 6 GB of free memory, then passes the exit code on (75 = gave up, nothing run).
- **`CONVENTIONS.md` §4** (167 → 170): a full suite runs in one process, never split, through `suite.js`.
- **`s.md`** (110 → 110): Step 0 no longer asks sessions to announce a suite and wait for "done"; the queue does it.
- **`c.md`** (110 → 110): the wide tier reuses `/s`'s run when no source or test file is newer than its start, else runs it again.
- **`ship.md`** (110 → 110): the batch run goes through `suite.js`. It still always runs.

Friction: F-2026-12-25-HR_APP-01.

## 2026-12-22 — direct owner decision: a screen is proven at production size

**Decision (owner, verbatim):** "hãy sửa lại UI và ghi nhớ vào agent-flow để không còn tình trạng này diễn ra nữa". It was given after the fifth layout defect the owner found by hand on one card (HR_APP LF-307, the carry-over board). Not a `/retro` run, so no clustering.

**What went wrong:** every check passed on mock data with five rows and short labels. Real data (about 60 people, a 35-character department, half hours) broke five surfaces the probes never saw at that size:
- the dialog scrolled as a whole, so Confirm and the only horizontal scrollbar were off screen;
- header labels wrapped beside their (i);
- the removal confirmation was one paragraph of 48 names;
- History opened a reason box inside every row, and they piled up;
- figures showed "18.5" in Vietnamese.

The last two were on a screen one click away from the one the card changed.

- **`CONVENTIONS.md` §4** (169 → 167): new bullet. A screen is proven at production size, not demo size:
  - count the real rows and the longest stored label in the dev DB and seed the mock to match;
  - drive every surface one click away (its confirm, History, the button that opens it);
  - assert one scroller with the title and the primary action on screen, one-line headers, figures in the locale's format, and at most one inline editor open, else a dialog.
  Friction: F-2026-12-22-LF-307-08, F-2026-12-22-LF-307-10, F-2026-12-22-LF-307-11.
- **Compressed to stay in budget:** §2's Done paragraph 5 → 3 lines; §8's fenced path joined into its sentence (−4).

## 2026-12-11 — sixteenth `/retro` run: what is still open when a card moves on

**Counts:** 321 unpromoted (2026-08-25 → 2026-12-11): HR_APP 212, ManageTask 30, sa-ban 27, ATMedia 4, wcl-admin-timeclock 3, 45 without a project. 85 resolved this run (65 promoted on a diff, 14 verified missing-facts, 7 covered, 4 rejected), 236 left watching.

**What the owner approved:** A–K, all.

- **`c.md`** (110 → 110):
  - A1, §7: every `[ASSUMPTION]` or owner question still open is asked at the verdict when the owner is at the keyboard, else it fails the card; Review never carries "open before `/ship`". Entries: F-2026-12-11-LF-295-ship3, F-2026-09-25-424 (a section built, verified, then removed at /ship), F-2026-09-28-x0668.
  - A2, §4: overflow at 375 px is measured in each scroller or clipping box, not only the page. Entries: F-2026-11-30-LF-283-03, F-2026-11-19-LF-279-02.
  - A3, §4: every locale is driven with admin-entered data too. Entry: F-2026-12-10-LF-295-c6, one occurrence promoted on severity (the card went back for a column, a migration and two dialogs).
  - A4, §6: a `/c` fix adding a branch or state gets its own scoped `/code-review` before the verdict. Entry: F-2026-11-30-LF-284-06, one occurrence promoted on severity (two state bugs shipped, LF-284 reopened).
  - **Compressed:** the typecheck bullet 2 → 1, the logs/peers paragraph 4 → 3, the DTO-lag bullet 2 → 1.
- **`s.md`** (110 → 110):
  - B1, close-out: `/code-review` at `/s` also when a card changes form state or edits a shared file (`/c` §1), not only for a write path. Entries: F-2026-11-17-LF-269-3, F-2026-11-30-LF-285-02.
  - B2, close-out: each numbered case names the test or probe check observing it, tagged with the case number. Entries: F-2026-10-16-706, F-2026-12-01-LF-288-04.
  - B3, i18n: after the pass, audit keys no code names, values identical in every locale and raw text left in the touched components. Entries: F-2026-12-10-LF-295-c4, F-2026-10-07-x0911, F-2026-11-02-LF-206-3.
  - B4, mocks: a changed side effect, guard count or accepted value set is mirrored too. Entries: F-2026-09-25-446, F-2026-11-30-LF-287-04, F-2026-10-08-x0937, F-2026-11-05-retro16-11.
  - **Compressed:** absolute rule 5 (2 → 1); the Write tool now refuses a file not read in the session.
- **`intake.md`** (109 → 110, at budget):
  - C1, Step 5: a claim about the code (a control, a side effect, "none exists") cites the file:line or the grep; "your own report" now includes your own answer. Entries: F-2026-12-02-LF-290-02, F-2026-12-02-LF-290-05 (the owner decided on the wrong fact), F-2026-11-30-LF-284-02, F-2026-12-02-LF-291-02, F-2026-11-04-retro16-06.
  - C2, Step 7: a redesign, or a drawing handed over, gets its direction asked with a preview per option, never a style adjective. Entries: F-2026-10-16-697 (~3 h rework), F-2026-10-16-693, F-2026-12-03-LF-289-03 (two built-and-reverted rounds), F-2026-12-02-LF-289-05, F-2026-11-17-LF-271-04 (ATMedia). Two projects.
  - C3, Step 8: `LF new` takes `--labels "<type>"` and a required `--priority`; the old template put priority in the labels, which the board refuses in lower case and which goes stale. Entries: F-2026-11-30-LF-283-01, F-2026-10-13-x0987.
  - **Compressed:** the verbatim line 2 → 1 (CONVENTIONS §3 says it); Step 9's print and ask joined.
- **`p.md`** (110 → 110):
  - D1, Step 0: reworded, not added. Survey before the first round: each number, field, guard and action an option quotes, what it does and what depends on it. The rule existed since 2026-10-16 but was missed three times. Entries: F-2026-10-19-713, F-2026-10-20-746, F-2026-11-11-LF-253-01.
  - D2, Step 4: a check-then-write names what holds the check until commit (rowversion, lock, one transaction). Entries: F-2026-11-25-LF-281-7 (deleted personal data could be revived), F-2026-10-08-x0944, F-2026-10-01-596.
  - **Compressed:** Step 8's friction line dropped the parenthesis CONVENTIONS §9 already states.
- **`ship.md`** (110 → 110), E: the batch print lists the Done cards not yet live and says a dropped card still rides in one shared tree; each deploy option names the releases and migrations it carries. §0's "(§2)" pointer removed with the CONVENTIONS lines it cited. Entries: F-2026-12-02-rel-02-02, F-2026-12-03-release-03, F-2026-11-12-REL-03-01, F-2026-12-03-release-02.
- **`CONVENTIONS.md`** (170 → 169):
  - F1, §2: an owner ruling that drops or supersedes part of an open card goes into that card when made, dated; strip and re-gate, or close it linked; the replacement is a new `/intake`. Entries: F-2026-10-01-591, F-2026-12-02-LF-290-08, F-2026-09-22-289.
  - F2, §4: a red counts only for the mutation's own reason (detail read, state arranged before caches fill), then green on restored code in the same harness. Entries: F-2026-12-04-LF-294-10, F-2026-12-02-LF-289-11, F-2026-12-03-LF-289-02.
  - **Deleted:** §2's "Code lives in one shared tree…" and §4's "Stop too when a card OUTSIDE the batch…". Both restated `ship.md` §0, the only stage that acts on them.
- **`lf.js`** (H): `unlabel <ref> <name>` removes exactly one label and resends the rest (PATCH replaces the set); `priority <ref> LOW|MEDIUM|HIGH`; `new --priority` is normalised and validated before the POST. Both read back after writing. The server contract was read from ManageTask `supabase/functions/api/index.ts` and `_shared/validation.ts`. `lf.test.mjs` 102 pass; three mutations of the new helpers each turn it red. LF-295's stale `needs-approval` label was removed with it. Entries: F-2026-10-20-733, F-2026-10-13-x0987.
- **Project files (not in this repo):**
  - G, HR_APP `flow.md`: the census line saying production is "the operator's to query" was stale since `claude_ro` (2026-11-04); it now points at the memory's connect block and asks for one measurement set (F-2026-10-20-731, F-2026-11-13-LF-260-1, F-2026-11-30-LF-284-01, F-2026-12-03-LF-293-03). New traps: two clocks (F-2026-09-24-335-b, F-2026-11-09-LF-243-03, F-2026-11-03-LF-211-8, F-2026-12-01-LF-288-03), the bash `$-` regex (F-2026-11-30-ship-02), the 62-column payroll workbook (F-2026-12-04-LF-294-03). The two copies of the mutated-run screenshot trap merged into one.
  - I, ATMedia: `.claude/flow.md` created at `D:\Project\FREE\ATMedia` (gitignored there) with the dev-DB-is-production and stop-`next dev`-before-build traps. Entries: F-2026-11-17-LF-271-01, -03, -05.
- **Promoted without a diff:** 14 `missing-fact` entries verified present: sa-ban LF205-c-3, LF210-s-1/s-2/s-4/c-3/c-4, LF212-s-3/c-2; HR_APP LF-282-1, LF-283-02/04, LF-287-03, LF-288-02, LF-295-02.
- **Covered by an existing rule:** F-2026-10-08-x0976, F-2026-10-08-x0967, F-2026-10-07-x0902, F-2026-10-07-x0887, F-2026-11-04-REL1104-2, F-2026-12-02-rel-02-04, F-2026-09-30-566.
- **Rejected:** F-2026-10-20-751, F-2026-10-08-x0952, F-2026-10-12-x0983, F-2026-10-30-07 — stale: LF-258 widened the FE test timeouts, and four full FE runs on 2026-12-10/11 were green.
- **Log hygiene (K):** 123 unpromoted entries off the §9 schema were normalised: `note`/`summary`/`text` → `what`, `card` → `req`, a leading `/` dropped from `stage`, 12 new ids `F-<date>-retro16-NN`. No text was lost (0 conflicts).
- **Watching:** LF-281-2, LF-265-1, 10-07-656, LF-294-11, 08-27-126, LF-294-01, LF-270-1, LF-213-1, LF-249-8, 09-25-408, the LF-198 peer-ship entry, sa-ban e2e flakiness, a11y lint, and about 220 older singles.

## 2026-11-19 — fifteenth `/retro` run: every path into and out of a new state

**Counts:** 281 unpromoted (2026-08-25 → 2026-11-18): HR_APP 191, ManageTask 30, sa-ban 27, ATMedia 6, wcl-admin-timeclock 4, 23 without a project. About 238 had been left watching by the fourteenth run; 43 are new (LF-259 → LF-275, plus ATMedia LF-271). 35 promoted, 2 rejected, 244 left watching.

**What the owner approved:** P1–P7, all.

- **`p.md`** (110 → 110):
  - P1, Step 4 "new value in a shared vocabulary": the readers now include mock handlers. The bullet also lists every transition OUT of the value and what the previous build does on reading it. An action that gains a side effect, or a route widened, lists every other path to the same state (drag, import, retry) and each branch the old rule made unreachable. An optional field on an update states omitted = keep or clear.
    - Entries: F-2026-11-16-01, F-2026-11-18-LF-270-01, F-2026-11-18-LF-270-02, F-2026-11-16-06, F-2026-11-17-HR_APP-2, F-2026-11-16-03, F-2026-11-16-LF-265-3, F-2026-11-17-LF-271-06 (ATMedia), F-2026-10-07-x0900, F-2026-10-20-739, F-2026-10-27-21.
  - P2, Step 2: a gate on someone else's step names how its actor learns it opened. A notice to act names the screen, and the control there that does it. The measured-slack rule now names "a new role in a matrix" too. Entries: F-2026-11-18-LF-274-01, F-2026-11-18-LF-274-03, F-2026-11-13-LF-261-1.
  - P4, Step 1: a safety rule every call must obey lives in the seam the calls share, never copied into each caller. Entry: F-2026-11-18-LF-273-01, a single occurrence promoted on severity: test mail reached a real employee because 5 of 8 notifiers lacked the per-caller redirect.
  - **Compressed to stay in budget:** the five-bullet layer list became three lines; the migration and permission constraints became one line; the example "(a leaver, a removal, …)" was dropped.
- **`intake.md`** (110 → 109), P3, Step 7:
  - At the keyboard, ask EVERY hard question; more than four is more rounds.
  - A role, permission or who-does-what change is shown first as an actors × actions table, with every identity the app already has for that role as a row.
  - A storage option states its readers, counted.
  - **Compressed:** Step 3 went from 5 lines to 2.
  - Entries: F-2026-11-16-LF-261-4 (a full /p+/s+/c cycle reverted), F-2026-11-16-07, F-2026-11-17-LF-271-02 (ATMedia), F-2026-11-18-LF-272-02.
- **`ship.md`** (110 → 110), P6, Step 0: an artifact maps to a pushed commit. Run `git fetch`, then commit and push (with the owner's OK) BEFORE the build.
  - **Compressed:** the smoke-test rollback line joined the bullet above it.
  - Entries: F-2026-11-17-HR_APP-1, F-2026-09-03-168 (wcl-admin-timeclock). Two projects, so a structural gap.
- **`CONVENTIONS.md`** §4 (169 → 170, at budget), P5: an editing script reads and writes bytes, and checks every anchor in every file before writing any. This rewords the existing script rule, which was broken again (a heredoc swallowed by a later redirect). Entries: F-2026-11-18-LF-270-03, F-2026-11-18-LF-272-03, F-2026-11-18-LF-275-03.
- **HR_APP `flow.md`** (project-local, P7):
  - A department's posts show only in the employees toolbar's position filter (F-2026-11-18-LF-272-05; never applied at /c).
  - "Who manages" has three identities: the department list, the pinned Line Manager and the Director VN post (F-2026-11-16-07).
- **Promoted without a diff:** 10 `missing-fact` entries verified present in HR_APP's flow.md: 11-13-01, 16-04, LF-272-01/04, LF-273-02/03, LF-274-02/04, LF-275-01/02.
- **Rejected:**
  - F-2026-11-18-LF-273-04: covered by p.md Step 1 "by shape, not name" and the fourteenth run's signature rule.
  - F-2026-11-16-02: covered by p.md Step 8's locked-rules line.
- **Watching:**
  - REL-03-01, LF-260-1, 11-13-03, LF-265-1, LF-270-1, LF-269-3 and LF-271-04.
  - ATMedia's facts LF-271-01/03/05: no ATMedia repo or flow.md was found on this machine.
  - The FE full-suite flakes (noise), still waiting for an HR_APP card.
  - About 230 older single entries.

## 2026-11-12 — fourteenth `/retro` run: inspect an API by signature, not by name

**Counts:** 233 unpromoted. 231 were left watching by the thirteenth run the same morning; 2 are new (HR_APP, LF-257). 2 promoted, 1 rejected, 230 left watching.

**What the owner approved:** P1.

- **`p.md`** Step 4 (110 → 110): an API an installed dependency decides is inspected **by signature (overloads, generics, optional parameters), never by name**.
  - Why: LF-257's IL guard banned Mapster's global-config entry points from a reflection pass over member names. That missed `TypeAdapterConfig<S,D>.NewConfig`/`ForType`/`Clear`, method groups, the parameterless `Mapper()`, and `ProjectToType`, whose config parameter is optional and defaults to the global. It also falsely banned overloads that pass a config. Four revisions across /s and /c.
  - F-2026-08-27-103 is the same gap: a regex-generated allowlist missed a target-typed `new(...)`.
  - **Deleted to stay in budget:** the example "a type a major version removed", and "Order the work so it is inspected first" shortened to "Inspect it first".
  - Entries: F-2026-11-12-LF-257-03, F-2026-08-27-103.
- **Rejected:** F-2026-11-12-LF-257-01 (intake counted files mentioning a symbol, not its uses). It is covered by intake Step 5's "at the unit the rule names", which the thirteenth run added the same day.

## 2026-11-12 — thirteenth `/retro` run: layout is measured, and a review covers what came after it

**Counts:** 287 unpromoted entries (2026-08-25 → 2026-11-12): HR_APP 197, ManageTask 30, sa-ban 27, wcl-admin-timeclock 4, 29 without a project. About 232 were left watching at the twelfth run; about 55 are new. 44 promoted, 3 rejected, 231 left watching.

**What the owner approved:** P1–P8, plus the promotions and rejections.

- **`c.md`** (110 → 110):
  - §4: "broken layout" becomes a measured gate. That means no overflow against the emulated 375 px width; one toolbar row shares one top at the widest breakpoint; no value cell clipped in the longest locale; and an error state showing before any input counts as a defect. A defect in /c's own screenshots is fixed at /c, shown red first, and deferring it needs the owner's word. A failure in one locale×width is measured before it is called a flake. The owner had caught these on production-like data more than once.
  - **Deleted to stay in budget:** §7 "Record friction" is now one bullet at the end of §6, and Verdict is renumbered §7.
  - Entries: F-2026-11-06-LF-231-1, F-2026-11-06-LF-231-2, F-2026-11-11-LF-249-9, F-2026-11-11-LF-254-03, F-2026-11-11-LF-253-04, F-2026-11-03-LF-213-5, F-2026-11-11-LF-249-7, F-2026-11-11-LF-254-02, F-2026-09-28-499.
- **`s.md`** (110 → 110): Close out: hunks changed after the `/code-review` (the owner reshaping a screen, or fixes that add branches) are reviewed again. **Compressed:** "Record friction" went from 3 lines to 2. Entries: F-2026-11-09-LF-241-c1, F-2026-11-11-LF-253-05.
- **`intake.md`** (110 → 110):
  - Step 5: a claim, including the agent's own earlier report, is measured against an independent source, never grouped by the field under suspicion. It is measured at the unit the rule names, and on every value shown. Entries: F-2026-11-09-LF-240-02, F-2026-11-09-LF-240-04, F-2026-11-10-LF-244-02, F-2026-10-20-755, F-2026-10-28-02.
  - Step 7: each option names what exists today (grep, never a card title) and shows the requester's own example under it, passing or refused. The follow-ups now include each write route the answer newly opens. Entries: F-2026-11-10-LF-245-01, F-2026-11-05-LF-224-2, F-2026-11-11-LF-256-03.
  - **Compressed:** Step 4 went from 4 lines to 2, and Step 9's friction line from 2 to 1.
- **`p.md`** (110 → 110): Step 1 now greps for the helper **or predicate** siblings use for the same concept. Step 4's importer list includes re-exports. Entries: F-2026-11-09-LF-240-07, F-2026-11-03-LF-213-4, F-2026-11-09-LF-243-02.
- **`CONVENTIONS.md`** §4 (169 → 169): board blocks, release notes and card bodies go through Write/Edit. The byte scan covers C0 **and C1**: the C1 check had missed a U+0082 from a `\2026` in a Python heredoc. This is a rewording of the existing script rule, which existed and was broken twice in one release. Entries: F-2026-11-11-release-2, F-2026-11-12-REL-03-03, F-2026-11-11-LF-253-01 (intake).
- **HR_APP `flow.md`** (project-local, not in this repo):
  - P6: a line at the top of the FE test gate: `/p` writes WCL-HR FE cases as verification steps, never as new vitest cases. Entries: F-2026-11-09-LF-240-06, F-2026-11-11-LF-249-4.
  - P8: facts applied:
    - Fluent Emoji has no country flags (LF-246-01).
    - Probes match dates by an ISO `data-date` (LF-246-03).
    - The onboarding note was stale, corrected against `FirstLoginService.cs:238`: first login enforces Required too, with `enforceVocabularies: false`, and a `select` renders as a dropdown (LF-249-2, LF-249-5).
- **Promoted without a diff:** 13 `missing-fact` entries verified present in HR_APP's flow.md: LF-247-02/03/04, LF-253-02, LF-256-01/02/04, REL-03-02, and five entries without an id (LF-229 ×2, LF-230, LF-238, release 2026-11-05-04).
- **Repaired:** F-2026-11-12-REL-03-03 held raw backslashes and was invalid JSON. Its paths now use forward slashes.
- **Rejected:**
  - The LF-238 staging-unreachable note: a transient environment state.
  - F-2026-11-03-LF-211-1 (title length): covered by intake Step 8, and lf.js refuses before writing.
  - F-2026-11-11-LF-248-01: covered by intake Step 5's remote-branch line.
- **Not a flow change:** the recurring FE full-suite flakes (grant-leave-dialog, payslip-form-page, position-line-drawer, lookup-combobox) and the BE Mapster `SettingStore` race go to an HR_APP card. They stay watching until it lands.
- **Watching:**
  - F-2026-11-12-REL-03-01: a dropped card still rides along in a whole-tree project.
  - F-2026-11-11-LF-253-03: the column list for a cloned row.
  - The lf.js asks (`priority`, `unlabel`).
  - The sa-ban `missing-fact` entries: sa-ban's flow.md is still not found.
  - About 220 single entries.

## 2026-11-05 — twelfth `/retro` run: a verification step names where its state comes from

**Counts:** 242 unpromoted entries (2026-08-25 → 2026-11-05): HR_APP 155, ManageTask 30, sa-ban 27, wcl-admin-timeclock 4, 26 without a project. About 225 were already judged at the eleventh run; 15 arrived on 2026-11-05. 8 promoted, 2 rejected, 232 left watching.

**What the owner approved:** P1, plus the promotions and rejections.

- **`p.md`** (110 → 110):
  - Step 6: each verification step names its method, its seeded record and **the mock path that produces the state**. The path is opened, or the flow is driven once; a capture or guide card is always driven first. `/p` had named verification surfaces the mock never reaches: the HR Timesheets queue reads the legacy seed and never emits warnings; a guide's persona, celebration source and shot count were all wrong until `/s` drove the flow.
  - **Compressed to stay in budget:** Step 8's friction line and the "put the spec on the card" paragraph are now one paragraph. No meaning removed.
  - Entries: F-2026-09-25-413, F-2026-11-05-LF-224-5, and two un-id'd HR_APP entries from 2026-11-05 (LF-222 `/s` and `/c`).
- **Promoted without a diff:** four `missing-fact` entries verified present in HR_APP's flow.md: dev-DB counting through the API, mock shift spans, timesheet probes on PT and today-only, and superseding artifacts carrying `notes-<release>.md`.
- **Repaired:** the LF-225 entry (a peer's) held raw backslashes and was invalid JSON; its paths now use forward slashes, per §9.
- **Rejected:**
  - F-2026-11-05-LF-224-6: covered by CONVENTIONS §4 (falsify every check); the entry says so itself.
  - The 2026-11-05 `/ship` record-card entry: covered by CONVENTIONS §2 (owner work outside a card gets a card before the first edit).
- **Watching:**
  - F-2026-11-05-LF-224-7: an annotation hit the wrong box. s.md's "a probe counts once shown red" rule landed 2026-11-04 and was applied to missing targets, not wrong ones. Reword it if this recurs.
  - F-2026-11-05-LF-224-8: a guide card missed an action between its endpoints.
  - F-2026-11-05-LF-224-2: intake offered options from card history, not the current UI.
  - Simplify's altitude pass correcting `/p` designs: two entries with different causes.
  - The rest, as at the eleventh run.

## 2026-11-04 — eleventh `/retro` run: the rule existed, the reader it named did not

**Counts:** 307 unpromoted entries (2026-08-25 → 2026-11-04): HR_APP 214, sa-ban 37, ManageTask 31, wcl-admin-timeclock 4, 21 without a project. 70 promoted, 6 rejected, 230 left watching.

**What the owner approved:** P1–P8, plus the promotions and rejections.

**The pattern:** about 60% of the entries are one gap. `/p` missed a reader, writer or consumer of what it changed. p.md Step 4 already demands "every reader and writer", but the misses were always the same concrete kinds: another importer of a component, a caller that builds the input, a string stating the same rule, the FE test tree. The fix names them instead of adding a rule. Every file stays at budget.

- **`p.md`** (110 → 110):
  - Step 2: a column, chip or header item added to an existing table or shell states its measured slack at 375 px and at the widest breakpoint.
  - Step 4: the reader list now names every other importer of a changed component, every caller that builds its input, and every string stating the same rule.
  - Step 6: read the repo's CLAUDE.md and flow.md test rules before listing a case. Grep EVERY test tree (BE, FE, mock tests). Each case names its fixture, seeded record and signed-in identity, cited file:line.
  - **Deleted to stay in budget:** Step 8's friction paragraph is now one line, and the "cross-project `[ASSUMPTION]` → `missing-rule`" hint is gone (CONVENTIONS §9 keeps the kind list). Step 7's last bullet is merged into the one before it.
  - Entries: F-2026-11-04-LF-216-3, F-2026-11-03-LF-211-6, F-2026-11-02-LF-206-2, F-2026-10-08-x0972, F-2026-10-13-x0988, F-2026-10-20-734, F-2026-11-04-LF-218-3, F-2026-11-02-LF208-s-3, F-2026-11-03-LF208-c-2, F-2026-10-20-748, F-2026-10-15-675, F-2026-09-25-444, F-2026-11-04-LF-216-5, F-2026-10-28-08, F-2026-10-13-x0986, F-2026-10-21-725, F-2026-10-20-759, F-2026-10-07-x0913, F-2026-10-15-702, F-2026-09-28-x0688, F-2026-09-25-470, F-2026-10-19-716, F-2026-09-24-331, F-2026-09-25-416, F-2026-09-29-190000-HR_APP, F-2026-10-15-708, F-2026-09-25-395, and three ts-keyed HR_APP entries from 2026-11-04.
- **`s.md`** (110 → 110):
  - Step 0: use ListAgents if it is offered, otherwise mtimes, and say which. Announce a full build or suite and wait for the previous holder's "done".
  - Tests alongside the code: the specimen rule now covers screens too, at their extremes (narrowest width, longest locale). A probe check counts only once it has been shown red.
  - Close out: run `/code-review` after `simplify` when the card adds a write path. The formatter check over the card's files joins the gates.
  - **Deleted to stay in budget:** "Record friction" went from 9 lines to 3 (it repeated CONVENTIONS §9).
  - Entries: F-2026-11-04-LF-218-6, F-2026-10-20-737, F-2026-11-03-LF212-s-4, F-2026-10-19-717, F-2026-11-03-LF212-s-1, F-2026-10-16-704, F-2026-10-27-18, F-2026-09-25-434, F-2026-11-03-LF212-s-2, F-2026-11-02-LF205-c-2, F-2026-10-20-719, F-2026-10-20-750, F-2026-10-20-753, F-2026-11-02-05, F-2026-09-03-185, F-2026-11-02-LF200-c1.
- **`intake.md`** (110 → 110):
  - Step 7: a question carries the follow-ups its answer opens (who is told, where it lives, one record or many, its siblings in the same family), each with a proposed default.
  - Step 8: independent parts touching disjoint files become one card each. Each card quotes the full verbatim request, and the cards are cross-linked.
  - **Deleted to stay in budget:** the greenfield floor and the draft-message paragraph are compressed. Step 9 drops "a section empty two cards running → `noise`".
  - Entries: F-2026-10-20-732, F-2026-10-20-756, F-2026-10-06-625, F-2026-10-06-622, F-2026-10-15-698, F-2026-11-03-LF-211-2, F-2026-10-06-615, F-2026-11-03-LF212-p-2, F-2026-09-22-287, F-2026-09-23-320, F-2026-11-02-LF207-intake-1.
- **`ship.md`** (109 → 110): §1 changelog: each card's line comes from its spec's main change, and every label is quoted from the locale files, never from a card title. Entries: F-2026-10-08-x0962, F-2026-11-04-REL1104-1.
- **Promoted without a diff:** 11 HR_APP `missing-fact` entries, each verified present in HR_APP's flow.md.
- **Rejected:**
  - F-2026-11-04-LF-217-1: not true.
  - F-2026-10-07-x0919: covered by the flow.md Deploy trap.
  - F-2026-11-02-LF-206-1 and F-2026-11-03-REL-1: covered by CONVENTIONS §4.
  - F-2026-10-21-762: covered by the ship.md §0 claim.
  - F-2026-10-06-641: covered by c.md §6.
- **Watching:**
  - 10 sa-ban `missing-fact` entries: sa-ban's flow.md was not found on this machine.
  - The vitest/e2e flake `noise` entries: the fix belongs in test code (needs an owner card).
  - The lf.js asks (`priority`, `unlabel`, title count): these are tool changes.
  - About 210 single entries.

## 2026-11-02 — direct decision: `/s` uses the installed skills by kind of work

**The owner's words:** *"command s tôi chưa thấy dùng skill có sẵn đã cài đặt."* The owner then chose "Theo loại việc" and "Có, chạy simplify".

**Why /s never reached a skill:** §6 scoped skills to design work only, a `/p` invocation suppressed any at `/s`, and the build log never said what was considered. A backend card (LF-197, an Excel deliverable) therefore never looked at `xlsx`, and no card ever looked at `simplify`, `gsap`/`motion`, `threejs`, `claude-api` or the test-strategy skills.

- **`CONVENTIONS.md` §6** (170 → 169): match **each kind of work** to the session's skill list, not only design: a screen, an Excel/PDF/Word/slide deliverable, animation, 3D, an LLM call, a test strategy, a cleanup. The scaling rule now names *design* skills. The `~/.claude/skills` directory listing is dropped, because the session's list is the authority.
- **`s.md`** (110 → 110):
  - Rule 2: look up skills per level-1 item by kind of work, and log every skill considered (used, or why not).
  - Close-out: run `simplify` on the card's files only (never the tree's diff) before the gates; behaviour changes are reverted.
  - Print: the summary now names the skills used.
  - The card-resolution, outside-scope and print paragraphs are compressed to stay in budget.

## 2026-11-02 — tenth `/retro` run: work that lives outside the card

**Counts:** 342 unpromoted entries (2026-08-25 → 2026-11-02), 264 of them from HR_APP. 89 were promoted, 28 rejected, and 228 left watching.

**What the owner approved:** D1, D2, D4 and D5 first, then D3, D6 and D7 in a second answer.

**The pattern:** misses came from what sits outside the card. A remote branch or `origin/main`, a requester who was sitting right there, a writer of the value the spec changed, a test found by name instead of by the literal it pins, and a script whose id or bytes collided with another session's. Every file stays at budget.

- **`intake.md`** (108 → 110):
  - Step 5: after naming the cards on the same files, `git fetch` and name the remote branches and `origin/main` commits since your base that touch them.
  - Step 7: when the requester, or a scope owner, is at the keyboard, ask the hard questions now with AskUserQuestion and keep the draft only for what is left.
  - Step 9 is shortened to one line to stay in budget.

  *(asked-not-drafted ×6, 3 projects: F-2026-09-24-371-b, F-2026-10-02-561, F-2026-10-08-x0931, F-2026-11-02-02, -09, -11. Git outside the board ×5: F-2026-10-29-01, -04, F-2026-10-30-03, F-2026-10-20-743 and LF-198's id-less entry. Tin's feature on origin/main made LF-193 v1's design obsolete.)*
- **`CONVENTIONS.md`** (170 → 170):
  - §9: a friction `id` is `F-<date>-<LF-n or project>-<n>`, uses exactly the schema keys, is appended (never rewritten) and parsed back. This replaces "highest + 1, read at write time", which collides under concurrent sessions.
  - §4: the script-runs-from-a-file rule moves up from §9, where it read as friction-only, and widens to board blocks plus a control-byte scan.
  - §8: a missing flow.md is offered seeded from the repo's CLAUDE.md.
  - §1 and §6 are each shortened by one line to stay in budget.

  *(id collisions: F-2026-10-20-740, F-2026-11-02-15, F-2026-09-22-294. Heredoc and `-c` corruption: F-2026-10-21-731, F-2026-10-27-04, F-2026-10-28-06 (ship), F-2026-11-02-06, F-2026-09-28-x0669. No flow.md: F-2026-11-02-01, -04, -08.)*
- **`c.md`** (110 → 110): the wide tier runs the full declared set **one suite at a time**, as ship.md already says. *(F-2026-10-07-x0920, F-2026-10-08-x0932, F-2026-10-21-763, F-2026-10-30-02)*
- **`p.md`** (110 → 110):
  - Step 4 lists every reader **and writer** of what changes: a form posting the value back, a job or path setting it.
  - Step 6 finds tests pinning the old behaviour by grepping the old literal, the route string and the method, never by test name.
  - Step 3 (Diagram), which no entry has ever cited, collapses to its heading.

  *(writers missed ×11: e.g. F-2026-10-12-x0984, F-2026-10-20-761, F-2026-10-29-03, F-2026-10-30-01, F-2026-09-28-501. Pinned tests found by name ×7: F-2026-10-07-x0907, F-2026-10-21-723, F-2026-10-26-766, -769, F-2026-10-28-07, F-2026-10-29-06, F-2026-10-30-05.)*
- **Promoted with no text change:** 20 HR_APP `missing-fact` entries were verified present and findable in that project's flow.md.
- **Rejected:**
  - 5 entries fixed on 10-16 (claim the batch; peer message is an attempt).
  - 5 entries already covered by p.md's work-tree order rule.
  - 26 business-rule `[ASSUMPTION]`s, which are owner questions rather than flow gaps.
  - 1 stale fact (the kiosk is now translated).
- **D3, D6, D7: approved the same day in a second answer.**
  - **D3, `lf.js`:**
    - `tick` refuses a gate whose block (Spec→spec, Build→build, Verify→verify, Ship→release) is missing or empty, unless `--force` is given.
    - `section` refuses a body carrying C0 control bytes (other than TAB, LF and CR) or C1 bytes (U+0080–U+009F), and names the offset.
    - New pure helpers `badByteAt`, `hasBlock` and `GATE_BLOCK`, with tests in `lf.test.mjs` (91 pass).
    - *(F-2026-10-26-775, F-2026-09-24-376)*
  - **D6, HR_APP `flow.md`:**
    - Adds a `gen-error-codes.py --check` line to the FE wide tier. At the time of writing it already exits 1 on the tree.
    - Adds three traps: the Policy VN guard has no default arm; a peer branch can migrate the shared DB; the BE suite outruns the 600 s tool cap.
    - Deletes the FE failure baselines resolved since 10-06, the superseded evaluator-email lines, and LF-193 v1's withdrawn batch design.
    - *(F-2026-09-22-312, F-2026-10-07-652, F-2026-10-21-728, F-2026-10-28-06 (p), LF-198's suite-cap entry)*
  - **D7, outside the flow:**
    - A user-memory note: an owner's quick ask gets a one-line card and a locked-rules grep before the first edit. *(F-2026-10-15-679, F-2026-10-27-11, -12, -23, F-2026-10-30-779, F-2026-10-02-613)*
    - sa-ban gets a `.claude/flow.md` seeded from its CLAUDE.md, carrying its five card-found facts. *(F-2026-11-02-03, -10, -13, -14)*
- **Left watching, not dropped:**
  - The lf.js `label --remove` request, raised twice since the owner declined it on 10-08.
  - The `missing-skill` entry F-2026-09-30-566 is a `/sk` job.

## 2026-10-16 — ninth `/retro` run: what a change reaches, and what a release can undo

518 unpromoted entries (2026-08-25 → 2026-10-16), 384 from HR_APP. Each slice was clustered by stage, and the owner approved every proposal: 258 entries promoted, 28 rejected, 232 left watching. They are mostly singletons, plus the business-rule `[ASSUMPTION]`s, which are owner questions rather than flow gaps. The pattern this time: the stages verified **what the spec named**, not **what the change reaches**. That meant callers, readers, tests pinning the old behaviour, other screens rendering the same data, and the release that would have to undo it. Every file stays at or under budget.

- **`intake.md`** (110 → 108):
  - A claim in the request is a hypothesis to reproduce or measure, and the survey reads the data, not only the code.
  - A source that refused you is re-asked before sizing.
  - A link to an existing card is enriched, not re-opened.
  - An open question says the scope each answer buys.
  - The work-tree card number is read from `LF new`'s output, never guessed. A guessed number replaced another session's Done card's tree.
  
  *(claim-as-finding, 9 entries over three runs: F-2026-09-18-240, F-2026-09-22-299, -322, F-2026-09-24-351, -374, F-2026-09-28-478, F-2026-09-29-527, F-2026-10-15-674, F-2026-09-03-163; F-2026-10-07-655; F-2026-09-25-410, F-2026-10-09-01; F-2026-09-24-341, -375; F-2026-09-24-322, -324)*
- **`p.md`** (110 → 110):
  - Step 0: more than four hard questions means more rounds, never a downgrade. Survey each option before offering it, then re-read the answers against each other.
  - Step 1: find by grep, not by browsing.
  - Step 4: every reader of what changes is listed, with the property its use relies on. A stored pointer or rule lists the events that invalidate it. A URL or filter value states its valid set.
  - Step 5: i18n covers every state and message, reusing existing terms.
  - Step 6: cases cover what the feature promises, and existing tests, seeds and consumers pinning the old behaviour are listed.
  - Step 7: compile order, and removals go last.
  - Cut: the HR-only DTO rule (it lives in that project's flow.md) and the Step 8 noise bullet.
  
  *(property-not-stated ×17, callers left out ×13, function-not-promise cases ×13, pinning tests ×9, i18n ×6, stored pointer ×5, work order ×3: e.g. F-2026-10-02-603, F-2026-09-25-430, F-2026-09-23-309, F-2026-09-24-343, F-2026-10-13-670, F-2026-09-25-445, F-2026-09-30-564)*
- **`s.md`** (108 → 110):
  - No deploy and no live-data write at `/s`.
  - A rendered specimen is read before the gates.
  - A mock is a second implementation of the server.
  - A red file in the full suite is another card's only with proof.
  - Cut: two anecdotes and the missing-skill bullet.
  
  *(F-2026-09-24-335, F-2026-09-29-528; F-2026-09-23-318, F-2026-10-15-697; F-2026-08-27-102, F-2026-09-16-229, F-2026-09-24-334, F-2026-09-28-504; F-2026-09-25-453, F-2026-10-06-637, F-2026-09-22-302)*
- **`c.md`** (110 → 110):
  - "No test files found" is not a pass.
  - Peer mtimes are checked around the gates.
  - Drive every screen that renders what changed.
  - Measure the cause before offering options.
  - A fix at `/c` greps its siblings.
  - A red test is a claim about the product.
  - Cut: rationale and dated anecdotes.
  
  *(F-2026-09-22-303; F-2026-09-21-273, F-2026-10-15-692; F-2026-09-21-269, -275, F-2026-09-24-361; F-2026-09-23-306, -307; F-2026-09-25-401, -441, F-2026-10-15-707; F-2026-09-21-278, F-2026-09-25-455)*
- **`ship.md`** (105 → 109):
  - Claim the batch first; two sessions shipped one batch.
  - The tree can be behind production.
  - Suites run one at a time.
  - Keep the files being replaced.
  - Rollback is split into code and data, per deploy path.
  - Re-read every release block for a leftover "not yet".
  - The IIS 500.31 bullet moves out; it is a project fact.
  
  *(F-2026-09-25-462, -463, F-2026-10-15-678, F-2026-09-25-425, F-2026-09-28-488; F-2026-09-24-390, F-2026-09-25-403, F-2026-10-02-600; F-2026-08-28-153, F-2026-09-21-284; F-2026-09-24-341, F-2026-10-13-672, F-2026-09-23-317, F-2026-09-24-340, F-2026-09-29-532; F-2026-09-24-392; F-2026-09-22-296)*
- **`CONVENTIONS.md`** (170 → 170):
  - §4: the hard stop covers "is the write audited, which row".
  - §4: mapping the access path includes FE gates and the actions a newly admitted actor is offered.
  - §7: the owner rejected an "AI-looking" redesign on 2026-10-16, so an icon in a tinted tile on every card and decorative dot steppers are added to the tells, with a density test (an admin list item under ~80 px).
  - §8: a worktree has no flow.md; read it by outline.
  - Cut: three anecdotes and one §6 sentence.
  
  *(F-2026-08-28-138, F-2026-09-28-484…486, F-2026-09-29-542, -543, F-2026-10-15-690, F-2026-10-01-597; F-2026-10-08-661; F-2026-10-16-705; F-2026-09-16-216, F-2026-09-21-266, F-2026-09-24-367, -373)*
- **`lf.js`**:
  - Retry once on a 401 before dying, naming where the key lives.
  - `work --file` refuses a card in Done without `--force`.
  
  *(F-2026-10-02-557, F-2026-10-09-02, F-2026-10-16-694; F-2026-10-07-655)*
- **Outside the repo:**
  - HR_APP `flow.md` gained the missing-fact entries that were logged as applied but never written.
  - A mail-recipients rule was added.
  - The "last confirmed install" line now has an update rule.
- **Log hygiene:**
  - 193 entries had their text under `note`/`text`; it is now copied into `what`.
  - 116 entries without an id got one (`F-<date>-xNNNN`).
  - 73 duplicate ids among open entries got a letter suffix.
  - The stages had drifted from the §9 schema, and earlier `/retro` runs read those entries as blank.

## 2026-10-08 — eighth `/retro` run: rules nobody could find

508 unpromoted entries over two weeks (2026-09-24 → 2026-10-08), 382 from HR_APP. Eleven clusters
earned a change; the owner approved seven and declined one. 440 entries stay watching, most of
them one-off survey misses ("the spec missed a call site") that the grep-verify and map-the-path
rules already cover. The pattern this time: several gaps were **already written down somewhere**
— in a project's flow.md, in a repo CLAUDE.md, in a memory file — and recurred anyway, because the
stage that needed the rule never read the place it lived.

- **`intake.md` Step 8 says `--priority LOW|MEDIUM|HIGH`.** The template advertised `H|M|L`,
  which the board API has refused with a 400 since September; twelve entries across two projects
  logged the same failed first call. *(F-2026-09-24-338, -348, -368, F-2026-09-25-464,
  F-2026-09-28-477, -508, F-2026-09-30-556, F-2026-10-02-556, F-2026-10-06-631 + three without id)*
- **`/p` and `/s` with no card take this session's card first**, then the oldest in the column.
  Three times the oldest card belonged to another session. *(F-2026-09-24-341, F-2026-09-25-423, -431)*
- **`/p` Step 6 reads the project's test policy before writing cases**, and a verification step
  names the seeded record that produces its state. HR_APP forbids new FE tests (repo CLAUDE.md,
  owner 2026-09-10) and flow.md said so; `/p` still wrote FE test files ten times, and five browser
  cases had no seed that could reach them. Relocated into the step that writes the cases.
  *(F-2026-09-18-244, F-2026-09-21-271, F-2026-09-22-301, -311, F-2026-09-24-342, F-2026-10-06-621,
  F-2026-09-25-418, F-2026-09-28-498, -505, F-2026-09-30-574 + five without id)*
- **`/p` Step 4: a new value in a shared vocabulary lists every reader and writer.** An enum member
  defaulting to 'unpaid', a status word with no slot in a DTO, a form field reaching two create
  paths the spec never named. *(F-2026-08-27-107, F-2026-09-24-328, F-2026-10-02-606, F-2026-10-06-649 + two)*
- **`/p` Step 0: hard-stop questions carry a worked example per option.** The owner could not
  answer bare option labels until they were re-asked with named people and dates. *(F-2026-09-29-519,
  F-2026-09-29-111500, F-2026-10-06-626, F-2026-09-25-438 + one)*
- **`/s` re-checks peers before every full build and at close-out**, and **rule 2 follows CONVENTIONS
  §6** instead of contradicting it ("not optional for a small change" vs "scale it"). Peer half-edits
  broke whole-solution builds eight times; the absolute skill rule loaded a skill for one text field.
  *(F-2026-09-08-211, F-2026-09-18-245, F-2026-09-29-133000, F-2026-10-06-638, F-2026-10-06-623 + three)*
- **CONVENTIONS: owner work outside a card gets a card before the first edit** (§2); **questions to
  a Vietnamese-speaking person are in Vietnamese** (§3, the owner's correction); **file-editing
  scripts run from a file and read/write bytes** (§9) — heredoc and `-c` backslash escapes and
  CRLF flips hit two projects nine times, the last one during this run's own apply. Paid for by
  deleting §1's lf.js paragraph, which every command already repeats. *(F-2026-09-29-554,
  F-2026-09-30-580, F-2026-10-01-582, F-2026-09-25-433, F-2026-09-29-537, -550, F-2026-10-06-642,
  F-2026-10-06-645 + seven without id)*
- **Declined by the owner:** `lf.js label --remove` and `ls` refusing to create a board. Entries
  marked rejected. *(F-2026-09-25-466, F-2026-09-28-496, F-2026-09-29-520, F-2026-10-02-599 + one)*
- One unparseable log line (a raw `\a`) was repaired so the log round-trips again.

Watching, and pointed elsewhere: two test-harness flakes (Mapster global-config race,
`grant-leave-dialog` timeouts) recur on every HR_APP full run; they need a card, not a rule.

## 2026-09-24 — seventh `/retro` run: proving the negative

169 unpromoted entries, and **21 of them arrived in the five hours since the sixth run** — two
cards produced fourteen. That density is the finding: the log is now recording a stage mid-flight
rather than a month in arrears. Four clusters earned a change; 160 stay watching.

- **A result you have not tried to falsify is not a result — lifted from `/s` into the spine.**
  The check that mattered here was the *second* one in FRICTION.md: `s.md` already said "a test
  that cannot fail is not a test", so the right move was to generalise it, not to write a second
  rule. Two places it did not reach. First, a **measurement used to read a result**: an empty
  selector reported five FAILs against a page rendering correctly, a `sed` that matched nothing
  produced a control file identical to the original so the "must go red" run came back green, and
  a colour read mid-transition made two themes look identical. Second, a **claim written into a
  document**: twice a guarantee — a cascade that could not touch user rows, a `status` that always
  wins — was written into a migration comment, a `flow.md` and a commit message *in the same
  build*, and was false both times. Four minutes of trying to break it would have caught either.
  *(F-2026-09-24-355, -356, and F-2026-09-21-279, -285, F-2026-09-23-304 which set the
  second-project threshold from HR_APP.)*
- **Design for the second one.** `note = 'auto'` was a reasonable marker for one marker; it did
  not survive the second, and `note === "auto"` became a silent false. A duplicate-guard keyed on
  action type was reasonable for one rule per type; it did not survive the second, and would have
  silently refused to seed the rule the next card existed to add. Both decisions passed review,
  tests and a real drive on the card that made them. **The cost of a shape lands on the next card,
  and no estimate sees it.** *(F-2026-09-24-365, -366, -371 — one project, one card's post-mortem,
  which is weaker evidence than three independent failures; adopted anyway because the two broken
  decisions were distinct, and because the same project's `kind` column, designed as a set from
  the start, survived exactly this pressure.)*
- **Gates are the last thing you do.** `/s` ran the full set, then added one test case, then ticked
  and wrote "green" into the build log. `/c` re-ran it and typecheck was red. Nothing in `s.md`
  stopped the sequence run-gates → edit → close. One occurrence, adopted because what breaks is
  the honesty of the record. *(F-2026-09-24-369)*
- **`/retro` now syncs the vendored copies it leaves behind.** This run's predecessor edited `c.md`
  and `p.md`, synced them to this repo, committed here, and left ManageTask's own `flow/` folder
  stale. They sat wrong for an hour until an unrelated card's `/s` happened to diff them — and
  then entered git under *that card's* name. `sync.ps1` does not know those copies exist.
  *(F-2026-09-24-353, -363)*

`§4` is renamed **"Gates, and what counts as evidence"**. It has held non-gate rules since August
and `F-2026-08-24-35` said so; adding two more without renaming would have made it worse. That
entry is now closed by the rename.

Deletions that funded the above: `§2`'s five-row state table, whose "Reached by" column is `§5`
restated and whose rows every command file already declares in its own first line; and the general
half of `/s`'s positive-control paragraph, now that the spine carries it — `/s` keeps only what is
specific to tests.

`CONVENTIONS.md` 170 → 170/170 · `s.md` 106 → 106/110 · `retro.md` 80 → 84/110.

Left watching, and worth naming because each will qualify on one repeat: adding a value to an
existing set requires driving **every** screen that reads the set, not just the card's own (a
board-settings screen rendered `auto.actionSTART_TIMER` raw); `/ship` now *writes data outside the
card*, because moving to Done fires an automation rule, and no step checks what it wrote; and
calling something a **regression** requires naming the path that produces it — one such claim
reached a commit message and turned out to be unreachable.

Still unfixed, third run in a row: two entries in this log share the id `F-2026-09-24-370`, and two
more share `-371`. `§9`'s "allocate `id` as highest + 1, read at write time" exists for this and
concurrent sessions keep losing the race. Promotion had to match on id **plus project plus a
substring of the text** to stay correct.

## 2026-09-24 — sixth `/retro` run: the order of the checks

179 unpromoted entries, 2026-08-24 → 2026-09-24, four projects. **19 were rejected outright**: the
flow was rewritten to board-first mid-log, so every entry aimed at `00-request`, frontmatter,
`status:` or a release name now targets a system `CONVENTIONS.md` no longer contains. Four clusters
of the surviving 160 earned a change; 146 stay watching.

- **`/code-review` now runs BEFORE the app is driven.** Three cards running, the worst defect of
  the card came out of the review — and it came out *after* `/c` had already driven the screen and
  written the numbers down as correct. On LF-99 six of seven defects were review findings, one of
  them a cascade delete that destroyed a user's own checklist rows; on LF-85 the review found a
  period comparison that reported a team at steady pace as down 26%. Driving a screen you have not
  reviewed means reading numbers with nothing to be suspicious of. The reason lives in the heading
  so it costs no line. *(F-2026-09-23-315, F-2026-09-24-331)*
- **`/c` drives every locale, and screenshots the longest one.** An English pass was clean and
  would have been the whole of step 3; the same screen in Vietnamese immediately showed a
  hard-coded English label that two earlier cards had walked past. Separately a pay-type label
  20 characters long in English is 40 in Vietnamese and overflowed the column it was sized for —
  shipped, and found by the owner rather than by a gate. The language toggle was being treated as
  a translation concern; it is a layout input. *(F-2026-09-21-267, -274, F-2026-09-23-310)*
- **`/p` Step 2 stops contradicting the spine.** The fifth run gave CONVENTIONS §6 a scale clause
  and a once-per-session clause, and left `/p` Step 2 opening with a flat *"A skill must be
  invoked before writing this section"* whose only escape was "BE-only". Four entries since then,
  all recording the same collision — the mandate firing on a control dropped into an existing slot
  and on a surface copying a sibling panel. Step 2 now defers to §6 instead of restating it.
  *(F-2026-09-18-242, F-2026-09-22-308, -321, F-2026-09-23-321)*
- **A browser measurement must prove its own subject first — into `HR_APP/.claude/flow.md`, not
  the spine.** Three entries, one project, so it lands project-local next to the driver it is
  about. `all(...)` over a collection that came back empty passed all three of its assertions
  against a toolbar that had not painted; twice more the same day an empty collection reported a
  correctly rendering page as five FAILs; and three runs in a row reported the measurement as the
  product — an echo regex matching the hint line, a click landing on the header toggle because the
  page has two `role=group` toggles, an index of `[3]` against a DOM ordered start, end,
  breakStart, breakEnd. `s.md` already carries this rule for absent assertions; measurements are
  where it is easier to miss, because a measurement looks like data.
  *(F-2026-09-21-279, -285, F-2026-09-23-304)*

Rejected as already covered: what to do when no design skill fits (§6 says to say so plainly
rather than invent a name), and a skill recommending Phosphor against a `flow.md` that locks
lucide (§7's precedence clause already decides it, and `/c` applied it).

Deletions that funded the above: `/c` §4's hunt for an installed skill shipping a `slop-test.md`
or `anti-patterns.md` checker — **not once cited in 496 entries**, and the fifth run deleted the
same pointer from §7 for the same reason while missing this copy; and the second example in `/c`'s
"verify the outcome" anecdote, which the rule no longer needs.

`c.md` 110 → 110/110 · `p.md` 110 → 110/110 · `CONVENTIONS.md` untouched at 170/170.

Left watching, and worth naming: **`/intake` treats a diagnosis inside the request as a finding** —
six entries across two projects, where mail headers said staging had diverged, a doc comment put a
helper out of scope, and two timing numbers named the wrong latency mechanism, one of them written
into `flow.md` as a project fact. It earned a change and did not get one: `intake.md` is at
110/110 and this run found no three lines in it dead enough to cut. That is F-2026-09-24-328's
warning working as intended — cutting to fit the budget risks cutting meaning — but it means the
budget is now blocking a qualified change, which is the next thing to decide.

Also logged and not acted on: two entries in this same log share the id `F-2026-09-24-341`. §9's
"allocate `id` as highest + 1, read at write time" exists because of exactly this, and two
concurrent sessions still lost the read-then-write race.

## 2026-09-23 — the board becomes the ticket (direct decision)

Recorded after the fact: this was in force in `~/.claude` before the sixth `/retro` run and reached
git only with it.

Tickets lived as markdown under `D:\Agent-Projects\`, with `status` in YAML frontmatter and a
board that knew nothing about them — one person, on one machine, could see where the work was. The
axis is now inverted. **A card on a LynkFlow board is the ticket**, its column is its status, and
the drive keeps only what will not fit in a description: screenshots and gate logs.

- One command, one column: `/intake` Backlog → `/p` Todo → `/s` In progress → `/c` Review →
  `/ship` Done. A card made by hand in Todo and a card `/intake` opened in Backlog travel the same
  road from `/p` onwards.
- `flow/lf.js` holds the whole protocol — link parsing, `ensureBoard`, and `putSection`, which
  replaces only the block between its own markers so no command can overwrite what a person wrote.
  Labels merge rather than replace, because a board has other people on it.
- `/ship` stopped being the deploy command and became the **close** command: it writes the release
  block, moves the card to Done, and then asks whether to deploy. **Done now means finished and
  verified, not live** — the release block has to say which. No safety step was dropped; backup,
  migration confirmation, smoke test and rollback notes all still run, now conditionally.
- `/c` failing pushes the card back to In progress with a comment, so the board says out loud that
  the work is stuck. That visibility is the main thing the move was for.
- `REQ-…` ids are gone; a card number is already unique. Two tickets had been sharing
  `REQ-2026-08-27-01`, and `CONVENTIONS` §1 no longer spends six lines preventing that.

`lf.js`, `board.json` and `.env` stay untracked — `sync.ps1` carries only `*.md`, and the API key
must not reach git. The protocol the whole chain now depends on therefore has no history here.

## 2026-09-17 — fifth `/retro` run: what a gate is for

97 unpromoted entries, 2026-08-24 → 2026-09-17, two real projects. Six clusters earned a change;
53 stay watching. Every file was at its line cap, so each addition below is funded by a deletion
in the same file — the budget did the editing it was written to do.

- **`/p` Step 0 now implements the hard gate instead of contradicting it.** The spine said a
  question deciding a permission, a route or a stored value is a HARD stop; `/p`'s own step was
  titled "Soft gate" and said *continue anyway*. Twice the contradiction was resolved in favour of
  continuing, and the whole chain ran on a guess — once producing a month picker that was built,
  verified and screenshotted against an unanswered "month or date range". The step now states the
  stop, names the tier below it, and keeps `[ASSUMPTION]` for that tier only.
  *(F-2026-09-03-171, -196, -160, F-2026-09-16-220)*
- **A test case now has to be able to exist, and to fail.** Ten recorded cases could not do one or
  the other: a case written against a service with no harness, an `internal` class with no
  `InternalsVisibleTo`, a state no user path reaches, a negative assertion with no positive
  control, two ids that are both `1` in a fresh database, and three green tests over a payslip
  freeze that was broken in the shipped build. Split by stage — `/p` Step 6 names the fixture that
  expresses each case, `/s` owns whether it can fail, next to the absent-assertion rule it extends.
  *(F-2026-08-27-08, -85, -88, -119, -130, F-2026-09-03-165, -178, -186, -191, -193)*
- **`/intake` Step 1 stops enumerating sources.** Seven requests arrived in a form the list did not
  name — a SharePoint link, a returned form, a design mockup, a screenshot a tool hands back only
  as base64, a description written *for* the requester, mail whose `hasAttachments` lied — and each
  carried the fact that sized the ticket. The four cases are now two sentences and a principle:
  open whatever came, say so when you cannot, and resolve the project from the request, not the cwd.
  *(F-2026-08-24-25, F-2026-08-26-03, F-2026-08-27-02, F-2026-08-28-128, F-2026-09-03-170, -173,
  F-2026-09-08-200, -201)*
- **The design-skill mandate gets a scale clause and a once-per-session clause.** It was firing on
  one shadcn `Select` dropped into an existing actions slot, and on one label string copied from a
  sibling tab. A skill is for work carrying design decisions; an invocation in `/p` now carries
  through `/s` in the same session. *(F-2026-08-25-39, F-2026-08-27-05, F-2026-09-03-161, -162, -183)*
- **`/c` verifies the outcome, not the mechanism that should produce it.** A 302 with the right
  `Location` whose target bounced back; a page-load screenshot with no English on it while every
  sheet, toast and Zod message behind a click was still English; two timeout increases shipped
  against what turned out to be a refusal, not a timeout. `/c` §3 gains the rule, §6 gains
  "reproduce the failing external call standalone before changing any code".
  *(F-2026-08-27-42, -122, F-2026-08-28-136, -143, -149, -151, F-2026-09-16-232)*
- **`/ship`'s gate answers to the artefact, not only to the tickets.** Its effective-state check
  reads `02-build-log.md`, so work built from a brief with no ticket folder is invisible to it —
  two features reached a production artefact that way. And the base config an artefact carries is
  now read block by block: one shipped with a punch mirror pointing at a host on a developer's
  laptop. *(F-2026-09-17-234, -236)*

Rejected as already covered, so they stop resurfacing: the `friction.jsonl` concurrency and
backslash entries (§9 carries both rules, added in response to them), the stale-date-in-a-long-
session entry (§1), the un-renderable banner (`/c` §3 cites that incident by name), and pending
migrations at `/ship` (§0 already runs the migrations-list check).

Deletions that funded the above: `§7`'s tells list compressed to four lines — in 289 entries not
one has ever cited a tell, while the two that cite `§7` cite its precedence clause; `/c` §4's
slop-test split, which restated `§7` in full; `/ship` §5 and §6's IIS restatements; and four
anecdotes in `/p` and `/intake` that had earned their place and have now been absorbed into the
rules they justified.

## 2026-08-28 — the bible model, then the fourth `/retro` run

Two changes in one day, kept apart because they came from opposite directions.

**First, a model taken from `aiursoftware/bible`'s `/pm /p /s /pp`** (direct decision, not from the
log). That chain keeps durable state in Plane and Outline and treats plan files as ephemeral; ours
is filesystem-only and stays that way. What was worth taking was the shape, not the infrastructure:

- **A release is a group somebody chose.** `release` is now assigned at `/intake` as a batch name
  and replaced by the dated id at `/ship`; a shipped release is **sealed**. Before this, a batch was
  whatever happened to sit at `verify` on the day — nine unrelated tickets shipped together because
  they shared a working tree.
- **Effective state.** `status` is what a ticket claims; what is true is `status` plus whether its
  build log's files are in the repo. `/ls` and `/ship` read both, and `/ship` now stops when a
  ticket *outside* the batch has code in the build — it deploys either way, so it is named in the
  release file or verified into the batch. Four tickets reached production at `build` on 2026-08-28
  with every gate green.
- **Reconcile the spec against the code** (`/c` §2), from `/pp`'s Deep Research gate: read every
  file the spec named and confirm the code says what the spec says. Code wins on a small
  divergence — fix the spec so it stops lying; a contradiction big enough to change the design goes
  back to the user.
- **Decisions go where a sibling ticket will find them** (`/p`): dated, into the project's
  `flow.md`, not buried in one ticket folder.

Not taken: Plane, Outline, the node scripts — and `/pp` does not replace `/c`. `/pp` asks whether
the documentation matches the code. It would not have found the banner that could never render.

**Second, `/retro` over 101 entries** (2026-08-21 → 2026-08-28, 4 projects). Six changes:

- **REQ-ID allocation is a claim, not a scan** — `CONVENTIONS.md` §1. Three collisions in one day,
  two tickets still sharing an id. Create the folder first, then re-scan; the later one moves.
  `F-2026-08-27-11/-13/-33/-43/-92`, `F-2026-08-28-114/-141`
- **A question that decides a permission, a route or a stored value is a HARD stop at `/p`** — §4.
  Nine unanswered questions once ran the whole chain; three were wrong, one rewrote the access path
  after `/c`. `F-2026-08-27-93`, `F-2026-08-28-110/-139`
- **`/s` runs the whole suite at close-out and maps the spec's cases one by one.** A `--filter` run
  reported 40 green while the suite was red with 8 failures the ticket had caused; "34 tests for 34
  cases" was a true count and a false claim. Resolves a contradiction: the old rule said a full run
  at `/s` "buys nothing". `F-2026-08-26-10/-32/-34`, `F-2026-08-27-26/-31/-97/-120/-132`,
  `F-2026-08-28-154`
- **Never `Write` a file you have not read this session** — a Write destroyed a 113-line test file
  carrying six tests. `F-2026-08-27-16`
- **`/s` step 0: is anyone else in this tree?** Three sessions shared one uncommitted tree and
  avoided collisions only because a peer asked first. `F-2026-08-27-07/-17/-20/-24/-28`
- **Every path and symbol a spec names must be one you opened** — `/p` step 4. `Reference/` never
  existed, "the same guard" was two conditions, "three call sites" was four.
  `F-2026-08-27-09/-12/-19/-23/-96/-112`, `F-2026-08-28-134`

Rejected: `F-2026-08-27-03` — friction.jsonl unparseable. Stale; 208/208 lines parse today.
Watching (56): intake source coverage and impact-scope gaps, both of which were touched this same
day; the design-skill scope question, one project only; `/c` verifying through a proxy, where two
new rules landed today and deserve a run before a third. A `missing-skill` entry
(`html-to-pdf` on disk, absent from the session) is a `/sk` job, not a flow change.

Budget after both: `CONVENTIONS.md` 170/170, `/intake` 110, `/p` 110, `/c` 110, `/ship` 110,
`/s` 99, `/ls` 80, `/retro` 80. Every addition was paid for with a deletion.

## 2026-08-24 — /ls gets a board, /sk gets a trending scan (direct decision)

Not from the friction log. Two support commands were doing less than they could: `/ls` had one
output shape, and `/sk` could only look inward at what was already installed.

- **`/ls` draws a real table.** Box-drawing, capped at 120 columns with truncation rather than
  wrapping, `REQ-` and the year dropped from the ID, and the stage rendered as a five-cell progress
  bar instead of an arrow chain. Flags became symbols with a legend naming only the ones in use, so
  the column stays narrow. Columns adapt: with no deadline anywhere, `Due` is not drawn at all.
- **`/ls board` publishes the same data as an HTML page.** One column per stage, tickets as cards,
  and underneath the two panels that carry the decisions — every open question quoted as written,
  and the `verify` batch one `/ship` would deploy. It always writes `~/.claude/flow/board.html`, so
  it redeploys to one stable URL and a link handed out last week keeps working; from a later session
  the URL is recovered with the Artifact `list` action rather than published a second time. The page
  is stamped with its generation date, because an undated dashboard keeps being trusted once stale.
- **`/sk trending` reports three sources, kept apart.** Official marketplace, npm, then GitHub and
  the web — in that order, never merged, because they do not carry the same weight of evidence. Each
  candidate is judged on which stage of the chain would use it; one that maps to no stage is named
  as noise rather than listed. Overlap and name shadowing are called out per candidate.
- **`/sk install <name>` is a separate, named step.** `trending` ends at a shortlist and stops. A
  skill runs with full permissions and lands in a store shared by every project, so installation
  reads the candidate's `SKILL.md` in full first, refuses to overwrite a same-named folder, and
  afterwards confirms the skill is actually *available* and not merely present on disk.

Rejected: auto-installing whatever ranked highest. It is the one version of this that cannot be
undone by reading the report — the code is already on the machine, possibly shadowing a skill in use.

Line budgets after: `ls.md` 78, `sk.md` 89, both against 110.

## 2026-08-24 — /c scales its gates to reach (direct decision)

Not from the friction log. The complaint was that `/c` takes too long on small tickets. Measured on
WCL-HR before changing anything, because the complaint and the cost turned out to disagree:

| | wide | confined |
|---|---|---|
| `tsc -b` | 15s | 15s — never scoped |
| lint | 19s | 3s |
| tests | 26s | 10s (`vitest related`) |
| build | 16s | skipped when the change adds no import, dependency, config or entry point |
| **total** | **77s** | **29s** |

So the gates are 77s, not the minutes it felt like. The real cost on that ticket was the gate set
running **three times** (~230s) and a browser driver being **rebuilt from scratch** — about twenty
attempts. Both are now fixed, and the second one mattered more than the tiering.

- **`/c` §1 scales to reach, not to the size label.** One line in a shared component reaches forty
  files; a large change to a leaf page reaches nothing else. `02-build-log.md`'s file list decides the
  tier, and the report says which ran and why. Typecheck stays project-wide in both tiers — it is the
  cheapest whole-app guarantee there is.
- **The full set is deferred, not skipped.** `/ship` now runs it once across the whole batch before
  building. A release earns its guarantee once instead of once per ticket, and a ticket that never
  ships never needed it.
- **`/s` stops re-running the full suite.** Its per-part checks are the confined set; `/c` runs the
  authoritative pass once.
- **`/c` §3 reuses a driver instead of writing one.** If the project has a driver script, use it;
  otherwise write one into the project and record it in `flow.md`, so the next ticket does not pay.
  `WCL-HR/scripts/drive_app.py` was extracted from that first ticket and smoke-tested: sign in, open
  Positions, expand, screenshot — one call, 53 rows, no console errors.

Funded by nine cuts across `c.md` and `ship.md`; both landed on 110/110 after `c.md` first came out at
121 and `ship.md` at 113. The measured timings moved into HR_APP's `flow.md`, where project-specific
numbers belong, rather than sitting in a global command.

`c.md` 101 → 110/110 · `ship.md` 109 → 110/110 · `s.md` 81 → 84/110 · `CONVENTIONS.md` 168/170.

## 2026-08-24 — third /retro run

Five fixes from 12 entries, the first batch drawn mostly from a real HR_APP ticket rather than from
building the flow itself.

- **Map the path, not the files** (F-24-24, F-24-27) — for an access, permission or validation change,
  `CONVENTIONS.md` §4 now asks for every entry point that reaches the guarded state and the layer that
  already enforces it. Both halves had been missed on one ticket: the backend already enforced the
  rule, which would have mis-sized it into a security fix; and a second control reached the edit form,
  which following the spec literally would have left open.
- **§8 and §9 stopped contradicting each other** (F-21-20) — §9 said a `missing-fact` applies itself to
  the project's `flow.md`; §8 said a greenfield project has none until `/s` writes it. The fact now
  goes into `01-spec.md` and becomes the final `/s` task, which sets `promoted`.
- **An absence proves nothing until its container is proven present** (F-24-28) — `s.md`. `queryByRole`
  returns null whether the gate works or the page rendered nothing, and six negative assertions were
  green for exactly that reason until an unrelated failure exposed them. The helper that locates the
  subject must now throw when it finds none.
- **One file list for the whole of `/c`** (F-24-32, F-24-34) — the unit of verification is
  `02-build-log.md`'s file list, not the working tree, because a tree carrying unrelated uncommitted
  work has no usable "current diff". The same list now scopes the review *and* a formatter check that
  the project's own four required checks omit — lint, tsc, test and build all pass over a file
  rewritten with the wrong line endings.
- **A simulated identity has to say so** (F-24-31, partial) — `/c` step 3. When the environment cannot
  supply the identity under test, drive the branch at the client boundary, never by writing to the
  server, and record in the report that the identity was simulated rather than authenticated.

Funded by seven cuts: `source` left the §2 schema (nothing reads it), `date` left the §9 example (it
duplicates the id prefix, as `created` did), and §6, §7 and §9 lost a line each to compression.
`CONVENTIONS.md` came out at 171 on the first pass — over budget — and was cut back rather than the
ceiling being raised.

**Rejected: F-21-18**, whether `/p` should choose the stack version on greenfield work. Declined three
times across two `/retro` runs: one project, one occurrence, and no second project has reproduced it.
Marked rejected so it stops consuming a judgement every run; reopen if it recurs elsewhere.

**Still watching:** F-21-23 (animation vs transition precedence — the `/c` gate bounds it), F-24-25
(mining a screenshot for state), F-24-26 (inspect-then-decide — the spec named both branches and it
worked), F-24-29 (repo-mandated companion artifacts).

**Logged during the run: F-24-35**, `noise`. §4 is titled "Gates" but now holds two rules that are not
gates, including one added by this run. Rules land there because it is the section with room, which is
how a spine becomes unreadable — but renaming it breaks the literal "§4" references in three files, so
the decision is queued rather than taken.

`CONVENTIONS.md` 168/170 unchanged · `s.md` 76 → 81/110 · `c.md` 89 → 101/110.

## 2026-08-21 — /ship becomes optional and batched (direct decision)

Not from the friction log: many `/intake` runs accumulate, and only one `/ship` is needed, because
by the time a ticket reaches `verify` its code is already in the same build as the others.

- **`verify` is a legitimate resting state.** `status` drops `ship` from its values — a ticket sits
  at `verify` until a release happens, and `/ls` never flags that as stalled. New flag:
  `awaiting release`, and a `Pending release` section listing what one `/ship` would deploy together.
- **`/ship` takes the whole batch.** With no arguments it collects every ticket at `verify` in the
  project, prints them with their migrations, and asks which to drop. The hard gate now applies
  across the batch: one unverified ticket blocks the release, because the build already contains its
  code. Shipping one while leaving the others open would push their work out with nobody closing the
  ticket.
- **One release file per deploy.** `releases/<YYYY-MM-DD>-NN.md` at the project root holds the
  target, the ticket list, the migration, the backup path, the rollback notes and a single bilingual
  changelog for the release. `04-deploy.md` is retired; each ticket keeps a `release:` field instead.
- **`/c` no longer offers `/ship` as this ticket's next step.** It reports how many tickets now sit
  at `verify` and offers a release of that batch.

Two schema fields dropped as redundant, which funded the additions: `slug` (the folder name carries
it) and `created` (`REQ-ID` carries the date, and `/ls` now computes age from it — one source of
truth rather than two that can disagree). Existing tickets keep the extra fields harmlessly.

`CONVENTIONS.md` 168/170 unchanged · `ship.md` 103 → 109/110 · `ls.md` 36 → 40/110 ·
`c.md` 88 → 89/110.

## 2026-08-21 — second /retro run

Five fixes from 8 entries, now spanning two projects. Two of them fix half-fixes from the first run.

- **§7 precedence** (F-22, extending promoted F-02) — the requester outranks §7 and a tell they
  supplied verbatim is sign-off; **a skill does not**. A skill sets direction, but a tell it mandates
  stays banned and `/p` records the deviation in a table `/c` treats as settled. Second ticket in two
  days to argue §7 from scratch; the first run fixed only the requester half.
- **A floor for greenfield briefs** (F-15, F-16, corroborated by F-01) — five answers before a ticket
  can be named: brand, page list, does it transact, content language and currency, asset provenance.
  Missing any, the folder is named from the request slug and `project` is marked provisional. The
  first run's naming fix did not hold: the folder still got a placeholder destined for rename.
  §7 also now says "no placeholders" changes the direction rather than licensing grey boxes.
- **`REQ-ID` is global per calendar day across every project** (F-17) — `/intake` scans all project
  folders for that date. Promoted on one occurrence: the text had two defensible readings and this
  log produced duplicate ids twice the same day.
- **The loop reads stale and numbered by eye** (F-19) — `id` is allocated as highest + 1 read at
  write time, and `/retro` re-reads the log before writing, restarting if unpromoted entries arrived.
  Three collisions in one day, one of which hid a second project from a whole promotion round.
- **Interactive states are verified with real input** (F-13, `/c` half) — a hover an animation has
  overridden passes tsc, lint, build and every static DOM assertion. It shipped dead through three
  stages before a real mouse event exposed it.

Funded by cutting §9's `kind` table down to a list: its `target` column duplicated FRICTION.md's
"Where the change goes", which owns that decision. Two `intake.md` compressions, including a dangling
`Then:` left by the first run's patch.

`CONVENTIONS.md` 168 → 168/170 · `intake.md` 107 → 109/110 · `c.md` 85 → 88/110 ·
`retro.md` 78 → 80/110.

Renumbered F-18 and F-19 as filed by limited-drop-store to F-21 and F-22 — they collided with the
pair the first run wrote. Numbers were then picked by hand a second time and collided again with an
existing F-20, which is exactly what F-19 describes; the rule adopted above is what stops it.

Routed to `/sk`, not a flow change: F-21. `gpt-taste` pins four faces and bans Inter without
mentioning content language; for Vietnamese, Satoshi ships 2 of the 90 codepoints in U+1EA0–1EF9 and
Outfit has no Vietnamese subset, leaving Geist as the only safe member. A skill-obedient pick ships
tofu.

Still watching: F-18, whether `/p` chooses the stack version on greenfield work — declined twice.
F-23, naming animation-vs-transition precedence in the spec, now bounded by the `/c` gate.

Reopened: **F-20**, an unresolved `missing-rule` a stage had marked `promoted` with a location note
(`"01-spec.md Step 1 and Step 7 task 9"`), which hid it from the queue. Its content is a real
contradiction introduced by the first run — §9 says a `missing-fact` applies itself to the project's
`flow.md` in the same run, while §8 says a greenfield project has no `flow.md` until `/s` writes it
at the end of the build. Five verified facts had nowhere to go and were carried in `01-spec.md`.
`promoted` is reset to null so the next run sees it. Only `/retro` promotes a `missing-rule`.

## 2026-08-21 — first /retro run

Seven fixes from 8 friction entries, all from `velorah-hero`, the first project run that was not
HR_APP. Four clusters, each with two independent occurrences.

- **§7 has no requester-authorised deviation** (F-02, F-12) — a tell the requester supplied verbatim
  is sign-off, not slop: recorded in `00-request.md`, `needs_approval` stays false, and `/c` splits
  slop-test failures into *fix now* (what the agent chose) and *report only* (what the customer
  asked for). Without this a careless run silently rewrites requested values; F-12 caught five.
- **Steps that assume capabilities the project lacks** (F-04, F-05) — one rule in §4 instead of two
  step edits: a step whose precondition is absent is declared `N/A` with a reason, keeping the
  numbering a later stage consumes. `/p` Step 5 (i18n) and Step 6 (tests) now say so explicitly.
- **Specifying from memory what only the installed artifact can tell you** (F-09, F-10, corroborated
  by F-08) — plugin config exports, generated utility classes and types a major version removed are
  inspected, not recalled; greenfield FE order is manifest → install → tooling config → code.
- **Greenfield onboarding** (F-01, part of F-03) — `<project>` is the project root folder name in
  whatever tree it sits, including one that does not exist yet; a greenfield project has no
  `flow.md` by design and `/s` writes it at the end of the build.
- **§6: a directory is not an available skill** (from `/sk`) — cross-check the listing against the
  skills actually available; a shadowed name resolves to a different skill silently.
- **§9: write paths with forward slashes** — a lone backslash in a JSON string is either invalid
  (`\P`) or a silent escape (`\f` in `\flow.md` ate the `f`). Five of twelve entries were
  unreadable and four had corrupted targets; all repaired.
- **FRICTION.md: the placement rules govern facts, not process gaps** — a missing step cannot be
  fixed in a project file however few projects reported it; judge it structural vs incidental.

Deletions, to stay inside the budget: the HR-specific "real Vietnamese HR labels" guidance left §7
for HR_APP's `flow.md`, where it belongs — in the spine it was wrong for every other project. The
`slop-test.md` pointer left §7 too; `/c` Step 4 already carried it verbatim, and `/sk` established
no global skill ships such a file. §2, §3 and §6 were compressed without losing meaning.

`CONVENTIONS.md` 164 → 168/170 · `p.md` 94 → 105/110 · `c.md` 80 → 85/110.

Left watching: F-18, whether `/p` should choose the stack version on greenfield work — one
occurrence, real machinery. Nothing rejected.

Logged during the run: F-19. `/retro` read the log at step 1 and wrote at step 7 without re-reading;
another session appended 5 entries meanwhile, including the first from a second project, and the id
`/retro` appended collided with one that had arrived. Ids need max+1 allocation at write time and
step 7 needs a re-read.

## 2026-08-21 — self-improvement loop

Added `/retro`, plus a friction log the stages write to as they go.

- `CONVENTIONS.md` §9: entry schema, the `kind` taxonomy that decides where a fix belongs, and the
  rule that facts apply themselves to a project's `flow.md` while rules wait for approval
- `flow/FRICTION.md`: promotion thresholds, the three checks before proposing anything, and the
  deletion path
- All five stages record friction at close-out, aimed at the signal each one naturally produces —
  `/s` at traps and out-of-scope fixes, `/c` at untested cases and gates that let a failure through
- `/ship` and `/ls` print a one-line nudge at five or more unpromoted entries
- A size budget: `CONVENTIONS.md` ≤ 170 lines, each command ≤ 110. At budget, an addition must
  arrive with a deletion in the same diff

Why: the flow was written against one project. Running it on others will expose gaps, and gaps that
are noticed but not recorded get rediscovered every time.

Why not fully automatic: a process that rewrites its own rules unsupervised accumulates
contradictions until nobody reads it. Facts are additive and project-local, so they apply
themselves. Rules change behaviour everywhere, so they get a diff and a yes.

## 2026-08-21 — initial

The `/intake → /p → /s → /c → /ship` chain, plus `/ls` and `/sk`.
