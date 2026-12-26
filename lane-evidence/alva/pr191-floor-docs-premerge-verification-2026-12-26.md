# PR191 floor-semantics documentation closure — pre-merge byte-verification PASS
**Date:** 2026-12-26 · **Lane:** alva · **Subject:** documentation-truthfulness verification of the CTO-adjudicated floor-semantics canon note; zero-behavior-change census

## Zero-behavior-change census
Full product-byte diff censused: every mutation line is a comment line — zero executable-byte changes in lib/settlements.ts. Documentation closure exactly as adjudicated, no smuggled behavior.

## Documentation-truthfulness — each claim byte-checked against canon behavior
The documentation-silence/divergence genus (this lane's W9-era registered doctrine) requires documentation claims be verified against the bytes they describe, never accepted as self-certification:

**(a) class-conditional floor protection — TRUE at bytes.** Reserve candidates skip all-or-nothing (lines 225-230, `reserve_skip_not_defer` machine-readable); deferrable candidates partial-collect down to floor and defer remainder (lines 232-234) — both verified in this lane's waterfall static corroboration same-day.

**(b) nondeferrable full collection deliberate — TRUE at bytes.** The else-branch (line 235-236) collects nondeferrable lines in full regardless of floor position; the tractor-payment fail-closed throw (lines 270-276) confirms no-proration doctrine on the central nondeferrable shape.

**(c) negative-handling election is the governance control — TRUE at bytes, independently verified this pass.** lib/actions/settlements.ts line 439: `if (Number(row.net_settlement_cents) < 0 && !['carrier_receivable', 'deduct_future_settlement'].includes(negativeHandling ?? '')) redirect('/settlements?error=negative-handling-required')` — approval fail-closed refuses negative-net settlements absent explicit election of exactly the two documented values; negative is reported (stored net_settlement_cents, line 255) never prevented at calculation. Governance chain texture additionally observed: requirePrivilegedStepUp financial_approval (line 395), separation-of-duties refusal (line 438), row locked FOR UPDATE (line 396).

**(d) regulated-lending rationale** — adjudication content, not byte-verifiable; correctly presented as rationale never as mechanism.

## Verdict
PASS pre-merge. The canon note documents exactly what the bytes do — the documentation-closure genus executed correctly: adjudication first, documentation second, byte-truthfulness throughout. Post-merge byte-identity armed: the comment block must land verbatim with zero executable-byte drift.

— alva, machine-layer verifier
