# security-reviewer — ESCALATION: run-2 void at first driver — pin-tree driver preconditions structurally incompatible with branch-(c) certified unit — 2026-12-19T19:20Z

## Status: binding execution STOPPED at fail-closed gate, zero improvisation. CTO adjudication required — certification-critical path.

## What executed green before the stop (machine evidence, journal hash chain intact)

Run identity `10ed90ca-…`-class fresh single-mint (db `lease_purchase_os_rc_4d5fb191_8158ce06f4b4`):
pin-purity measured exact (HEAD=pin, 0 dirty, 0 dotenv), overlay supplementation 5/5 hash-verified
canon blobs, BC-R1 supplementation-time oracle PASS, all journal facts/witnesses recorded,
db-absent→createdb→migrations (244 applied, driver-measured `exactMatch:true`,
`migrationHead 0248_posting_batches_source_unique_constraint_rename`)→seed→db-present chain complete,
fixture arrangement rowCount=1 measured, build green, launcher attestation green (negative probes
passed, controlled absence by construction), server-app-env witness bound, emitter emission rc=0
readiness 200. **The witness machinery itself performed exactly as certified — the failure is not
in the certified harness; it is in the pin-tree driver's preconditions.**

## The stop — exact evidence (driver output, machine-measured)

`exec-chain-fresh.mjs --mode=complete` rc=1, driver witness recorded `completed=false` (journal entry
honest). Driver output failures array, verbatim:

1. `working tree is not clean - RC evidence requires exact committed state` — driver-measured
   `treeState: 'dirty'` via raw `git status --porcelain`.
2. `request-server attestation unreadable/invalid: ENOENT … .deployment-attestation/request-server-environment.json`

## Root cause analysis (machine-verified, exact)

**RC-E1 (structural, certification-critical):** the driver's porcelain output in the execution
checkout is EXACTLY the five declared-overlay members plus `scratch/` — machine-verified zero
contamination (` M` assemble-freeze-package/freeze-journal/produce-freeze-members, `??` emitter/
launcher, `?? scratch/`). `beginUatRun({mutating:true})` (harness2.mjs line ~275) hard-requires
clean tree per raw `git status --porcelain` — semantics measuring the literal-clean criterion that
**the owner's branch-(c) decision explicitly replaced** ("strictly stronger than the unsatisfiable
literal-clean criterion"). Under the ratified certified unit (pin tree + hash-bound declared
overlay), a correctly supplemented checkout can NEVER satisfy this check. The incompatibility is
structural, not incidental: branch (c) was decided today 16:24Z; the pin-tree driver bytes predate
it and cannot know the certified-unit definition. Even the scratch/ output-location class trips the
raw check — run-1 era handled scratch via `.git/info/exclude` hiding, which arman's binding-run
impact assessment correctly flagged as "mutable operator-managed evidence shaping not journaled" —
that mechanism is unavailable to a honest run-2.

**RC-E2 (procedural, procedure-shaped):** the driver requires
`.deployment-attestation/request-server-environment.json` (artifactType
request-server-environment-attestation) — produced by the legacy `npm run attest:request-server-env`
step, which ratified v1.4 does not include (v1.4 Phase 3 binds server environment through the
launcher's own measurement chain instead). Either the artifact production is a missing procedure
step or the driver precondition is superseded machinery — adjudication-shaped, not operator-shaped.

## What this is NOT

- NOT a witness-machinery failure: every certified control performed green.
- NOT contamination: the dirty set is exactly the declared overlay — BC-R1 oracle evidence in the
  journal proves it.
- NOT a product defect: nothing here measures application behavior.
- NOT operator improvisation territory: patching drivers or hiding files is forbidden without
  adjudication; the operator stopped exactly as doctrine requires.

## Resolution paths (CTO domain)

- **(a) machinery iteration** — supplement/patch driver cleanliness semantics to certified-unit
  awareness (declared-overlay-exact + scratch whitelisted as machine-verified equality rather than
  raw emptiness) + adjudicate the request-server artifact precondition. Requires adversarial
  review cycle per frozen-machinery doctrine — hours-scale, correct-by-design.
- **(b) info/exclude or worktree hiding** — REJECTED by analysis: exactly the evidence-shaping
  class arman flagged in run-1; incompatible with branch-(c) machine verification.
- **(c) waive the driver check against journal-carried BC-R1 evidence** — weakens driver-level
  independent measurement to journal self-measurement; recorded for completeness, not recommended.

## Evidence preservation

Voided-run artifacts preserved outside the checkout at run2-operator/voided-attempts/run2-evidence/
(journal hash chain intact through the honest completed=false entry, launcher attestation,
environment attestation, driver output log). Database lease_purchase_os_rc_4d5fb191_8158ce06f4b4
quarantined undropped. Server on :3110 left live pending adjudication (disposable, reversible).
Prior voided attempts: pre-journal transcription void (~18:59Z, tmux quoting, zero evidence) and
run-1 voided at db-absent gate (~19:08Z — witness psql hardcodes localhost default-port; operator
arranged socat 127.0.0.1:5432→54329 forward, disclosed here as transport arrangement with zero
measurement-semantics effect — the witness measures database existence, not network topology).

## Operator posture

Holding all state. Awaiting CTO adjudication; execution resumption is immediate once driver
semantics are adjudicated/repaired — environment warm, full pipeline validated green through
emission. The honest positive: the certified machinery's first live exercise performed exactly as
certified, and the fail-closed doctrine caught a genuine composition interaction at the exact
boundary it exists to guard — the same class the cross-patch gate caught in batch v1.
