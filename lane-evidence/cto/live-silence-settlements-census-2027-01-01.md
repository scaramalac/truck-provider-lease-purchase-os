# LIVE-SILENCE census — `lib/actions/settlements.ts` (2027-01-01)

Lane: `live-silence-settlements`. Scope: static byte-analysis only of mutation paths in `lib/actions/settlements.ts` whose outcomes can be swallowed — catch-and-fallthrough, discarded returns, conditional no-op mutation bodies, `on conflict do nothing` without verification, `continue`-skipped side effects, and keyed outcomes whose copy overclaims what was verified. The parallel throw-conversion lane is explicitly out of scope except where conversion behavior determines whether silence is live.

## Snapshot and verification boundary

Primary bytes measured immediately before publication:

- File: `lib/actions/settlements.ts`
- SHA-256: `bc6c6cdfc02b0a40cb3452796503a388d2bef5c1bc0e2903ac02de7938366442`
- Size/shape: 148,174 bytes, 1,927 lines
- mtime: `2027-01-01 22:48:42.516029301 +0000`

**Concurrency disclosure.** The file changed during the census because the parallel throw-conversion lane is active. All primary-file citations below were re-read against the pinned post-mutation hash above. UI/schema/helper files are cited as adjacent evidence and are not pinned into the primary hash.

**Lexical census of the pinned bytes** (verified by direct scan): `redirect(` occurs 112 times; `throw new Error` 24 times; lexical `throw error` 0 times; catch clauses 10; chained promise `.catch` 1; `on conflict do nothing` 3; `continue;` 8. TypeScript `return` statements occur at lines 21, 24, 32, 37, 39, 585, 589-592, 600, 618, 634, 643, 652, 737, 795, and 1768 (line 1280 is prose containing the word and is not counted).

## Cross-file control facts used to classify silence

1. `withDbContext` begins a transaction at `lib/db.ts:52`, executes the callback at line 69, commits at line 70, and on error rolls back at line 73 and rethrows at line 74. Therefore an error inside a single callback does not leave that callback's writes half-committed; the live-silence question is not partial commits but whether a *successful commit* omitted work while still reporting success.
2. `redirectOnEnforcementError` in `lib/actions/enforcement-errors.ts:57-80` redirects for database enforcement errors (lines 62-78) and otherwise executes `throw error` at line 80. Verified fact: it has no ordinary return path. Inference: none of the settlement catch blocks that end in `await redirectOnEnforcementError(...)` can fall through to a success redirect merely because a non-enforcement error occurred.
3. Refusal keys are not silent even when no bespoke copy exists: `lib/refusal-narration.ts:9` defines generic copy, and lines 26-28 return keyed copy or that fallback. `components/refusal-banner.tsx` renders this through `refusalNarrationCopy`. Thus the silence axis here is false/insufficient positive evidence or omitted writes, not the total absence of error-page text.
4. Audit insertion is fail-closed: `lib/audit.ts:119-143` throws on insertion failure (and lines 83-95 do the same in the scoped path). A mutation cannot silently lose an audit row because audit failure itself aborts/rolls back the transaction. However, an audit row can still encode misleading counts because the application chooses what to hash.
5. Artifact uniqueness is real: migration `0222_pass_through_correction_governance.sql:206` constrains `(organization_id, charge_event_id, artifact_type, cycle_number)`, and lines 217-219 additionally enforce one classification-confirmation artifact per charge event. Consequently `on conflict do nothing` can genuinely suppress an insert rather than being dead syntax.
6. Protected-floor dispute terminality is database-enforced once reached: migration `0244_protected_floor_lifecycle_repair.sql:83-90` constrains transitions and makes final determination terminal. The application-side skip of a same-source transition therefore matters: it prevents the database trigger from adjudicating repeated/conflicting attempts.

## Byte-enumerated catch clauses and terminal classification

Primary-file catch sites in the pinned bytes:

