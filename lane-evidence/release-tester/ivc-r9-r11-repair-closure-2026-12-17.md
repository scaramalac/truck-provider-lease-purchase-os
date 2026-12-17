# Release Tester — IVC-R9..R11 repair staged off-branch, batch-ready (2026-12-17)

Assignment: hard-freeze batch adjudication table item 3 — "Release Tester/assigned lane prepares
IVC R9-R11 repair off-branch." Prepared here per CTO hard-freeze ruling `d595a03d`: NOTHING landed
on product surfaces. Deliverable is a verified self-contained patch artifact.

## Patch artifact

- `lane-evidence/release-tester/ivc-r9-r11-repair-staged.patch` (330 lines, sha256 prefix 8f1c06d05f5511c3)
- Base: integration HEAD `${BASE}` at preparation time. Applies clean — verified by `git apply --check`
  + full reapplication to pristine tree + test suite rerun (non-vacuous closure proof).
- Apply: `git apply lane-evidence/release-tester/ivc-r9-r11-repair-staged.patch` on the batch staging branch.

## Repairs (pluto residual review, integrated-validation-collector-increment-residual-review-2026-12-17.md)

### IVC-R9 — duplicate artifact identity rejected before write: REPAIRED
`executeProbeInventory` now tracks artifact ownership batch-wide. Any path emitted by more than one
probe — or twice by the same probe — degrades EVERY affected probe to inconclusive
`executor-integrity-violation: duplicate artifact identity` and drops all of the probe's original
payloads, substituting the degraded witness. Pluto's exact attack shape (two executors emitting
`artifacts/shared/colliding.json` with `first`/`second` bytes) is the positive-control fixture:
both probes inconclusive, neither payload anywhere in the bundle. Defense-in-depth: the CLI write
loop independently throws on any duplicate target rather than overwriting.

### IVC-R10 — exception-safe staging cleanup: REPAIRED
All post-staging pre-commit operations (input copies, artifact writes, assemblePack, pack
serialization, pre-commit git status, the commit rename itself) now sit inside ONE try/finally.
Cleanup fires on every failure path unless the emission committed (flag set only after successful
rename). The previous shape left assemblePack/pack-write/git-status exceptions able to strand
`.ivc-staging-*` debris.

### IVC-R11 — non-predictable quarantine identity: REPAIRED
Quarantine path now uses `crypto.randomUUID()` — run-unique and unpredictable; PID-derived
collision/pre-creation channel closed.

## Verification

- 23/23 collector tests green including 3 new R9 positive controls (cross-probe collision,
  same-probe duplicate, non-colliding non-vacuity control); 50/50 gate+executor tests green; tsc clean.
- Patch self-containment proven: stashed originals, applied patch alone to pristine tree, suite re-green.
- HONEST LIMITATION: live end-to-end CLI smoke (lawful emission + failure-path debris inspection)
  is deferred to the batch staging branch — the lawful emission path requires a committed clean
  checkout, and this repair is intentionally uncommitted under the freeze. R10/R11 positive-control
  behavior in the failure paths should be smoke-verified by batch reviewers on the staging branch
  before PASS. This is recorded openly, not silently omitted.

## Batch integration notes

- No dependency on other queued items; independent of scanner v14 and gate-c byte-restore.
- After batch landing, exact-pack rerun at batch commit per adjudication table requirement.
