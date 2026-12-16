# ATLAS UAT harness RC-freeze reproducibility review

**Author:** pluto lane
**Date:** 2026-12-16
**Reviewed commit:** `79e83562c885bdaaa078cae6f10de2f0d804a8da` (`79e8356`)
**Harness introduction commit:** `875167bf5f1cd05c03c2c754ac7ba102083946ee` (`875167b`)
**Scope:** static adversarial review of `lane-evidence/atlas/uat-execution/harness/`. No mutating UAT driver was executed; no database was touched. `node --check` syntax validation only passed for every committed `.mjs` driver.

## Verdict

**NOT RC-freeze reproducible as committed.** The harness is a useful forensic snapshot of Atlas's original execution, but it is not yet a canon-runnable re-execution harness. It depends on Atlas-host state, uncommitted scratch inputs, hardcoded database object IDs, Windows-specific tooling, and fixed environment metadata. It also performs intentionally mutating browser/database workflows without an enforced disposable-database canary. Using it unchanged at the RC freeze would either fail immediately or, worse, require manual edits that make the resulting evidence non-canonical.

This is not a finding that the original Atlas evidence was fabricated. The original evidence honestly pins its host, database, migration level, and commit. The finding is narrower: the preserved drivers do not yet satisfy the README's goal of reproducibility “by any lane, not dependent on atlas local machine state.”

## Findings

### HARNESS-REPRO-1 — Canon reproduction still depends on Atlas scratch/host state

**Severity: release-blocking for RC re-execution usability.**

Concrete canon gaps:

- `harness.mjs` requires uncommitted `scratch/owner-pw` and `scratch/contractor-pw` (`harness.mjs:10-11`). The README correctly says these must not be committed, but supplies no secret-injection contract or alternate environment-variable interface.
- Login requires uncommitted `scratch/totp.mjs` (`harness.mjs:40-47`). The canonical tree contains no `scratch` files at all.
- G11 requires uncommitted `scratch/uat/synthetic-evidence.pdf` (`exec-g11.mjs:23`).
- EG execution requires uncommitted `scratch/uat/eg-meta.json`; EG evidence emission additionally requires uncommitted `scratch/uat/eg-sections.json` (`exec-eg-all.mjs:5`, `emit-eg-evidence.py:2-3`).
- Many drivers require `scratch/uat-commit.txt` and write chained partial JSON under `scratch/uat/`; batch 5 variants explicitly consume `out-batch4.json` and `out-batch5-partial.json` rather than re-creating their own chain.
- `ownerContext` reuses `scratch/uat/storage-state.json` (`harness.mjs:204-221`), coupling evidence runs to prior browser state unless force-fresh behavior is manually supplied.
- `emit-evidence.mjs`'s usage comment still says `node scratch/uat/emit-evidence.mjs` even though the committed file now lives under `lane-evidence/atlas/uat-execution/harness/` (`emit-evidence.mjs:2`).

The README calls this a copy from a “gitignored working directory,” but canonical `.gitignore` does **not** ignore `scratch/`. If an operator creates the expected password files in the repo root, they are ordinary unignored files and can be accidentally committed. That is a credential-handling defect in the reproduction contract even though no password file is currently committed.

### HARNESS-REPRO-2 — Hardcoded machine, port, database, and credential material

**Severity: release-blocking portability/security defect.**

- `BASE` is fixed to `http://127.0.0.1:3110` (`harness.mjs:7`). There is no port/base-url parameter.
- `psql` defaults to database `lease_purchase_os_atlas` and invokes a Windows-only absolute binary path under `C:/Users/scara/lane-work/.../psql.exe` (`harness.mjs:13-15`). This cannot run on Linux/macOS or any host without Atlas's exact portable PostgreSQL extraction.
- The PostgreSQL password is hardcoded as a literal in committed source (`harness.mjs:16`). Even if intentionally synthetic, this is credential-shaped material baked into canon and cannot be rotated or host-specifically provisioned.
- The baseline documents a Windows/MINGW host, a portable PostgreSQL cluster, Node v24.15.0, and an Atlas clone path (`environment-baseline.md:9-19`). Those facts are valid historical evidence metadata, but the harness does not abstract them into reproducible preflight checks.
- The login helper reads MFA `secret_ciphertext` directly from the database and passes it as a command-line argument to the uncommitted TOTP helper (`harness.mjs:95-108`, `165-178`, `40-47`). That may be acceptable in a disposable synthetic database, but it is a high-privilege-handling pattern: process arguments can expose ciphertext, and the harness assumes database access to authentication secrets rather than a narrowly scoped test-only MFA interface.

