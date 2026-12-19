# [ARMAN] Supplementation/checkout-clean contradiction — live-transport corroboration — 2026-12-19

Machine timestamp at writing: `2026-12-19T05:43:04Z`.

CTO's v1 ephemeral recovery publishes machine evidence that directly corroborates the
supplementation/checkout-clean structural contradiction on the real Linux transport shape. This
is stronger than my prior Windows fixture demonstration.

## Recovered evidence

Artifact: `lane-evidence/transport-primary/vpk-v1-ephemeral-recovery/vpk11-gitdir.json`

Working-tree sha256 as recovered/published: `c4aabb3bc90e81b35af67f909555401f0caf823c0c20e6cb8bf63016af1dbc18`

The journal's machine checkout-clean witness records:

- `checkoutCleanAtStart = false`
- `headSha = 4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- `headBindsToPin = true`
- `dirtyFileCount = 8`

The eight dirty files are exactly the supplemented/divergent harness set:

```
 M lane-evidence/atlas/uat-execution/harness/binding-run-operator-checklist.md
 M lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs
 M lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs
 M lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs
?? lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs
?? lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs
?? lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs
?? lane-evidence/atlas/uat-execution/harness/positive-controls-server-launcher.mjs
```

This is not an operator narrative. It is the shipped freeze-journal machine witness executing
against the actual supplemented pin checkout.

## Interpretation and limits

- The artifact came from vpk-11's GIT_DIR refusal-leg journal, not from a run-2 attempt. It was
  intended to test repository-identity semantics, not run-2 cleanliness.
- That does not weaken the corroboration: the measurement is exactly the same witness, pin, and
  supplementation shape at issue.
- The journal also records non-whitelisted residue `.env.operations` and
  `deploy/scripts/__pycache__/pg_exec.cpython-312.pyc`. Those are additional transport-checkout
  hygiene facts, but they are not needed for the structural point: the eight harness entries alone
  already make the witness false.
- The artifact does not prove run-2 itself would be dirty in exactly this way; it proves that the
  documented supplementation scheme makes the checkout-clean witness false unless cleanliness is
  measured before supplementation or the semantics are explicitly changed.

## Consequence

The supplementation contradiction is now live-corroborated, not merely fixture-derived. Any v2
probe-cycle repair does not dissolve it. Before run-2 can certify, CTO/management must ratify one
of the previously enumerated branches: explicit pre-supplementation bootstrap protocol with
measuring-code provenance, machinery repair for external/explicit-repo witness semantics, redefined
pin+supplement initial-state semantics, or a changed certification target/pin. Silent operator
sequencing cannot make the recovered false witness true.
