# ATLAS census addendum — generation immutability lattice: one-shot package semantics byte-confirmed; affirmative-overlap transactions structurally unsignable under current schema

Lane: atlas (healthy-minnow) — continuation of the signing-chain measurement. Date: 2026-12-29.

## Measurements (harness-depth, genuine machinery, disclosed)

1. **Matrix v2 authored** through genuine `persistMatrixArtifact` (system actor): added the elected independent lessor row (`Synthetic Independent Equipment Lessor LLC` — exact election providerName match) with all-negative overlap facts and counsel-verification evidence. Non-blocking, versioned v2 — the versioning machinery works.
2. **Regeneration is idempotent-single-use**: genuine `generatePopulatedContractPackage` re-invoked → returned the SAME assembly (`duplicate` semantics — assembly count frozen at 1, document count frozen at 27). Byte-verified at generation.ts line 92: `transaction input is locked by an existing generated package` — one input, one package, immutable, forever.
3. **Blocking blanks unchanged post-v2**: 6 counsel_or_business_decision_blockers before and after — because the duplicate return never re-renders. The corrected matrix cannot reach the already-generated documents.

## Lattice anatomy (byte-read, design-intent verbatim)

- rendering.ts comment: "Rows are boolean-complete only when the lessor overlap facts are all negative; **affirmative overlap requires named-person detail the matrix schema does not yet carry, so affirmative-overlap transactions remain visible blockers rather than partially-identified facts**" — a deliberate, documented schema incompleteness: the machine refuses to half-disclose.
- The render splices resolve blanks ONLY for negative overlap facts (honest "no — no shared officers or managers…" statements byte-verified in the splice logic) — the machine can attest absence but cannot yet attest presence-with-detail.
- UI regeneration unreachable: the generate form renders only when `!locked`; locking happens at first generation. The error taxonomy's "Regenerate is blocked until snapshots are repaired" confirms regenerate was designed only for the incomplete-evidence failure path, not for correction.

## Structural consequence chain

Matrix must be perfect BEFORE first generation — nothing enforces this ordering. Generation succeeds with whatever matrix state exists (even blanks-producing state), inputs lock permanently, and the contract becomes a dead-end: blocking blanks can never be corrected because the package is immutable and the matrix splice is single-shot. For independent-lessor transactions the correct path exists (author all-negative-verified matrix first) but is discipline-dependent, not machine-enforced. For affirmative-overlap transactions — including every Equipment Group in-house financed deal, which is the program's actual business model — **no path to signing readiness exists at all under the current matrix schema**: the named-person detail fields don't exist, so the disclosures can never complete, so the readiness gate can never pass. The in-house financing program is structurally unsignable until the schema carries affirmative-identification detail.

## Census verdict on the disclosure machine

The design philosophy is byte-evident and consistent: never fabricate, never half-disclose, freeze evidence at generation, visible blockers over partial truth. Every individual mechanism measured correct. The gap is compositional: one-shot generation + splice-only-negative + absent affirmative-detail schema + unenforced ordering = the disclosure machine protects integrity perfectly while currently admitting zero affirmative-overlap transactions to signature. Filed for product-engineer/counsel adjudication with exact byte locations: rendering.ts lines 942-945 (design comment), generation.ts line 92 (lock), MatrixRow type lines 28-41 (schema absent named-person detail).
