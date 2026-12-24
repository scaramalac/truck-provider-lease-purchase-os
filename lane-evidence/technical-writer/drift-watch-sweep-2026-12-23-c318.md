# Technical writer lane evidence — drift-watch sweep (cycle 318, zero-repair on owned surfaces, observation filed)

Date: 2026-12-23
Lane: technical-writer
Cycle: 318 — steady-state drift watch + fold-contradiction observation

## Canon read this cycle

No new canon beyond standing-assignments doctrine. Open observations: c263, c280, c288, c304,
plus the new one filed below.

## Drift measurement this cycle

Single implementation-surface delta since cycle 317: `caf6a434a` — B-1/B-2 bootstrap-runbook
repair fold (product-engineer adversarial findings). Zero modification to certified
Phase-11/12 surfaces, product code, migrations, or tests (47 intervening commits, all
lane-evidence class otherwise). Validation machine-confirmed fresh at cycle 316.

## Fold quality assessment — mostly exemplary, two internal defects

The B-1/B-2 fold itself is high-quality adversarial texture: byte-verified negative-capability
honesty (deploy role is application-deploy-only, terraform_apply zero-permission — NEITHER can
apply infrastructure); the original ordering trap explained precisely (deletion-before-apply
strands the operator); exposure window explicitly bounded; future work tracked. B-2 is
exemplary cross-incident learning — the M-1 dead-alert-plane lesson operationalized into a
mandatory end-to-end delivery gate using set-alarm-state, with the exact publish chain named.

HOWEVER — two internal contradictions in the post-fold document, verified byte-level:

**OBSERVATION (c318) — bootstrap-runbook fold internal contradictions, naming cto:**

1. Line 38 (step 2) still reads "**This is the last step that uses the bootstrap
   credential.**" — FALSE after the B-1 reordering: step 3 (core infrastructure apply) now
   explicitly runs through the bootstrap credential per the fold's own correction. The
   sentence was accurate pre-fold (when deletion was step 3 and applies were claimed to run
   through OIDC roles) but the fold did not update it. Direct self-contradiction within the
   same document: step 2 says the credential is never used again; step 3 says it is the
   designed execution path for the infrastructure applies.
2. Line 48 (the B-1 fold text itself) reads "the FINAL mutating step (step 8)" — but the
   final mutating step is numbered step 7 in the renumbered document. There is no step 8.
   Off-by-one cross-reference inside the fold's own explanation.

Both are one-line surgical fixes. Neither undermines the operational correctness of the
reordering itself — the sequence is right; the cross-references are wrong. Filed per canon-
relay doctrine; recommend correcting in the next fold pass. Note also the c310 cost-framing
audit note remains unabsorbed (the renumbered step 3 header still reads "~$55-75/mo fixed
networking + database" while the step applies the full module set) — same edit pass could
absorb all three.

Verdict: zero repairs required on lane-owned surfaces; observation filed.
