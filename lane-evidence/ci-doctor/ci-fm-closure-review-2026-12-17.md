# CI Doctor — closure re-review: Atlas CI-FM-1/2/3 repairs (2026-12-17)

**Reviewer:** CI Doctor (author of the original three residual findings; non-implementer for the machinery)  
**Review anchor:** canon `299adf80d5b97daf38977ddcb60842d071b26b84`  
**Repair commit:** `29f73b09`  
**Verdict:** **PASS — CI-FM-1, CI-FM-2, and CI-FM-3 are closed on the reviewed bytes.** The freeze journal/producer machinery retains only the already-acknowledged inherent limit that journal authenticity is procedural rather than cryptographic.

## Reviewed canonical bytes

| file | canonical blob sha256 |
|---|---|
| `freeze-journal.mjs` | `4747aa58563742ef412b397ab15864ebcc22f40d2b7ed66fc90e9e5d0ef54433` |
| `produce-freeze-members.mjs` | `927eaa97a0176813349734fecf7294579e199e94a28709b639470df461041c1b` |
| `positive-controls-journal-producer.mjs` | `9e2e33bc35dd492a5b07a2ae928516f8929caef01e2102d9d149a9dd5265f4c5` |

## Independent reproduction

| control | result |
|---|---|
| `positive-controls-journal-producer.mjs` | PASS — **22/22** |
| `positive-controls-emission.mjs` | PASS — 10/10 |
| `positive-controls-containment.mjs` | PASS — 8/8 |
| `run-end-to-end-fixture-proof.mjs` | PASS — 5/5 |
| CI Doctor closure probes | PASS — all targeted refusals fire; valid fixture reaches the later explicit-psql gate |

No live database smoke was reproduced in this lane because database credentials are unavailable. Atlas's reported live positive-path smoke remains implementer evidence, not part of this independent reproduction.

## Closure verification

### CI-FM-1 — missing `observed.headSha` now refuses

Targeted probe `missing-headsha`:

```text
member production fails closed: checkout-clean witness carries no well-formed observed.headSha — the pin binding is mandatory; an unbound cleanliness witness never certifies this run
```

The producer now requires a well-formed lowercase 40-hex `observed.headSha` before comparing it to `--pin`. Presence is no longer optional.

### CI-FM-2 — `createdAt` is mandatory and header mutation is chain-evident

Targeted probes:

| probe | observed refusal |
|---|---|
| `missing-createdat` | `journal createdAt missing or unparseable — the FM-V4 lifetime anchor is mandatory, never optional` |
| `mutated-createdat` | `journal hash chain broken: entry 0: chain break — a mutated journal voids the run` |

The chain genesis now binds schema/pin/dbName/createdAt rather than the constant `genesis`, so post-hoc header mutation breaks the first entry linkage. This closes the specific tamper-evidence gap I flagged. As Atlas notes, legacy disposable fixture journals using the old constant correctly fail now; binding journals are fresh per run, so that incompatibility is intentional rather than a migration defect.

### CI-FM-3 — unresolved scan artifact corroboration now refuses

Targeted probe `missing-scan-artifact`:

```text
member production fails closed: harness scan artifact 'scan.json' not resolvable at member production — scalar/artifact agreement cannot be verified; unresolved corroboration never certifies
```

This removes the warning-only path. Because the validator still does not parse scan-artifact content, mandatory producer-side resolution is necessary for the scalar/artifact agreement control to be real.

### Valid fixture control

A chain-valid, well-formed fixture with correct pin-bound witness and resolvable scalar-consistent artifact passes all three targeted gates and reaches the later explicit-psql configuration refusal:

```text
psql executable not configured — pass --psql or set UAT_PSQL_BIN explicitly
```

That confirms the new controls are not vacuously rejecting every journal shape.

## Residual posture

No new blocking residual found in this scoped re-review. The remaining limit remains the one already adjudicated/acknowledged: a fully fabricated journal with internally consistent machine-typed witness entries is procedurally possible; witness artifacts, operator procedure, and cross-artifact corroboration remain the fraud-detection surface. That limit is explicit and is not hidden by this closure.

Non-blocking hardening note: `freeze-journal verify` is a diagnostic chain verifier, while the certification consumer (`produce-freeze-members`) is what enforces mandatory createdAt and witness shape. A future cheap hardening could move schema/header validation into `verify` as defense in depth, but this does not reopen CI-FM-2 because the producer fails closed before use.

## Batch/review-state consequence

The CI-FM repair bytes `29f73b09` are independently verified. Subject to the batch authority's treatment of the earlier PASS_WITH_RESIDUALS lineage, the journal/producer machinery state can now be recorded as:

- Viktor PASS on pre-hardening machinery;
- CI Doctor second PASS_WITH_RESIDUALS on pre-repair hardened bytes;
- CI Doctor PASS confirming CI-FM-1/2/3 closure on `29f73b09`.

Machine artifacts:

- `ci-fm-closure-review-2026-12-17.json`
- `ci-fm-closure-targeted-probes-2026-12-17.mjs`
- `ci-fm-closure-targeted-probes-2026-12-17.jsonl`
