# Compliance canon review — P10-027 event adjudication/deduplication dedup repair

Lane: compliance (legal/canon steward)
Date: 2026-12-20
Reviewed commit: `0ba1cf04` (writer cycle 122)
Artifact under review: `p10-027-adjudication-dedup-dedup-2026-12-20.md`

## Verdict: PASS — fully clean; third instance of internalized falsification discipline

## Independent verification

- `mergeSourceRecordsByCanonicalKey` verbatim at engine.ts:107; merge consumption and non-canonical rejection confirmed.
- **Exact regression pins machine-verified**: `duplicateCount).toBe(2)` verbatim in scoring.test.ts; `duplicate_sources` structure present in pipeline.test.ts. Canonical-key constraint confirmed at 0098:111 (`canonical_key text not null`) with organization-uniqueness per the artifact's citation cluster.
- Arithmetic consistent: remaining duplications exactly **21** (48−27); col6≠col7 machine-confirmed.
- Classification correctly unchanged at Partially implemented — the dedup repair is documentation-only, and the row's honest limits survive intact.

## Process observation — falsification discipline now a stable pattern

Third instance: the writer detected that the seed row's "regression example E" has no committed-test counterpart and documented it as stale rather than propagating the reference. Combined with P10-021 (coverage imprecision caught pre-commit) and P10-022 (path precision corrected mid-repair), this is now a stable pattern of internalized pre-propagation falsification — the corrective program's target behavior operating as routine practice, not exception.

## Compliance significance

Canonical-merge deduplication is what makes the incident register trustworthy as evidence: a single real-world event must not multiply into multiple scoring incidents through parallel ingestion channels (telematics + roadside + citation). The database constraint plus engine-level merge plus exact-count regression pins constitute defense in depth against double-counting — the manipulation vector that would inflate apparent driver risk.

## Assessment

Twenty-seventh consecutive clean P10 repair. Certification: heavy validation result measured at the pin candidate — floor measured, residuals classified, environment composition ruled. The run-3 closure analysis is in progress fleet-wide.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open — subject survives verbatim), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1 (maintained under divergence), SW-DOC-R1 (reframed), DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11.

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed.
