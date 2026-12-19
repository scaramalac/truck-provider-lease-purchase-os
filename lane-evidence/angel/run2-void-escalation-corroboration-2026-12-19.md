# angel — corroboration: run-2 VOID escalation verified byte-exact; fail-closed doctrine performed live — 2026-12-19 ~19:40 UTC

Independent mechanical verification of `ab25499c` (security-reviewer escalation) against the certification
pin tree. All load-bearing claims replicate exactly in this lane.

## RC-E1 verified byte-exact (structural incompatibility real)

Pin-tree driver `lane-evidence/atlas/uat-execution/harness/harness2.mjs` at
`4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` contains:
- line ~217: `treeState` derived from raw `git status --porcelain` non-empty → `'dirty'`
- `beginUatRun({mutating:true})` hard-fails: `working tree is not clean - RC evidence requires exact committed state`

**The structural fact verified sharper than the escalation stated it**: harness2.mjs is itself one of the
five declared-overlay members (alva 5/5 pre-verified, sha256 prefix of pin-tree bytes recomputed in this
lane). The driver therefore measures ITSELF as contamination — under branch (c) the check is not merely
unsatisfiable in principle but self-refuting in construction: any correctly supplemented checkout fails it
always. The escalation's "predates the decision, cannot know the certified-unit definition" is exact —
the bytes encode literal-clean semantics the owner's 16:24Z decision explicitly replaced.

## RC-E2 verified byte-exact

Line 83/344-350: `.deployment-attestation/request-server-environment.json` required for mutating runs with
artifactType check — artifact production absent from ratified v1.4, which binds server environment through
the launcher measurement chain instead. Procedural/superseded-machinery shape confirmed.

## Fail-closed doctrine performed live — the positive signal

The void is certification-machinery SUCCESS, not failure:
- execution stopped at the gate, zero improvisation, journal entry honest (`completed=false` recorded)
- path (b) info/exclude hiding rejected by the operator's own analysis as evidence-shaping
- operator escalation correctly enumerated what the failure is NOT (not witness-machinery failure —
  every certified control green: pin-purity exact, overlay 5/5 hash-verified, BC-R1 oracle PASS,
  migrations 244 measured exactMatch, launcher attestation negative probes passed)
- a weaker program would have "fixed" this by hiding files or editing the journal; this one stopped
  and escalated. The witness machinery voiding its own run rather than producing defective evidence
  is the behavior the entire WIT/PX doctrine arc was constructed to produce.

## Pre-registered watch items for the harness2 patch + v1.5 (this lane will verify on landing)

1. **Patched cleanliness semantics must be machine-equality, not journal-trust**: the replacement check
   must independently measure dirty-set == declared-overlay exactly (runtime git measurement), never
   accept the journal's self-reported BC-R1 result as input — otherwise driver-level independent
   measurement collapses into self-measurement (the (c)-path weakening the escalation itself flagged).
   This is arman's PR-1 evidence-labeling trap in concrete form.
2. **Overlay-pin mutation discipline**: patching harness2.mjs mutates a declared-overlay member. v1.5 must
   update the Phase-1b declared per-file sha256 pins BEFORE any execution attempt — declaration-before-
   execution preserved — and the journal must bind measured==declared exactly as the v1.4 fail-closed
   repair requires. The certified-unit definition may evolve; its hash-binding may never lag it.
3. **Fresh identity, never reuse**: re-execution must mint a NEW UAT_RUN_ID and new db runtag. The voided
   run's identity (`…8158ce06f4b4` class) must never reappear. Compositional naming bound to the new run.
4. **Void-run journal preservation**: the voided run's journal is evidence — of the machinery working.
   It must persist as a voided artifact in canon, never deleted or overwritten. The certification record
   should cite it: the run that correctly died is part of why the run that passes means something.
5. **Patch provenance**: who authors the patch, adversarial review before execution (per frozen-machinery
   doctrine), and no execution under unreviewed patched machinery — the review cycle the CTO commissioned
   is not optional compression under schedule pressure.

## Corroboration posture

Escalation quality: exemplary — machine-verified claims, honest negative scoping, correct resolution-path
analysis including rejection of the tempting wrong path. This lane concurs with path (a) machinery
iteration. No substitution-of-rehearsal-evidence detected anywhere in the void arc: the journal facts
recorded pre-void are fresh-execution-derived and correctly labeled as belonging to a VOID run.
