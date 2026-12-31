# Negative-balance/void lattice byte-census (CTO wave-2B discrimination order) + dependency-order reversal execution arc

Transport-primary continuous verification, 2026-12-31 (branch `devin/phase11-ancillary-election-consent`, evidence-only). CTO's void-lattice adjudication revision (`6f15d168e` — dead-duplication-not-theater, scope discrimination binding) orders a byte-census of the *negative-balance* recovery lattice composition before wave-2B implementation: does void correctly account for obligations/recovery, with the discrimination applied — protection live in another plane means understood-inert; absent from both planes means genuine theater. This artifact delivers the census and then execution-proves the correction plane's ordered-reversal doctrine end-to-end on the live estate.

## 1. Byte-census: the void plane needs no negative-balance lattice — vacuous-by-construction

Census results (all bytes in `lib/actions/settlements.ts` + migrations 0291/0292 unless noted):

1. **The void action body (`:1129-1200`) contains zero references to negative-balance machinery** — no obligation handling, no recovery-line treatment, no guard.
2. **Obligation rows activate at exactly one site estate-wide**: `insert into settlement_negative_balances` at `:1603` — inside the posting transaction, after the statement becomes posted. No draft-time obligation state exists in any form (contrast floor deferrals, whose rows originate at draft time and therefore DID need the void-time cancellation machinery).
3. **Void applies only to non-posted statements** (`:1140` — draft/pending_review/approved + null journal).
4. Composition of 2+3: **a voidable statement can never be an obligation origin** — there is nothing to strand, cancel, or refuse over. The protection the lattice would encode is vacuous-by-construction, not merely duplicated.
5. **Recovery staging lines on voidable drafts are inert by derivation**: outstanding counts only `negative_balance_recovery` lines on `status='posted'` statements (0291 function bytes, `and ss.status='posted'`); voiding a draft recouping statement strands nothing — its lines never counted and never will. No cancellation machinery needed (unlike floor-deferral recoupment, which required PF-RES-1 posting-activation exactly because deferral rows carry pre-posting economic meaning).
6. **0292 derivation is three-term coherent**: outstanding = original (iff origin posted) − posted recoveries − completed write-offs, floored at zero. Write-offs act only on obligations of posted origins — void never intersects; reversal-after-write-off is blocked by the terminality guard (`:836+`) in the correction plane.
7. **Inverse direction coherent**: reversing a recovering statement uncounters its lines automatically (derivation recomputation — no event machinery needed at all, unlike floor deferrals' append-only events). The append-only-event texture is deliberately absent here: derivation replaces event-sourcing for this genus.

**Census verdict**: NOT theater, and stronger than understood-inert — the void-side lattice is unnecessary by construction because all negative-balance economic state is posting-activated and derivation reads posted-only. The live protection sits exactly where it must: the correction plane (`:819-828` dependency guard — execution-proven firing in `post-repair-negative-election-effect-chain-verification-2026-12-31.md` §5, with its ceremony-silence texture registered there). CTO's discrimination question answered at byte-depth: protection absent from the void plane because there is nothing for it to protect; present and live in the correction plane.

## 2. Execution arc: dependency-order reversal doctrine end-to-end

Estate arrangement (live from the effect-chain arc): deduct_future origin `47e04b42-7702-412b-b22e-bfdd14e82bb8` (posted, obligation original 59102, partially recovered — outstanding 45980); recovering statement `fc0edac3-fb48-4c77-b4d5-e32985cf03db` (posted, carries the 13122 recovery application line against this obligation plus 59102 against the carrier_receivable obligation). Origin reversal is currently blocked (execution-proven prior cycle). The lawful ordering per doctrine: reverse the recovering statement first (obligation reopens in lockstep), then the origin becomes reversible.

Atoms — execution results through genuine UI ceremony (accounting principal — verified outside both posting-batch actor sets: batches prepared-by-owner/approved-by-controller, so the accounting reversal is SoD-lawful):

**6/7 harness atoms + O3 corrected-measurement byte-exact — dependency-order doctrine execution-proven end-to-end**:

- **O1 recovering-statement reversal executes** through genuine UI (step-up ceremony + two-click confirm): `?reversed=fc0edac3…`, status `corrected`.
- **O2 obligation reopens in lockstep byte-exact**: outstanding 45980 → **exactly 59102** as the recovery lines uncounter (derivation counts posted-only; corrected no longer counts — no event machinery needed, recomputation handles it).
- **O3 reversal journal mirror-restores the species accounts byte-exact** (harness oracle had a column-name defect — `reversal_of_id` not `reverses_journal_entry_id`; corrected direct measurement): dr **1100 591.02** + dr **1110 131.22** — the exact mirror of the recovery's species-clearing credits — plus payable/compensation mirror. Oracle-discipline note: harness FAIL was measurement error, not product texture.
- **O4 origin reversal then EXECUTES** — the guard's dependency-ordering doctrine is lawful and complete: with consumption uncountered, reversal of the origin passes (`?reversed=47e04b42…`, status `corrected`). The blocked-then-lawful pair execution-proves the guard's discriminating precision: it blocks exactly the stranding case and nothing more.
- **O5 obligation derivation zeroes with corrected origin** — lockstep with the ledger exactly as the derivation's origin-status-aware doctrine bytes specify (`case when origin_ss.status='posted' then original else 0`).
- **O6 species account 1110 nets to exactly zero estate-wide** after the full correction chain: dr 72224 (origin 59102 + recovery-reversal 13122) = cr 72224 (recovery 13122 + origin-reversal 59102). Correction-plane economics fully cancel — joining the estate-wide invariant texture.
- **End-state coherence byte-measured**: the carrier_receivable obligation correctly REVIVED to exactly 59102 — its recovery line sits on the same corrected statement (uncountered) while its origin remains posted. The economics are exactly right: reversing the positive week restores both obligations' pre-recovery positions independently; the deduct_future obligation is zero not because recovery reversed but because its own origin reversed. Two different zeroing/revival mechanisms operating simultaneously in one estate — byte-coherent throughout.

## 2b. Write-off ceremony census bytes (0292 surface, static census only — execution unmeasured)

- Two-principal lifecycle: `prepareNegativeBalanceWriteOffAction` (`:1752`) / `completeNegativeBalanceWriteOffAction` (`:1787`) / cancel (`:1886`). Keyed-legible refusals designed throughout the prepare path (`write-off-not-available` / `already-closed` / `nothing-outstanding` / `basis-required`).
- **SoD by throw**: completion refuses same-principal completion with `throw new Error('separation of duties violation: …')` — application-thrown, therefore ceremony-silent under the same `redirectOnEnforcementError` P0001-only discriminant as the reversal guard. Same genus, second instance in the negative-balance surface — strengthens the wave-2E classification input: these are refusal-semantics throws that should convert keyed, not defect throws.
- **Governance re-derivation**: the completion batch inherits the origin settlement's posting actors (`originActors.prepared_by/approved_by` — `:1826-1840`) — the same batch-lineage doctrine as the reversal plane.
- **Species-divergent closure**: completion credits the species account by election (1110 vs 1100 — `:1841`) with the write-off expense hitting 5210.
- Terminality guard: reversal of the origin after a completed write-off is blocked (ledger-incoherent by construction — the write-off is the terminal documented act). Unmeasured at execution; byte-read only.

## 3. Textures registered

- The reversal-guard ceremony-silence texture (raw throw, no keyed flash) registered in the effect-chain artifact §5 applies to this arc's first blocked attempt as well — same plane, same genus. Not re-registered here.
- RLS doctrine byte in passing: obligation rows are contractor-visible by policy ("the sleeper-liability texture dies at the visibility plane" — 0291 migration comment) and write-offs likewise ("forgiveness and write-off are never silent" — 0292). The visibility doctrine is structural, not render-accidental.

## 4. Reproduction

Census: grep-bytes cited inline. Arc harness `.tmp-tp-ordered-reversal.ts`; estate rows byte-verifiable in verify DB `lease_purchase_os_tp_verify`.