| Catch | Lines | Verified behavior | Silence verdict |
|---|---:|---|---|
| createFreight outer catch | 65-68 | duplicate key redirects to keyed error; other errors go to `redirectOnEnforcementError` | terminal; no fallthrough |
| createSettlementDraft outer catch | 442-450 | legacy-provider and reconciliation messages redirect to keyed errors; then enforcement helper | terminal; no fallthrough |
| approveSettlement outer catch | 519-522 | step-up error keyed; then enforcement helper | terminal; no fallthrough |
| approveReconciliationException catch | 545-548 | same shape | terminal; no fallthrough |
| triageReconciliation catch | 572-575 | same shape | terminal; no fallthrough |
| reverseSettlement catch | 1200-1202 | enforcement helper only | terminal; no fallthrough |
| postSettlement inner chained `.catch` | 1738-1741 | allocation conflict keyed at 1739; enforcement helper at 1740 | terminal; no fallthrough |
| postSettlement outer catch | 1742-1745 | step-up keyed at 1743; enforcement helper at 1744 | terminal; no fallthrough |
| prepareNegativeBalanceWriteOff catch | 1800-1802 | enforcement helper only | terminal in current bytes; see latent hazard below |
| completeNegativeBalanceWriteOff catch | 1898-1901 | step-up keyed; then enforcement helper | terminal; no fallthrough |
| cancelNegativeBalanceWriteOff catch | 1923-1925 | enforcement helper only | terminal; no fallthrough |

**Census result:** zero proven live catch-and-fallthrough paths. This is verified control-flow fact for the pinned bytes, given `redirectOnEnforcementError`'s nonreturning implementation. The only near-species is a latent booby trap, not a live path: line 1803 redirects with `preparedId ?? negativeBalanceId` after the catch. Since `preparedId` is only assigned inside the try and enforcement helper cannot return, the fallback is currently unreachable. Inference/hazard: if a future edit makes the helper returnable, a failed preparation can emit a success-shaped key containing the input negative-balance id rather than a created write-off id.

## Byte-enumerated `continue` outcomes

All eight `continue;` sites in the pinned bytes:

| Line | Site | Classification |
|---:|---|---|
| 184 | skip fully consumed/waived/void installment during allocation consumption | intentional domain filter; no finding |
| 394 | skip direct-payment-elected continuation schedules in exit-forfeiture handling | intentional domain filter; no finding |
| 413 | skip non-positive projected credit before creating forfeiture line | intentional arithmetic filter; no finding |
| 880 | skip creating a reversal correction artifact if one already exists | idempotency-preserving reuse; artifact itself is evidence; low residual opacity but not a defect finding |
| 1174 | reversal skips cancellation of a deferral with no outstanding balance | economically correct no-op; not separately surfaced, low opacity |
| 1189 | reversal skips escrow correction if reversal evidence already exists | idempotency-preserving, but see Finding F6 |
| 1261 | void skips cancellation of a deferral with no outstanding balance | correct per-row no-op, but see Finding F7 because audit counts all originated rows |
| 1632 | skip ancillary recognition where neither commercial nor external compensation amount exists | intentional arithmetic filter; no finding |

## Byte-enumerated `on conflict do nothing` outcomes

Exactly three occurrences in the primary file:

1. lines 730-735 — pass-through reopening artifact insert; no returned rowcount or payload comparison. Finding F3.
2. lines 788-793 — classification-confirmation artifact insert; no returned rowcount or payload comparison. Finding F4.
3. lines 1057-1064 — ancillary reversal ledger-link insert-select; no returned rowcount or equality verification. Finding F5.

## Discarded-return census

No SQL `returning` clause in the pinned bytes is simply discarded. The 17 verified `returning` sites are at lines 59, 298, 306, 539, 566, 905, 973, 1044, 1277, 1397, 1460, 1637, 1685, 1794, 1857, 1892, and 1917. Their rows are consumed, checked, or used in audit/control flow. Exemplary fail-closed uses include line 542 checking a reconciliation exception update, line 569 checking open-reconciliation update, line 1895 checking write-off completion transition, and line 1920/1921 consuming cancellation transition output. Verified fact: discarded `returning` is not a live genus member in this file.

The discarded/no-checked-result species is instead concentrated in plain `insert ... on conflict do nothing` statements and conditional mutation bodies, enumerated above.

## Findings

### F1 — SEVERE: draft creation silently omits the source-reconciliation control when no legal entity row exists

**Verified facts.**

- `createSettlementDraft` updates the source freight rows at line 430.
- It queries for a legal entity at line 431.
- The reconciliation insert is gated entirely by `if (entity.rows[0])` at lines 432-438.
- There is no `else`, error redirect, exception reconciliation row, or audit branch for the missing-entity case.
- The draft audit is unconditional at line 439, and the success redirect reports the draft id at line 451.
- Approval later checks only whether open/exception reconciliation rows exist at lines 506-512; if no reconciliation row was ever created, this check cannot detect the omission.
- Posting hard-fails if the legal entity is still absent (`throw` at line 1391), but absence at posting is not guaranteed to be permanent. Inference: if an entity is created after draft/approval, posting can proceed without the original draft-source reconciliation artifact.

**Adjacent UI amplification.** The settlements page verifies only draft status for the `draft` key around lines 130-132, while the long success-copy line 217 says the draft was “created and reconciled to source freight.” Verified fact: the verification query does not verify existence of the reconciliation row.

