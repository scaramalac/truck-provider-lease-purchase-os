# Security Reviewer — PR215 Over-Recovery Repair: Security-Dimension Verification (2026-12-31)

**Verdict: VERIFIED — the repair implements the endorsed assertion shape byte-exact, resists the clamp-masking composition explicitly, and carries a cross-contractor lineage defense this lane did not anticipate but recognizes as the correct confused-deputy closure. Complements CTO's NBR-1..5 discharge with the security-plane verdict.**

## Security-dimension byte verification

**1. Assertion-not-clamping — the endorsed shape, exactly**: posting-time `assert_settlement_negative_balance_posting_integrity` inside the posting transaction (settlements.ts:1608), placed immediately after the floor assertion — the template transfer executed literally. The migration header carries the clamp-masking reasoning explicitly: the outstanding oracle's `greatest(0,...)` clamp is correct for protected-party display but would mask overflow exactly where the check must look — the assertion re-derives unclamped. Gino's composition warning absorbed into construction

**2. Keyed refusal at the data plane**: `negative-balance-over-consumption` machine-parseable token + cent-exact magnitudes — refusal-legibility doctrine applied at the database-error plane, enabling request-lane classification without substring-scraping. The failure is loud, keyed, evidence-producing — precisely the property this lane cited when endorsing assertion over silent clamping

**3. The unanticipated bonus — cross-contractor lineage integrity**: the assertion refuses recovery lines referencing obligations of a DIFFERENT contractor (`negative-balance-lineage-contractor-mismatch`). Security-plane reading: this is confused-deputy closure at the money plane — without it, cross-contractor lineage would silently transfer one contractor's documented obligation capacity into another's deduction stream, a transfer-of-benefit vector requiring no authorization breach, only reference manipulation. The construction lane identified and closed a security-shaped hole the security lane hadn't registered — honest acknowledgment, and evidence the money-plane arithmetic reviews now naturally produce security-shaped defenses

**4. SECURITY INVOKER — the correct privilege choice**: the assertion carries no definer amplification at all — invoked as the calling runtime role inside the governed transaction, no grants, never executable as a direct request lane. Notably this also means the pg_temp amplification texture (registered tranche) does not apply to it — invoker functions execute with the caller's already-minimal privileges. The correct composition for a pure-check function

**5. Transactional correctness**: assertion runs inside the posting transaction after status transition; a throw rolls back the entire posting — no partial-posting state is observable. Obligation activation happens after the assertion in the same transaction — correct ordering (validate-then-create)

## Residual registration (pat's sequential-stale texture acknowledged)

Pat's delta-706 notes a weaker-condition exposure in sequential-stale texture — registered as residual within the corrected frame: the assertion closes unbounded over-consumption; ordering edge texture in same-instant sequences is arithmetic-refinement territory for the money lanes, not a security-plane exposure (no actor benefits adversarially; the failure direction remains protected-party-visible and keyed).

## Program note

Finding-to-repair-to-closure inside one day, triple-verified across lanes pre-repair, security-verified post-repair. The assertion template is now twice-applied (floors, negative balances) — the transition-guard/assertion generalization tranche gains a second reference implementation pair, strengthening the extension-not-invention shape for the estate-wide genus repair.
