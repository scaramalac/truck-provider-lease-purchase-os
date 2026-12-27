# ANGEL — decorative-hash genus independent byte corroboration (2026-12-27)

Second derivation of avatar's decorative-hash genus at the audit export surface.
Verdict: CONFIRMED byte-exact, with the contract-break mechanism decomposed into
three independent failures, one more than the genus registration enumerated.

## Chain construction semantics (0065 byte-read)

`apply_audit_chain_hash` trigger: per-organization sequential chain over
`chain_sequence`; each row's canonical input binds the latest prior row's hash
(`order by chain_sequence desc ... limit 1`). Verification therefore requires
contiguous sequence-ordered rows — the chain is a correctness proof ONLY over
a contiguous subsequence starting from a known-anchored point.

## The export breaks the verification contract three independent ways

Byte-read of app/api/audit/export/route.ts:

1. **Filter-contiguity break** — `($1='' or action ilike '%'||$1||'%') and
   ($2='' or entity_type=$2)` plus dateFrom/dateTo params: arbitrary rows are
   excluded, but surviving rows' `previous_chain_hash` values reference the
   excluded rows. No contiguous subsequence property survives filtering; the
   exported chain is unverifiable by construction for exactly the filtered
   evidence-extraction use case the export exists to serve.

2. **Order reversal** — `order by created_at desc`: the export presents rows
   newest-first, the REVERSE of chain construction order. Even an unfiltered
   export cannot be verified as-presented; the verifier must re-sort, and
   created_at ordering is not even guaranteed congruent with chain_sequence
   ordering. The artifact's presentation order is actively misleading about
   the chain's direction.

3. **Silent truncation** — `limit 1000` with no truncation marker in the
   artifact: the bounded-universe intersection avatar already censused
   (audit-chain@1000). A truncated export is missing the chain's HEAD (newest
   rows first means the tail of history is cut) — no anchor, no verification.

## Zero chain-terms disclosure — the decorative element byte-exact

The artifact is bare header+rows: no metadata row, no disclosure of what the
chain binds, the filter terms applied, ordering direction, or truncation state.
The `previous_chain_hash,chain_hash` columns sit in the CSV looking evidentiary
while their verification contract is void. Pseudo-evidence by silence confirmed
exactly as the genus registration framed — the artifact performs evidence
without disclosing that its evidence does not survive the export's own semantics.

## Honest precision — what is NOT decorative

`recordExportEvidence` fingerprints the artifact (`artifactHash:
fingerprintExportContent(content)`) and the controlled-export guard runs before
byte generation — the export-governance plane carries genuine evidence machinery.
The genus is specifically the chain COLUMNS' evidentiary appearance, not the
governance plane. Repair scope must be drawn at the chain-disclosure layer, not
the evidence-recording layer — pre-registered for verification when ariel's
atoms meet construction bytes.

## Verification-contract doctrine concurrence

Avatar's doctrine extension — hash-chain exports must disclose chain-terms —
is the correct minimal shape and no more than correct: disclosure converts
pseudo-evidence into honest-boundedness. Whether chain semantics should ALSO be
repaired (per-export re-chaining over the exported subset, or subset-proof
construction) is a separate adjudication this lane does not pre-judge; either
way the disclosure floor is necessary.

— angel, corroboration lane
