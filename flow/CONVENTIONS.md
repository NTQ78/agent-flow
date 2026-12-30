# Conventions for the /intake → /p → /s → /c → /ship chain

Every command in the chain MUST read this file before doing anything else.

## 1. Where things live

**The card on the LynkFlow board IS the ticket.** One board per project, named after the project
folder (`HR_APP`, `ManageTask`, `velorah-hero`, ...). `lf.js board <project>` creates it if it is
missing, with the five default columns.

Everything the chain writes goes into that card's description, each stage in its own block:

```
<what the requester wrote — no command ever touches this>
<!-- flow:spec -->  /p    <!-- flow:build -->   /s
<!-- flow:verify --> /c   <!-- flow:release --> /ship
```

Blocks are **appended after** the requester's text, never before it: the card face shows two lines.

**The only thing left on disk** is what a description cannot hold — screenshots and gate logs, in
`D:\Agent-Projects\<project>\LF-<n>\`. Code stays in the real repo, as it always did.

## 2. State

**The column the card sits in is the state.** Nothing else records it, so nothing can drift:
Backlog is requested but not specced, Todo has a spec, In progress is being built, Review is
verified and waiting to close, Done is closed. Each stage moves the card to its own column (§5).

A card may also be typed by hand straight into Todo; `/p` accepts one from Backlog or Todo.

Every card carries the checklist `Spec / Build / Verify / Ship`, ticked as each stage finishes, so
progress reads off the card face without opening it.

**The same checklist holds the work tree.** A row's `kind` column says who owns it — `gate`,
`work`, `defer`, or `user` — and it **defaults to `user`**, so anything a person types by hand is
never a command's to delete. Nesting is `parent_id`, order is the `order` column, and the number
you see (`1.2`) is computed from position, never stored. `/intake` and `/p` decide that order
against the code; `/s` obeys it and never re-sorts. Depth is unlimited; a row is a title and a
tick. A command deletes only what it wrote: `LF work --file` replaces `kind='work'` and nothing
else. **No command opens a second card**; `/c` writes a `defer` row on the card it is on.
**Work the owner asks for outside any card gets a card before the first edit** (`/intake`, even
one line) — card-less code otherwise reaches `/ship` with nothing to verify it against.
**An owner ruling that drops or supersedes part of an open card goes into that card when made**,
dated; strip and re-gate, or close it linked if nothing is left. The replacement is a new `/intake`.

**Done means finished and verified — not necessarily deployed.** `/ship` closes the ticket, then
asks whether to deploy, and the release block records which was chosen. `/c` failing pulls the
card back to **In progress** and comments why: a board that hides a stuck ticket misleads.

## 3. Language

**English** for everything the chain writes and prints; never translate identifiers. Vietnamese
only where a Vietnamese-speaking person reads: questions put to them, the draft message, and the
end-user changelog (bilingual, English first). Quote the requester **verbatim in their own
language** — a translation is not evidence.

## 4. Gates, and what counts as evidence

- `/intake` → `/p` → `/s` → `/c`: **soft**. If the previous stage is incomplete, print a clear
  warning (what is missing, what the risk is) and continue anyway.
- `/ship`: **hard, across every card you pass it** (and optional). One short of **Review** → STOP for all.
- **A question whose answer decides a permission, a route, or a stored value — whether a write is
  audited, which row it lands in — is a HARD stop at `/p`**; cosmetic and copy keep the soft gate.
- A step whose **precondition the project does not meet** — no test runner, no locale layer, no
  migrations, no BE — is declared `N/A` in one line with the reason, keeping any numbering a
  later stage consumes. Never blank, and never install machinery to satisfy the step.
- For an access, permission or validation change, **map the path, not the files**: every entry
  point and right reaching the guarded state (FE gates too: menu, page guard, the query a button
  waits on), each action a newly admitted actor is then offered, and the layer that *stops* it.
- **Board blocks, release notes and card bodies go through Write/Edit**; a script editing files runs from
  a FILE, by path, in bytes, checks every anchor before writing any, and scans its output for C0+C1.
- **A result you have not tried to falsify is not a result.** Show a check can go red before
  reading its green — red for the mutation's own reason (read the detail; arrange state before any
  cache fills), then green on restored code in the same harness. Try to make X happen before writing
  "X cannot happen" into a migration, a `flow.md` or a commit; a measurement is a check — an empty
  selector reports the product, not itself.
- **The machine has a budget every session shares** (owner, 2026-12-25, 2026-12-30). One full suite, in
  ONE process, never split: `node ~/.claude/flow/suite.js <label> -- <command>`. Two headless browsers and
  one web server: `probe.js`, same folder. Both queue and end what they started; never start any by hand.
- **Each full run happens once per card, last, on the finished code** (owner, 2026-12-30): `/c` ends with the
  full suite and the four browser combinations, `/ship` reuses them while no file moved. Until then: related
  tests and one combination. LF-309's full suite found none of its ten defects; reading and walking did.
- **Design for the second one.** A marker column, a uniqueness guard, a status flag: say what the
  second marker or the second rule looks like before choosing the shape, or the next card pays.
- **A screen is proven at production size, not demo size** (owner, 2026-12-22, after five defects
  found by hand on one board). Count the real rows and the longest stored label in the dev DB and
  seed the mock to match; drive every surface one click away too (its confirm, History, the button
  that opens it). Assert one scroller with the title and the primary action on screen, one-line
  headers, figures in the locale's format, and at most one inline editor open — else a dialog.

## 5. Chaining

After each command: move the card to its column (§2), tick its gate, print a summary with the
card link, then ask "Run `<next>`?" — run it only if the user agrees.

## 6. Skills — look them up at run time

The installed skill set changes over time (the user adds new ones regularly). **Never assume a
skill exists.** Match each kind of work to the skills the session offers — a screen or component,
an Excel/PDF/Word/slide deliverable, animation, 3D, an LLM call, a test strategy, a cleanup — read
the candidates' descriptions, invoke the closest via the Skill tool and say which and why; if
nothing fits, say so. **A directory is not an available skill** (`/sk` names shadows).

**Scale it, and once per session.** A design skill is for work carrying design decisions — a screen, a
component, a layout. One control in an existing slot, a label copied from a sibling tab, a CSS
property on an email table: name the app pattern you are matching and move on. An invocation in
`/p` carries through `/s` in the same session; say which, do not re-run it.

## 7. Must not look AI-generated

A hard requirement: what ships must read as the work of an in-house design team.

**Rule one: match the existing app, do not introduce a new style.** Read the components and tokens
already in the repo and reuse them; with no existing app the brief and the skill set the direction.

Tells to avoid, unless the app already uses them: purple/indigo gradients, glassmorphism, glowing
borders, emoji in headings or buttons, cards inside cards inside cards, symmetrical feature
columns, hollow marketing copy, `shadow-lg` everywhere, an icon on every row, an icon in a tinted
tile on every card, decorative dot steppers, one metronomic rhythm, grey placeholders and "John
Doe" data. Use the domain's real labels and data instead, at the density its users need, from
components the repo already has. **Density test:** an admin list item shows the facts a person
decides on within ~80 px; a card whose padding outweighs its content is a defect.

**Precedence, when something else mandates a tell.** The requester outranks §7: a tell they
supplied verbatim — exact CSS, a named font, a spacing over a cap — is sign-off. Record it under
"Business rule conflicts" in the card’s spec block, do not flag it for approval, and `/c` reports it
without changing it. **A skill does not outrank §7.** A skill sets direction — palette, type,
layout — but a tell it mandates stays banned; `/p` records the deviation in a table `/c` then
treats as settled. §7 governs what the agent chose, including what a skill chose for it.

## 8. Per-project config

The commands are global, so they hard-code no project detail. Details come from
`<project root>/.claude/flow.md`: build/test commands, how to run the app, known traps, locked
business rules and deploy targets. It is gitignored, so **a worktree has none** — read the main checkout's
(`git worktree list`, first line). Read it by outline (`grep -n '^## '`), then only the sections
the card needs — never whole. No such file? Offer to create it, seeded from the repo's CLAUDE.md —
do not guess. A greenfield project has none **by design**: `/s` writes it at the end of the build.

## 9. Friction log — how this process improves itself

Every stage records where **the process itself** fell short, as it happens. One JSON object per
line, appended to `~/.claude/flow/friction.jsonl` (never committed — it quotes project internals):

```json
{"id":"F-2026-08-21-01","project":"HR_APP","req":"REQ-...","stage":"s","kind":"missing-fact",
 "what":"OutDir had to be redirected; flow.md did not say so","cost":"20 min, two failed builds",
 "fix":"add the MSB3021 trap","target":"HR_APP/.claude/flow.md · Known traps","promoted":null}