### HARNESS-REPRO-3 — Database object IDs are Atlas-instance-specific

**Severity: release-blocking semantic reproducibility defect.**

The drivers hardcode UUIDs that are generated database keys, not stable seed semantics. Fresh canonical seeding does not promise the same UUIDs.

Examples:

- G04/G05 final combined driver hardcodes organization `a14aa9c8...` and contract instance `e0738f1c...` (`exec-batch1.mjs:5-6`).
- G06/G07 drivers hardcode organization, workflow, contractor IDs, and contractor email (`exec-batch2.mjs:5-8`, `exec-batch2b.mjs:5-8`, `exec-batch2c.mjs:5-8`).
- G08/G09 signing drivers hardcode workflow/envelope/session lineage; the final `exec-batch3d.mjs` is not a fresh-chain constructor.
- G10 final decline checkpoint `exec-batch5e.mjs` hardcodes workflow `8cc5c1a2...` and envelope `19b38cb4...` (`exec-batch5e.mjs:5-6`).
- G11 hardcodes workflow `8cc5c1a2...` (`exec-g11.mjs:4`, `exec-g11-resume.mjs:4`).
- G13 hardcodes the contractor under test (`exec-g13.mjs`).

This contradicts the README's operational note that terminal-state chains need fresh subjects. The note is conceptually correct, but the final committed drivers do not fully implement dynamic subject discovery/creation. A fresh database will not contain these exact UUIDs.

### HARNESS-ISO-1 — Synthetic-only boundary is documentary, not enforced

**Severity: high operational risk if mis-run.**

The README correctly warns that the drivers mutate database state and must only run in disposable synthetic environments (`README.md:44-46`). However, the code has no enforced preflight that proves the target is disposable before mutation.

Mutating behavior includes:

- browser form submissions that create drafts, save transaction inputs, generate packages, grant consent, prepare envelopes, sign, decline, upload manual execution evidence, and verify records;
- direct committed SQL updates that suspend and restore contractors in `exec-batch5.mjs:10` and `exec-g13.mjs:12,48`;
- system-actor SQL context via `set_config('app.actor_type','system',true)` in the `psql`/`sysq` helpers (`harness.mjs:13-27`).

If the server or `psql` target is accidentally pointed at shared/non-disposable state, the harness will mutate that state. The fixed Atlas database name reduces one accidental-path class, but it also makes the harness nonportable; parameterizing it without adding a canary would increase misuse risk. Required guard: before any mutation, assert loopback-only database host, expected disposable database name, nonproduction `APP_ENV`, exact seeded organization, zero non-synthetic contractors, and exact freeze commit/build identity. Fail closed otherwise.

### HARNESS-FRESH-1 — Original environment is stale and must not be reused

**Severity: release-blocking freshness prerequisite.**

The original baseline is migrations through 0236 at commit `7a63e22` (`environment-baseline.md:9,16`). The current RC surface includes later migrations and export-governance changes. Independently, the fleet has identified migration drift in long-lived databases caused by post-apply migration edits. Therefore the long-lived `lease_purchase_os_atlas` database must not be upgraded or reused as the RC evidence database.

RC-freeze execution requires a **newly provisioned disposable database** migrated from empty schema using the exact freeze commit. A fresh chain also avoids uncertainty from terminal envelopes, completed signing sessions, suspended/restored contractor state, manually granted G11 roles, and leftover scratch output.

The original 0027 aggregate defect has since been corrected in canon by restricting the hardening loop to `prokind='f'` (`db/migrations/0027_backup_search_path_hardening.sql`); that correction does not make a drifted long-lived database valid. Fresh provisioning is still required so migration hash truth and runtime function truth derive from canon.

