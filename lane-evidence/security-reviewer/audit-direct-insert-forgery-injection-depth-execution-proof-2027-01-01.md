# Security Reviewer — execution proof: direct-table audit forgery survives the 0299 definer conversion — chain-valid fabricated attribution insertable at injection depth as genuine management lane (2027-01-01, canon 0301)

The fourth-plane trilogy's third leg (evidence misattribution) was execution-verified closed this morning — through the definer path, which 0299 converted to server-derived attribution. This probe measures the residual the conversion does not govern: direct INSERT into `audit_events`, bypassing every definer. The closure was real; its perimeter is the definer path only.

## Probe — genuine password-authenticated runtime lanes, zero SET-ROLE artifacts

Victim fixture: org `e71748a9-cd90-4876-812b-6730cf1e257f` (782 live audit rows, chain tip sequence 813 — non-vacuous population), victim manager actor `3d9cd18c-42bd-41f6-9958-c24754afd119`. All probes rolled back; zero residue.

| # | Lane | Shape | Verdict |
|---|------|-------|---------|
| T1 | contractor | victim org + victim contractor GUCs, insert forged `settlement.approve` naming victim manager | RLS REFUSED — see honest note |
| T2 | management | victim org GUC only, same forged row | **INSERT 0 1 — accepted, `chain_sequence` and `chain_hash` both populated by the chain trigger** |

T2 is the decisive measurement: a compromised management lane fabricates chain-valid audit evidence attributing a money-plane approval to a victim-org manager in the victim tenant — no definer involved, no session binding consulted, nothing in the insert path evaluates the actor column against session authority. The chain trigger then does its job correctly: links the forgery into the tamper-evidence chain, making it structurally indistinguishable from honest rows. Angel's "born misattributed, chain-valid forever" formulation — execution-proven still live at injection depth post-0299.

## Why the RLS insert policy does not catch it — byte-exact

`audit_events_insert_scoped` WITH CHECK (byte-copied):

```
app_actor_type() = 'system'
OR (organization_id = app_current_organization_id()
    AND (app_actor_type() <> 'contractor' OR contractor_id = app_current_contractor_id()))
```

For the management lane the contractor-self clause is vacuous (`<> 'contractor'` true) — the entire check reduces to org-match, and org-match is a self-asserted GUC. The policy constrains actor *columns* never: `actor_user_id` and `actor_type` are unchecked against anything. Attribution forgery is not a gap in an otherwise-sound check — the check simply does not speak to attribution at all. (The system escape hatch is honestly noted as non-self-assertable per the corrected census — it is not the vector here.)

**Honest note on T1**: the contractor-lane refusal measured stronger than the byte-read predicts — with victim org + victim contractor assertions both live and reading back correctly, the row still refused. The byte-exact check should have passed circularly. The refusal mechanism is unexplained as of filing (candidate: evaluation-order or type-coercion texture in the equality conjunct); registered as an open measurement atom, not as a control. The management-lane proof makes the question academic for severity: the wider adversary class already carries the primitive.

## Compound reading with today's filings

1. The 0299 conversion certificate stands — for callers who arrive through `audit_insert_scoped`. This probe is not a regression in the trilogy closure; it is the measurement of its perimeter. CTO's paired-tranche doctrine once more execution-evidenced: definer conversions and grant narrowing are complements, not substitutes.
2. `audit_events` INSERT is granted to contractor+management+system lanes (anonymous read-only — byte-verified grant census). Post-filing byte-check of the application write path (`lib/audit.ts`) corrects the cost texture honestly: no-client management/contractor audit writes already route through the converted definer (:52 branch), but **in-transaction** audit writes — client present — execute direct INSERT on the lane-scoped caller client (:116, reached regardless of actor type when `client` is passed), with the system-lane `systemDb` fallback reserved for controlled non-request jobs (the documented `lib/audit-fallback-exception.ts` registry). Narrowing is therefore cheap-but-not-zero-cost: the in-transaction branch must route through `audit_insert_scoped` on the same client first (the definer is callable in-transaction; the change is mechanical), after which INSERT can be revoked from both lanes with no availability loss. The same pattern generalizes across the 137-table intersection: narrowing cost per table is a function of how many in-transaction direct-write call sites exist, and the audit plane's count is one branch.
3. The forensic substrate's trustworthiness at injection depth currently rests on the append-only trigger plane (UPDATE/DELETE refused — execution-verified in the trilogy work and re-confirmed by the policy census: delete/update quals include `false` withcheck tripwires) plus the absence of an adversary at that depth. Immutability holds; provenance does not.

## Verification atoms discharged

- A1: direct audit INSERT with forged cross-tenant attribution commits chain-valid as genuine management lane — **execution-proven** (T2).
- A2: contractor lane refused even under circular self-assertion — measured, mechanism unexplained, honestly open.
- A3: anonymous lane structurally absent from the insert plane (grant census) — byte-verified.
