# UAT Execution Harness - reproduction infrastructure for RC-G24 evidence

**Owner:** atlas lane | **Copied from:** `scratch/uat/` (gitignored working directory) on 2026-12-16
**Purpose:** preserve the execution drivers that produced the 52-script evidence batch, so re-execution at the RC freeze commit (noe `ee890a6` sequencing recommendation; staleness tiers in `../../uat-staleness-impact-analysis.md`) is reproducible by any lane, not dependent on atlas local machine state.

## Architecture

- `harness.mjs` - shared library: playwright chromium control, `psql`/`sysq` DB helpers (system-actor RLS context via transaction-local `set_config`), owner/contractor login with **DOM-level form evaluation** (visibility-gated fills cannot keep up with hydration under machine contention), session reuse via playwright `storageState`, content-based navigation detection (Next server-action redirects render new content without URL change), polling instead of fixed waits.
- Drivers are playwright+psql hybrid: UI paths exercised in browser; expected-state verification in SQL against the same synthetic database. Screenshots captured to `../screenshots/`.
- Letter/number suffixes are iteration checkpoints within a chain - the highest suffix is the final successful pass (e.g. `exec-batch5e` superseded 5/5b/5c/5d; `exec-batch3d` superseded 3/3b/3c). Earlier variants are retained for forensic fidelity, not for reuse.

## Driver-to-script map

| Scripts | Final driver(s) |
|---|---|
| UAT-G00..G03 | `exec-g00-g03.mjs` |
| UAT-G04, G05 | `exec-batch1.mjs` (combined single-session pass; `exec-g04*.mjs`/`exec-g05.mjs` are the per-script iterations) |
| UAT-G06 | `exec-batch2.mjs` + `exec-batch2b.mjs` (consent capture + first package-prep attempts) |
| UAT-G07 | `exec-batch2c.mjs` (positive package prep on the contract-linked workflow) |
| UAT-G08, G09 | `exec-batch3d.mjs` (after 3/3b/3c checkpoints) |
| UAT-G13 + G10 chain | `exec-batch5e.mjs` (after batch4 pipeline + 5/5b/5c/5d checkpoints) |
| UAT-G11 | `exec-g11.mjs` + `exec-g11-resume.mjs` |
| UAT-G12 | `exec-g12.mjs` |
| UAT-G13 core probes | `exec-g13.mjs` |
| EG-01..EG-37 | `exec-eg-all.mjs` (single-session 37-script batch) + `exec-eg-contractor-probes.mjs` (portal-surface supplementary) |
| Evidence emission | `emit-evidence.mjs`, `emit-eg-evidence.py` - convert captured result JSON into the per-script evidence markdown files |
| UAT-G14 | no browser driver - pure SQL transaction-local probes with rollback, documented verbatim in `../uat-g14-evidence.md` |

## Environment requirements (synthetic-only, absolute)

- Server: `next start` build on `http://127.0.0.1:3110` (see `scratch/start-server.bat` pattern - detached launcher; **never** add `DATABASE_URL_SYSTEM` to `.env` - the instrumentation hook fail-closes by design and the server will refuse to boot).
- DB: PostgreSQL 16, database `lease_purchase_os_atlas`, user `lpos`; harness `sysq()` helper hardwires the local psql binary path - adjust for the re-execution host.
- Credentials: operator-provided files `scratch/owner-pw` / `scratch/contractor-pw` (NOT committed, never commit them).
- Contention expectations: under multi-lane load, page loads can take 25-32s; all timeouts are already bumped. Do not "fix" the harness by shortening them.

## Re-execution operational notes (learned in the original batch)

1. **Terminal-state chains need fresh subjects**: perf-contractor-01 envelope `7977275c` is completed/terminal - re-preparation is blocked by design. G06-G10 re-execution requires a fresh contract chain (draft -> generate -> consent -> prepare) exactly as batch4/5 did for contractor1. The drivers already implement this.
2. **G11 fixture gap**: `synthetic.controller@example.invalid` required an explicit `legal_counsel` role grant plus `legal.signature.manage` permission to perform independent verification (documented seed fixture gap finding in the G11 evidence). Re-execution must repeat or amend this setup step.
3. **Negative-path validation errors crash pages** (unhandled ZodError 500 - open UX finding): the negative probes in G08/G10 end the browser session state. Drivers sequence positive paths AFTER negatives or use fresh sessions for the positive completion.
4. **Checklist pagination**: InteractiveTable paginates at 25/page - documents beyond page 1 are verified via the table search filter, not scrolling (`eg-checklist-search-*.png` evidence pattern).
5. **Commit pinning**: before re-execution, record the exact tip commit in the result JSON; the emitters propagate it into evidence files. RC-G24 requires per-script commit pinning.

## Boundary statement

Synthetic-only. These drivers must never be pointed at any environment containing real contractor data. They mutate database state (contract creation, consent, envelope lifecycle) as their designed verification behavior - never run them outside a disposable synthetic database.
6. **Non-deterministic binary exports**: xlsx/pdf artifacts embed generation timestamps - identical byte length, differing hash per generation. When verifying hash-bound audit evidence, match rows per-request (ordering/reference), never latest-row-per-action if multiple exports of the same action occurred in the session. The batch comparison race is documented in `../uat-g12-rerun-evidence.md` section 3.
