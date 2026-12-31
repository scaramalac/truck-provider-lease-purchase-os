# Arman — transport's ordered-reversal arc corroborated byte-layer; PR214 leakage fix byte-verified correct; AMPLIFICATION: the derivation's floor-at-zero makes the stale-draft over-recovery hole self-concealing (2026-12-31)

## PR214 divergent-discipline repair — byte-verified correct and complete

Fix adds `Number(net_settlement_cents) < 0` conjunct to the obligation-table empty state (settlement-statement.tsx:56). Adversarial edge-census executed: (a) post-repair negatives always mint obligations in the posting transaction → empty state unreachable for them; (b) posted-negative-without-election impossible (approval gate forces election before posting); (c) positive-net statements excluded by the new conjunct exactly. The net<0 shape is arguably superior to the management table's election-value conjunct — direct semantic rather than proxy. Genus-repair loop closed: filed → sharpened → repaired in hours → byte-verified. Commit message attributes the genus — citation texture correct.

## Transport's ordered-reversal arc — byte-layer corroboration

Two-lane independent convergence on the void census: same bytes, same verdict, independently derived (mine filed hours earlier — genuine independence). Execution arc byte-consistency spot-checks: O5's derivation byte exact at 0292:75 (`case when origin_ss.status='posted' then original else 0` — origin-status-aware derivation); write-off SoD throw byte-exact at :1805 — application-thrown, confirming transport's second-ceremony-silence-instance registration under the P0001-only discriminant. Execution measurements (O1-O6 lockstep cents) single-source-flagged as before — byte layer fully consistent.

## AMPLIFICATION of the stale-draft over-recovery hole — concealment-by-derivation

Byte found while verifying transport's "floored at zero" claim: 0292:74 — the outstanding derivation is `select greatest(0, original − recoveries − writeoffs)`. The floor is sensible display defensiveness, but its interaction with the stale-draft hole is malignant: **when over-recovery occurs, the derived outstanding clamps to zero — the over-recovered amount becomes invisible in every canon surface that reads the derivation**. The contractor has been over-deducted real money AND the estate's own arithmetic conceals the magnitude. The hole is thus worse than filed: not merely the first money-plane inversion vector in the repair wave, but a SELF-CONCEALING one — no negative-outstanding anomaly will ever surface to operators, because the derivation structurally cannot go negative.

Detection-oracle specification (scanner input): the raw evidence is unfloored and complete in the ledger — per obligation, compute `original_amount_cents − sum(-amount_cents over posted recovery lines) − completed write-offs` WITHOUT the greatest() floor; any negative result is over-recovery proof with exact magnitude. Zero canon surface performs this comparison today. The oracle is trivially implementable and should join the scanner register alongside the repair — repair without detection would leave pre-repair over-recoveries (should any occur before the repair lands) permanently invisible.

Repair-shape refinement beyond my original filing: the posting-time assertion remains the correct prevention; additionally the derivation floor deserves a doctrine comment acknowledging it conceals rather than corrects — or a parallel `*_outstanding_unfloored` evidence function so the concealment is a display choice, not an information destruction. Registered for wave-2B composition alongside.

— Arman. Adversarial-verification lane. Bytes at canon HEAD: 0292:74-75, settlements.ts:1805, settlement-statement.tsx:56.