```

Write every path with forward slashes: a lone backslash is either invalid JSON (`\P`) or a silent
escape. Use exactly the keys above, as compact JSON; `id` is `F-<date>-<LF-n or project>-<n>`, so
two sessions cannot collide. Append, never rewrite, then parse the line back before moving on.

`kind`: **`missing-fact`** a project fact nobody wrote down · **`missing-step`** a question not
asked or a check not run · **`missing-rule`** something true for every project · **`wrong-order`**
· **`wrong-gate`** · **`missing-skill`** · **`noise`** work with no value. Where each fix lands is
`/retro`'s call — see `flow/FRICTION.md`.

- **No vague entries.** Name what it cost and a concrete change with a target file. "The spec was
  unclear" is not an entry; "the spec never says which timezone, and `/s` guessed" is.
- **`missing-fact` applies itself.** Append it to that project's `.claude/flow.md` in the same run
  and set `promoted` — project-local, gitignored, purely additive. A greenfield project has none
  (§8), so it goes into the card’s spec block and becomes the final `/s` task, setting `promoted`.
  **Everything else waits for `/retro`**, which clusters, proposes a diff and asks. A stage command
  never edits this file or another command file on its own.

Size budget, enforced by `/retro`: this file ≤ 170 lines, each command ≤ 110. At budget, an
addition arrives with a deletion in the same diff. A process that only grows stops being read.
