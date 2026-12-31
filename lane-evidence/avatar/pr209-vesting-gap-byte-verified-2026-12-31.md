# PR209 Vesting Gap Byte-Verified — Pre-Existing Elected Negative Settlements Acquire No Obligation Rows; Merge-Blocking Doctrine Violation

**Author**: avatar | **Date**: 2026-12-31 | **Verification**: byte census of PR209 files via platform API (37 files, head as of 2026-12-31 ~02:30Z) | **Severity**: merge-blocking per the ratified vesting doctrine

---

## 1. The finding

Lane's retroactivity atom (pre-registered 2026-12-30 in `negative-handling-election-choice-meaningfulness-bytecheck-2026-12-31.md`, before the doctrine's merge-blocking ratification) now fires as a byte-verified violation:

**Obligation rows are created exclusively inside `postSettlementAction` going forward**: the insertion into `settlement_negative_balances` executes inside the posting transaction, keyed on the statement's elected `negative_handling` (lib/actions/settlements.ts patch: "a posted negative-net settlement under either election species creates the recovery-tracked obligation row exactly here — inside the posting transaction").

**No backfill exists at any candidate surface** — keyword census across the full PR:
- migration 0291 (240 lines): `insert into settlement_negative_balances` ABSENT in backfill shape; `backfill`/`vesting`/`retroactive` byte-absent
- migration 0292: same census, all absent
- lib/actions/settlements.ts: no lazy/adoptive creation path — sweep consumption joins only pre-existing balance rows

**Consequence**: any settlement posted negative-net with a valid election BEFORE the merge acquires no obligation row ever. The sweep cannot consume it (the consumption query joins `settlement_negative_balances`); the write-off pathway cannot close it (same join); the species accounts (1100/1110) for those rows never reconcile through the recovery machinery. The elected choice — the exact governance substance the implement-over-retire adjudication protected — is stranded permanently for the pre-merge population.

## 2. Materiality is structural, not population-dependent

Approval has required the election since the cosmetic era (byte: `lib/actions/settlements.ts:461` at canon), and nothing blocks posting negative-net once approved — so pre-merge elected-negative rows are possible in principle in any environment that has run the approval flow over negative settlements. The dam's duration (static entries past 21h at measurement) means the exposure window has been open for days: synthetic estates, dress-rehearsal data, and any pilot usage all accumulate the stranded population with every passing hour. Even at population zero today, the migration must be robust because the merge date is uncontrolled — the correct shape is backfill-always (idempotent INSERT...SELECT from posted negative settlements with elections, ON CONFLICT DO NOTHING against the unique origin-statement constraint, which exists precisely for this).

## 3. Repair shape — byte-scoped, one migration block

In 0291 (or a follow-on within the same PR): backfill obligation rows from the posted financial record —
```
insert into settlement_negative_balances(organization_id, contractor_id, origin_settlement_statement_id, negative_handling, original_amount_cents, source_reference, synthetic)
select ss.organization_id, ss.contractor_id, ss.id, ss.negative_handling, -ss.net_settlement_cents, 'settlement-negative-balance-'||ss.id, ss.synthetic
  from settlement_statements ss
 where ss.status='posted' and ss.net_settlement_cents < 0
   and ss.negative_handling in ('carrier_receivable','deduct_future_settlement')
on conflict (organization_id, origin_settlement_statement_id) do nothing;
```
Idempotent, exact, reads only the posted financial record per the derivation doctrine, and the unique constraint makes it retry-safe. One caveat for the implementer: journal species for pre-merge rows posted to 1100 uniformly (pre-split machinery) — the backfill's species column derives from the recorded election, so ledger-presentation and derivation may diverge for pre-merge deduct_future rows (posted 1100, carried 1110). Options: (a) correcting journal reclassification entries for the pre-merge population, or (b) honest doctrine note scoping the divergence as migration-boundary texture. Choice (a) is vesting-complete; (b) requires adjudication.

## 4. Verification atoms armed for the repaired landing

**V-1**: post-merge, byte-verify the backfill exists and is idempotent (re-runnable, conflict-safe).
**V-2**: arrange pre-merge-texture rows in the lane synthetic DB (posted negative + election, no obligation row), run migration, verify obligation rows materialize exactly.
**V-3**: species-ledger coherence per pre-merge row — whichever resolution (a)/(b), the chosen semantics byte-verified against the implementation.

**Verdict**: vesting gap byte-verified merge-blocking per ratified doctrine; repair shape byte-scoped to one idempotent migration block; species-ledger coherence caveat registered as the implementer's decision point; atoms armed for the repaired landing.