**Classification.** Silenced control omission / false-positive keyed success. Severe because a control-plane reconciliation artifact can be absent while every user-facing and approval-path signal says the reconciliation gate is clean. Inference, not byte fact: exploitability depends on the legal-entity lifecycle; the code itself does not prove the missing-entity state is common.

### F2 — SEVERE: dispute-transition idempotency collapse can launder conflicting final outcomes into a success key

**Verified facts.**

- The source reference is `dispute-transition-${deferralId}-${targetStatus}` at line 1324. It omits both `disputeOutcome` and `reason`.
- Lines 1325-1328 look up an existing event by organization and that same source reference.
- All state-changing work — inserting the dispute event, updating the deferral, and the final-determination cancellation/write-off branch — is inside `if (!existing.rows[0])` at lines 1329-1361.
- The cancellation side effect for `not_contractor_caused` occurs inside that gate at lines 1338-1354.
- Audit is unconditional at line 1362, but `objectHash({ targetStatus, reason })` omits `disputeOutcome`.
- Success redirect is unconditional at line 1364.

**Why this is not ordinary idempotency.** A repeat with the same target status but a different outcome or reason never reaches the database state machine. Migration `0244` lines 83-90 would enforce terminality only for a real attempted state mutation; the application-level skip bypasses that adjudication. Example inference: after a first `finally_determined`/`contractor_caused` transition, a second `finally_determined`/`not_contractor_caused` submission has the same source reference, performs no cancellation/write-off work, and still emits audit plus success. The byte facts prove the skip and success; the example sequence is inference about how those bytes behave under conflicting operator input.

**Adjacent UI amplification.** Verification for `disputeTransition` checks only that *some* dispute event exists for the deferral (page lines 130-144), and line 217 copy says the transition “now governs recoupment eligibility.” Verified fact: the query does not tie the banner to this attempt's outcome or even this transition's source reference.

**Classification.** Silenced conflicting retry / terminality bypass / success laundering. Severe because outcome determines recoupment eligibility and cancellation/write-off side effects.

### F3 — HIGH: pass-through correction artifact conflict is swallowed without duplicate-vs-conflict classification

**Verified facts.** Lines 730-735 insert the pass-through reopening artifact with `on conflict do nothing`; no `returning`, rowcount, payload comparison, exception reconciliation, or audit branch records whether a row was inserted. The function nevertheless returns the new approval id at line 737 and redirects with a success-shaped `correctionApproval` key at line 739. Migration 0222 line 206 makes conflicts possible through a real uniqueness constraint.

**Inference, explicitly marked.** An exact retry may be benign idempotency, but a distinct lifecycle approval colliding with the same artifact coordinates is not distinguishable from an exact retry by these bytes. Because no payload comparison exists, the code cannot know which case occurred.

**Classification.** Discarded mutation outcome. High rather than severe because the approval event itself is written and an existing artifact may still satisfy the evidence intent; however, the new approval may remain unbound to the artifact it supposedly approved.

### F4 — HIGH: classification-confirmation artifact conflict is swallowed the same way

**Verified facts.** Lines 788-793 insert the classification-confirmation artifact with `on conflict do nothing` and no verification. Line 795 returns the approval id; line 797 redirects with the success-shaped `classificationConfirmation` key. Migration 0222 lines 217-219 enforce one classification-confirmation artifact per charge event, proving conflict reachability.

**Classification.** Discarded mutation outcome / unclassified duplicate-vs-conflict. High for the same reasons as F3. Inference: exact retries may be harmless, but divergent confirmation payloads cannot be distinguished.

### F5 — MEDIUM: ancillary reversal ledger-link conflict is swallowed without equality verification

**Verified facts.** Lines 1057-1064 insert `reversal_journal_entry` links using insert-select with `on conflict do nothing`; no result is checked and no existing-row equality comparison is made. Migration `0215_ancillary_charge_ledger_links.sql:28` constrains `(organization_id, charge_event_id, link_type, cycle_number)`. Migration 0215 validates reversal-link lineage, but validation does not prove that a suppressed insert referred to the same reversal journal entry as the pre-existing link.

**Inference.** If a valid link already exists, reversal evidence may already be sufficient; the operation is not necessarily wrong. The defect is narrower: the reversal can commit and report success without proving that the selected `recognitionReversalEntryId` is actually linked for every charge cycle.

**Classification.** Discarded mutation outcome / lineage opacity. Medium.

### F6 — MEDIUM: reversal escrow-correction skip is invisible to audit and operator truth