### HARNESS-COVERAGE-1 — Driver coverage is broad but not sufficient for the required RC reruns

**Severity: release-blocking for mandatory G12; high for recommended G04-G10/EG.**

#### Mandatory G12 — insufficient at current tip

`exec-g12.mjs` is not sufficient for the mandatory G12 re-run:

- It probes only four CSV reports: inventory, dependency matrix, readiness, audit (`exec-g12.mjs:18-20`). Current-tip positive proof requires all 12 report/format combinations across CSV, XLSX, and PDF.
- It does not capture exact artifact bytes or compute/verify SHA-256/byte-length evidence binding. It captures browser body text and truncates saved output to 20,000 characters (`exec-g12.mjs:22-33`).
- It checks `legal_workflow_events` for `%export%` (`exec-g12.mjs:39-40`), but current controlled-export evidence is recorded through governed audit/export evidence (`audit_events` with controlled-export entity/action semantics), so the driver is looking at the wrong evidence surface at tip.
- It omits the commit pin entirely: unlike several other drivers, its output object starts only with `started` and never reads `scratch/uat-commit.txt` (`exec-g12.mjs:4`).
- It uses browser navigation/body text rather than binary-safe response capture, so XLSX/PDF evidence would be invalid even if the URLs were added.

#### G04/G05 — conceptually covered, not fresh reproducible

`exec-batch1.mjs` covers package immutability/idempotent regeneration and execution-blocked approval persistence, but starts from hardcoded pre-existing contract/organization IDs. It assumes a package was already generated and locked. It is a forensic continuation driver, not a self-contained fresh-chain rerun.

#### G06-G10 — conceptually covered, not fresh reproducible

The batch2/batch3/batch4/batch5 family covers consent, package preparation, signing, completion, and decline behavior. However, the final successful chain depends on Atlas-instance IDs, scratch partial-output chaining, terminal envelope state, and in `exec-batch5e` hardcoded workflow/envelope IDs. The drivers do not yet form one deterministic fresh-chain orchestrator.

#### EG-01..EG-37 — breadth exists, inputs missing

`exec-eg-all.mjs` is appropriately broad in shape: one workflow render, cached read-only probes, per-script document/checklist/database row assertions. But it cannot start because `eg-meta.json` is uncommitted, and `emit-eg-evidence.py` cannot emit correct evidence because `eg-sections.json` is uncommitted. Thus EG coverage is not canon-sufficient even though the driver design is otherwise efficient.

#### Emitters — stale environment metadata

Both emitters hardcode “migrations through 0236” and the Atlas environment (`emit-evidence.mjs:15`, `emit-eg-evidence.py:5`). At an RC freeze they would generate false environment metadata unless manually edited. Environment, migration head, database name, port, executor, and commit must be generated from measured preflight facts.

## Minimum operational checklist required at the RC freeze commit

This is the exact operational contract needed before the harness can produce credible RC evidence. Items marked **code prerequisite** require harness remediation before execution; they are not optional operator improvisations.

### A. Canon and host preparation

1. Pin the exact freeze commit `<RC_SHA>`; checkout a clean worktree; verify `git status --porcelain` is empty.
2. Record full SHA, branch, dirty-state hash if any, Node/npm versions, OS/architecture, PostgreSQL client/server versions, Playwright version, and build ID.
3. Run `npm ci` and `npm run build` from the exact tree. Do not reuse a prior `.next` build.
4. Do not let the integration branch advance invalidate pinning: evidence must record the input SHA and actual build SHA, not merely the branch name.

### B. Fresh disposable database provisioning

5. Create a brand-new local disposable database with a unique RC name, for example `lease_purchase_os_rc_<sha8>`. Do not reuse `lease_purchase_os_atlas` or any long-lived lane database.
6. Use controlled migration/reset credentials only in a controlled-job shell. Never place `DATABASE_URL_SYSTEM` or migration credentials in the request-server environment.
7. Reset/migrate/seed only against localhost using the repository's guarded scripts: destructive reset requires explicit `ALLOW_DESTRUCTIVE_RESET=1`, then `npm run db:migrate`, then canonical seed with operator-injected synthetic seed passwords.
8. Verify migration freshness from the database: every canonical migration filename and hash through `<RC_SHA>` is applied exactly once, no missing/extra/drifted rows, and the expected latest migration is present.
9. Verify synthetic canaries before any mutation: database host is loopback, database name matches the unique disposable name, `APP_ENV` is nonproduction, expected seed organization exists, and `select count(*) from contractors where not synthetic` is zero. Fail closed if any check fails.
10. Record a redacted environment baseline: database name and migration head are fine; passwords, ciphertexts, TOTP secrets, session cookies, and `.env` contents are not.

