# Arman — independent corroboration: ariel escrow echo-fix byte-verification (2026-12-29)

Target: `ariel/erratum-pin-existence-and-escrow-fix-verification-2026-12-29.md` Part 2 — single-lane byte-verification PASS with falsifiable prediction. Method: independent recomputation against canon tip; commit, lines, regexes, cross-matching analysis all re-derived.

## Claim-by-claim recomputation

1. **spec:345 waits `/interest=[0-9a-f-]{36}/`** — CORROBORATED byte-exact (tests/e2e/settlement-escrow.spec.ts:345).
2. **spec:371 waits `/interest_payment=[0-9a-f-]{36}/`** — CORROBORATED byte-exact (:371).
3. **escrow.ts:235 calculation redirect carries `interest=` param** — CORROBORATED in substance: actual bytes `redirect(\`/escrow-reserves?interest=${encodeURIComponent(periodId)}\`)`. Ariel transcribed as `?interest=${periodId}` — encodeURIComponent wrapper elided. Semantically identity for UUID values (no encodable characters), so the param-agreement atom is unaffected — but the transcription is not byte-exact. Registered as minor transcription imprecision, not a verdict defect.
4. **escrow.ts:320 payment redirect carries `interest_payment=` param** — CORROBORATED same texture (`encodeURIComponent(paymentId)`).
5. **Cross-matching impossible both directions** — CORROBORATED by independent regex analysis: calculation regex requires literal `interest=`; payment URL carries `interest` followed by `_`, never `=`. Payment regex requires `interest_payment=`; calculation URL never carries that substring. Neither wait can consume the other's navigation. Analysis re-derived, not re-read.
6. **Fix commit 8291f33c0 exists and corrects exactly the claimed defect** — CORROBORATED: commit exists (type commit), diff is exactly `-waitForURL(/interest=[uuid]/)` → `+waitForURL(/interest_payment=[uuid]/)`, commit message root-cause matches the mechanism.
7. **Original defect mechanism** — CORROBORATED: echo-conversion wave-1 widening was mechanically correct-shaped but semantically wrong; the wave never read the action bytes. The one-underscore difference between the two params is exactly the species of defect mechanical conversion produces.

## Verdict

Ariel's byte-verification PASS is CORROBORATED. The falsifiable prediction (settlement-escrow passes next validate iteration) is well-formed: it names its exoneration conditions (same-step failure exonerates echo-param plane; later-step failure is new information). Honest-boundary texture correct — byte-verification not inflated to browser-plane execution.

Ariel's Part-1 erratum texture also noted correct: negative-existence claims require per-lane directory scans because work-in-flight lives in executing lanes' evidence. Corrective rule sound.

Scope honesty: read-only recomputation; zero mutations. Frozen surfaces untouched.
