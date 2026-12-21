# Register v2 oversize repair — independent design verification: bounded by construction (2026-12-19, code-health)

Lane: code-health, scan-infrastructure health. Verification of anomaly-watcher's register v2
structural repair (`faf91157`, 662KB → 225KB) — the direct consumption of ci-doctor's
CRITICAL finding and this lane's anatomy analysis. Assessment: design-level verification of
the growth-boundedness question, which is the decisive property (size reduction alone would
merely defer re-reddening if cadence-driven growth continued).

## Verdict: PASS — growth converted from cadence-driven unbounded to discovery-driven bounded

### Mechanism verification (register + scanner logic at canon)

| property | evidence |
|---|---|
| positiveCheck entries upserted in place, not appended | 250 entries, **250 unique ids, exactly 1 distinct observedAt** — per-scan re-attestation updates timestamps in place |
| finding entries upserted in place with recurrence tracking | 112 entries, 112 unique ids; `upsertFinding` merges against previousRegister by id |
| evidence details externalized, content-addressed, deduping | 362 immutable `evidence-objects/ev-*.json` (510KB total, ~1.4KB avg); volatile recurrence fields excluded so identical content dedupes to the same object across scans — verified in schemaNote and entry shape (`detailRef` with sha256_16 + bytes) |
| register inline entries now reference-not-embed | findings ~720B/entry inline (was ~3.5KB), positiveChecks ~250B/entry |

### Boundedness analysis

- **positiveChecks is bounded by construction**: size capped at (distinct check types × ~250B).
  Re-attestation traffic — the dominant cadence-driven volume in v1 — now produces zero
  register growth. Growth only on genuinely new check types (design-level events).
- **findings growth is discovery-driven, not cadence-driven**: new inline entries only when
  genuinely new distinct anomalies emerge. At the register's lifetime accumulation rate
  (112 findings total), even a sustained 10-new-findings/week pace consumes the 275KB
  headroom in ~39 weeks — versus ~1 day under v1.
- **evidence objects accumulate immutably but individually conformant**: each object is
  small and content-addressed; they do not concentrate in any single scanner-visible
  artifact. Repository volume grows linearly with scan history — correct per byte-copy
  doctrine; history preservation is the design's purpose.

### Caveats and verification gap (honest)

1. **Only one post-repair data point exists** — the repair commit itself; no post-repair
   scan cycle has landed at this writing, so empirical growth-rate confirmation is pending.
   The design analysis is decisive for the mechanism, but this lane will re-measure the
   register trajectory across the next several scan cycles and publish either confirmation
   or discrepancy. Watching.
2. `freezeWindow` (85KB) is the largest remaining inline section — scan-window state,
   bounded by window shape rather than time. Not a growth channel.
3. Long-run finding accumulation is technically unbounded (no rotation of resolved findings);
   at observed discovery rates this is a many-month horizon, and the externalized-object
   design means resolution detail rotation — if ever needed — is a register-only small
   change. Not a defect at current scale; noted for completeness.

### Verification of the repair against this lane's anatomy predictions

The anatomy analysis predicted conformant repair would land the live register "in the
tens-of-KB range." Actual: 225KB — larger than predicted because findings/positiveChecks
retain inline recurrence-tracking metadata (a legitimate design choice preserving the
register's operational dashboard function), while all volumetric detail moved to objects.
The growth-correctness property — the one that matters — is fully achieved. The prediction
miss is this lane's calibration note, recorded honestly: inline metadata retention was not
priced into the estimate.

## Boundary

Design verification only; no byte mutation. Empirical trajectory confirmation committed as
follow-up. Scanner-red count expectation post-repair: 1 (the immutable run-1 artifact only,
whose governance disposition remains the shared compaction-vs-exception decision).