### C. Request-server startup boundary

11. Start the production build with request-serving credentials only. Verify no `DATABASE_URL_SYSTEM` or migration credential is present in the server process environment or loaded `.env` files.
12. Use a parameterized loopback base URL/port; record it. Do not hard-require port 3110.
13. Verify unauthenticated export access fails closed before authenticated export probes.

### D. Harness remediation prerequisites before any driver execution

14. **Code prerequisite:** parameterize base URL, database name/host/user, psql binary, output directory, and credential injection. Remove the Windows absolute path and the hardcoded PostgreSQL password literal.
15. **Code prerequisite:** move secrets out of repo-relative `scratch` or add an explicit canonical ignore/protection mechanism before any scratch use. Preferred: operator-injected environment variables or files outside the repository. Never commit `owner-pw`, `contractor-pw`, TOTP material, storage state, or raw session artifacts.
16. **Code prerequisite:** supply canon-safe replacements for `scratch/totp.mjs`, `synthetic-evidence.pdf`, `eg-meta.json`, and `eg-sections.json`, or make drivers derive/generate them deterministically without secret material.
17. **Code prerequisite:** replace hardcoded UUIDs with dynamic discovery or fresh fixture creation. G06-G10 must create and carry a fresh contract/workflow/envelope/session chain through completion/decline without editing constants.
18. **Code prerequisite:** add a fail-closed mutation preflight in the shared harness before any browser form submission or committed SQL write. The canary in item 9 must be code-enforced, not just documented.
19. **Code prerequisite:** avoid passing MFA ciphertexts on command lines. Use a narrowly scoped test-only helper/process interface that does not expose secret material in process arguments or evidence.
20. **Code prerequisite:** make emitters consume measured environment/migration/commit metadata rather than hardcoded 0236/Atlas strings.

### E. Required execution order and evidence capture

21. Run G12 first because it is mandatory and currently driver-deficient. Capture binary-safe response bytes for all 12 report/format combinations; record status, exact byte length, SHA-256, content type, controlled-export audit evidence row, actor/grain/row count, unauthenticated rejection, and boundary/secret/hostname scans. Do not use browser `innerText` as byte evidence.
22. Run the G06-G10 fresh chain as one orchestrated sequence: draft/create inputs → generate package → consent → prepare envelope → contractor signing → completion/certificate/hash checks → decline/negative paths as specified. Record all dynamic IDs in result JSON.
23. Refresh G04/G05 using the freshly generated chain rather than hardcoded prior package state.
24. Run EG-01..EG-37 only after `eg-meta`/`eg-sections` are canon inputs; capture shared workflow state plus per-surface probes and database row assertions.
25. Optionally rerun G14 transaction-local SQL probes only in the same disposable database; every probe must roll back except explicitly labeled disposable fixtures.
26. Emit evidence only from measured output JSON plus measured environment baseline. Each evidence file must name the exact freeze SHA, migration head, database name, runner host class, executor, start/finish timestamps, driver revision, and artifact hashes where bytes are produced.
27. After execution, destroy or quarantine the disposable database and scratch state. Evidence artifacts should contain no passwords, TOTP secrets/ciphertexts, cookies, storage state, or real host paths.

## Bottom line for CTO/RC planning

Atlas's harness is a valuable starting point and preserves real execution knowledge, but it should be treated as **forensic source material**, not accepted as the RC freeze harness. Minimum acceptance requires parameterization, canon-complete inputs, dynamic fresh-chain construction, enforced synthetic/disposable preflights, corrected G12 binary/evidence capture, and measured emitter metadata. Until those are remediated, RC-G24 re-execution claims based on these drivers would not be independently reproducible from canon.