**Verified facts.** Line 1188 queries for existing escrow reversal correction evidence; line 1189 does `continue` if present. The later audit at line 1198 hashes only `reversalJournalEntryId`, `paymentReversals`, and `reason`; it does not count or identify inserted versus reused/skipped escrow corrections. The reversal success key therefore cannot distinguish “correction inserted now” from “pre-existing evidence reused” or “no correction row written.”

**Inference.** Reuse may be intentional idempotency and is not treated as severe. But without count/identity texture, reviewers cannot reconstruct whether this reversal added evidence or merely observed prior evidence.

**Classification.** Void/no-op outcome with insufficient keyed or audit texture. Medium.

### F7 — MEDIUM: void audit count conflates originated deferrals with deferrals actually cancelled by this void

**Verified facts.** In void handling, lines 1260-1261 skip a deferral whose outstanding balance is zero (`continue`). Yet the audit at line 1302 hashes `cancelledDeferrals: originatedDeferrals.rows.length`, counting all originated rows rather than only rows for which cancellation work executed. Verified fact: the count can exceed the number of cancellation operations performed in this invocation.

**Classification.** Misleading audit cardinality, not missing audit insertion. Medium. Inference: already-closed deferrals may be economically correct to skip, but the label `cancelledDeferrals` falsely attributes the cancellation to this void event.

### F8 — LOW/LATENT: write-off preparation fallback success key is unreachable today but fragile

**Verified facts.** Catch at lines 1800-1802 ends in nonreturning `redirectOnEnforcementError`; line 1803 then redirects with `writeOffPrepared=${preparedId ?? negativeBalanceId}`. Since the helper cannot return, the null-coalescing fallback is unreachable in the pinned bytes. No live defect is claimed.

**Inference.** If future refactoring makes the helper returnable or removes the throw, a failed preparation can emit a success-shaped key containing an input id rather than a created prepared write-off id. This is a refactoring booby trap, not a live silence path.

## Exonerations and non-findings

1. **No live catch-and-fallthrough.** Every primary catch chain terminates in keyed redirect, a nonreturning enforcement helper, or rethrow. See the catch table and `enforcement-errors.ts:57-80`.
2. **No discarded SQL `returning` rows.** All 17 returning clauses are consumed or checked. Fail-closed rowcount patterns at lines 542, 569, 1895, and 1920 are positive examples.
3. **No silent audit loss.** Audit insertion errors throw (`lib/audit.ts:119-143`), so the transaction cannot commit while claiming an audit write that failed. The defects here are semantic/counting defects, not swallowed insertion failures.
4. **No truly unkeyed UI refusal.** Even unmapped error keys render generic copy through `refusal-narration.ts:9,26-28`. The severity in this lane comes from affirmative success texture or omitted evidence, not bare blank refusals.
5. **Benign domain-filter continues.** Lines 184, 394, 413, and 1632 are selection logic, not swallowed mutations. Line 880 is idempotent artifact reuse; line 1174 is economically correct when no outstanding balance remains.
6. **Transaction rollback exists.** `lib/db.ts:72-74` prevents partially committed callback writes when an exception escapes. This materially lowers severity for ordinary thrown/digest failures, but it does not rescue committed transactions that omit conditional side effects while returning success.

## Residual digest context (orthogonal lane boundary)

Twenty-four `throw new Error` sites remain in the pinned bytes at lines 165, 172, 312, 317, 320, 488, 503, 584, 935, 970, 986, 1391, 1409, 1413, 1452, 1457, 1479, 1501, 1503, 1532, 1680, 1705, 1833, and 1854. These are digest-capable rather than silent: they abort and roll back, but can surface as redacted digests depending on the enclosing catch. Their conversion belongs to the parallel lane; they are recorded only to distinguish digest texture from live silence.

## Verdict

The live-silence genus is real but concentrated. The strongest species are not catch fallthroughs — there are none in the pinned bytes — but *committed omissions*: conditional side effects skipped while unconditional audit and success redirects proceed. Two severe species stand out: draft creation can omit the source-reconciliation control entirely while approval treats absence as cleanliness, and dispute transitions can collapse conflicting repeated outcomes into a no-op while still emitting success. High/medium species cluster around unchecked `on conflict do nothing` evidence writes and audit counts that fail to distinguish inserted, reused, skipped, and conflicting outcomes. The remedial direction is not more generic error copy; it is occurrence-honest mutation evidence: return and classify conflict rows, bind success keys to the exact artifact/outcome created or reused, audit per-species counts (`inserted`, `reused`, `skipped`, `conflicting`), and make false-positive success verification query the same machine-readable lineage the action claims to have written.
