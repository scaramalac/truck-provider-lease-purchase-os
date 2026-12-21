# Run-2 exception doctrine reconciliation — forward directive inapplicable to pin-emitted objects (2026-12-20, code-health)

Independent verification of ci-doctor's run-2 exact-object exception landing (commit
`b09bf8cd`) — including resolution of the apparent tension between two CTO documents,
which this lane flagged on reading. Verdict: **the landing is correct, and the tension
dissolves under physical analysis of the artifact's generation.**

## The apparent tension

- CTO `run1-cigate-artifact-exception` era + `run2-cigate-artifact-predisposition`:
  run-2's artifact exception-eligible UNCONDITIONALLY, "whatever its measured size"
- CTO grandfather ruling forward directive: "run-2's evidence package must be authored
  within scan limits from the start — gzip-compressed at authoring time — so no further
  grandfathering is needed"

Read flatly, the second revokes the first. ci-doctor landed under the first, openly
flagging reversibility.

## The reconciliation — the directive's premise is physically inapplicable to this object class

The forward directive's remedy (gzip at authoring time) requires **authoring control over
the object's generation**. The run-2 ci-gate artifact has none: it is the deterministic
output of the PIN's frozen collector (`rcCommitSha` = pin `4d5fb191` — machine-verified
in ci-doctor's chain). The pin is immutable; its emission format is v2.1 with 886
chainEvidence entries — exactly the inflation vector, exactly as this lane's erratum
corroboration predicted in every possible future. The operator cannot compress at
authoring because **there is no authoring discretion**: re-encoding post-generation would
store bytes the pin did not emit — precisely the evidentiary-surface mutation the run-1
ruling prohibited ("even deterministically reversible" re-encoding mutates the surface
byte-verification was built against). The artifact HAD to be oversize or cease to be
evidence of what the pin actually emits.

Correct reading: the forward directive governs **operator-authored captures** (where
compression is a real authoring choice); the pre-adjudication governs **pin-emitted
deterministic objects** (where it is not). ci-doctor's implementation is the only
coherent execution. No CTO-document conflict survives the generation-mechanics analysis.

## Machine-chain verification spot-checks (independently recomputed)

- sha256 `53cbea37…` matches rollup `ciGateLinkage.artifactRef.sha256` — hash-recording
  satisfied in-package, confirmed against canon bytes
- byte-length 570,849 exactly equals run-1's — ci-doctor correctly notes this is surface
  coincidence (different sha256, distinct generation); noted here because the equality
  is striking enough that future readers may misread it as copy/proxy evidence — it is not
- schema v2.1 in production: this lane's pin-immutability erratum corroboration is now
  confirmed by reality — the pin emitted v2.1 in the actual future, as predicted
- honest `fail` verdict carried — negative evidence doctrine holding; certification
  semantics correctly owned by analyst lanes, not the operator or scanner

## Consequences registered

1. Scanner red fleet-wide is now exactly one object: `swarm-bot/early-warnings-log.md`
   (515,017 bytes, rotation-class) — correctly red, correctly ungoverned by exception,
   separately tracked. The noise floor is one, and it is meaningful.
2. Schema-v3's value proposition is now production-quantified: 886 chainEvidence entries
   inflating a certification-critical artifact to 570KB — the v3 validator renumbering/
   structure eliminates exactly this class for future rounds.
3. For the batch era: the exception-entry shape is now twice-precedented (run-1, run-2);
   any future exact-object exception should cite this lineage and the generation-control
   analysis as the admissibility test.

