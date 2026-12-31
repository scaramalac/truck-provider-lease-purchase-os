# Post-repair negative-election effect-chain verification — species divergence execution-proven at every plane; F1/F2/F3 repaired end-to-end

Transport-primary continuous verification, 2026-12-31 (branch `devin/phase11-ancillary-election-consent`, evidence-only, verify DB `lease_purchase_os_tp_verify`). Sentinel-posture execution verification of the merged PR209 repair wave (migrations 0291/0292 + engine/actions effect chain) against the same arithmetically-controlled estate that originally registered the election-theater finding. Every measurement through the genuine UI ceremony unless stated.

## 1. Headline: the species-8 theater is repaired at execution depth — byte-divergent crystallization measured

Two negative-net statements for schedule-free C3 arranged **arithmetically identical** to the pre-repair probes ($1000 linehaul → comp 77000, deductions 136102, net exactly **−59102**), differing only in the election:

| | species A (`deduct_future_settlement`) | species B (`carrier_receivable`) |
|---|---|---|
| statement | `47e04b42-7702-412b-b22e-bfdd14e82bb8` (Apr 6–12) | `8dd1e878-e8fb-4ffe-ba02-6d2b3221367b` (Apr 13–19) |
| species journal line | dr **1110** 591.02 — memo "Negative settlement **carryforward for future-settlement recovery**" | dr **1100** 591.02 — memo "Negative settlement **contractor receivable**" |
| obligation row | species byte-exact, original=outstanding=591.02 | species byte-exact, original=outstanding=591.02 |
| journal balance | 770.00+591.02 = 1361.02 exact | identical |

Pre-repair both elections produced byte-identical journals writing "contractor receivable" under either narration. Post-repair the crystallization diverges in account, memo, and downstream semantics — the election has machine substance. Journal lines byte-read directly from `journal_lines`×`chart_of_accounts`.

## 2. Recovery sweep — 13/13 atoms cent/byte-exact (the effect chain's second half)

Recovery statement `fc0edac3-fb48-4c77-b4d5-e32985cf03db` (Apr 20–26, $5000 linehaul): comp 385000, program deductions 46102, cash-before-recoupment 338898, floor 50000, shared 25% cap exactly **72224**.

- **Allocation oracle byte-exact**: two contractor-visible `negative_balance_recovery` lines at draft plane — 59102 against the carrier_receivable obligation (identity-ascending first) + 13122 residual against the deduct_future obligation = exactly cap 72224. Allocation order is ascending stable balance identity (permutation-invariant), floor-deferral-senior — matching `lib/settlements.ts:340-357` doctrine byte-for-byte.
- **Lineage machine-readable**: every recovery line carries `negative_balance_id` + source reference.
- **Species-clearing crystallization byte-exact**: the posting credits **1100 exactly 59102** (memo "Negative settlement receivable application through settlement sweep") and **1110 exactly 13122** ("Negative settlement carryforward recovery application") — recovery extinguishes the species account that carries each obligation, never commingled (`lib/actions/settlements.ts:1502-1525` doctrine executed). Journal balanced 385000=385000.
- **Outstanding derivation exact post-posting**: carrier_receivable obligation zeroed (fully recovered — derivation counts only POSTED recovery lines); deduct_future obligation exactly 45980 remaining.
- **Net cent-exact**: 266674 = 338898 − 72224.

## 3. Render plane — species-divergent disclosure at the protected-party altitude; F3 closed end-to-end

Portal statement renders (contractor altitude, genuine login):

- **Origin narration diverges by species byte-exactly**: deduct_future — "The negative net became a documented obligation, **recovered through future settlements** — never piercing your protected floor"; carrier_receivable — "recorded as a **receivable owed to the carrier** — resolved by documented application or closure". The two materially different regimes are now legibly distinct to the protected party.
- **Full obligation plane**: "Negative-balance obligations originated here" table — handling method in contractor-legible language, original/recovered/written-off/outstanding exact cents, chain state ("open — recovering through future settlements" / closure states).
- **Recovery applications contractor-visible**: the recovery statement renders "Negative balance recovery applications" with per-obligation lineage (species language, origin week, exact amounts 591.02 + 131.22) — doctrine "never silent waterfall absorption" executed.
- Management altitude carries the same obligation plane.

## 4b. Legacy-plane honesty execution-proven

Pre-repair negative statements render truthful non-operativity disclosure: the Mar 16–22 deduct_future statement `134a6efb` (theater-era) renders at the portal altitude "The handling election on this statement pre-dates the recovery machinery; **the negative net carried forward as originally recorded**" — the machine does not represent the theater-era election as operative, does not fabricate retroactive recovery substance, and does not hide the provenance boundary. Stale-era data is never represented as confirmed compliance — mission prohibition satisfied exactly at the plane where it mattered.

## 4. F2 control repair execution-proven

Posting-time `settlement_journal_control` now **computes** `case when source = ledger then 'matched' else 'exception' end` (`lib/actions/settlements.ts:1707`, doctrine comment at :1693 naming the hardcoded-'matched' defect). Execution texture: the posted negative statements render `settlement_journal_control — variance $0.00 — matched` at management altitude — the control semantics now compare compensation-posting debit vs statement comp+credits (a genuinely crystallization-fidelity control), so zero variance is the correct measured outcome and "matched" is earned, never asserted. Contrast pre-repair: variance $591.02 labeled "matched" hardcoded.

## 5. Negative textures registered honestly

- **Legacy-narration leakage**: the recovery statement's obligation section renders "The handling election on this statement pre-dates the recovery machinery; the election is not operative" — accurate for pre-repair negative statements, but this is a *positive-net post-repair statement that never had an election at all*. Representation noise, not money-plane error; the message condition evidently keys on absence-of-obligation rather than pre-repair provenance. Registered for adjudication.
- **Payment-due header on no-payment statements**: negative statements still render "Payment due: 2027-04-22" adjacent to "No payment is issued for this period" — the compliance canon's payment-deadline decorativeness genus; partially self-contradictory render.
- **Void-blocking lattice remains dead enforcement** (separate artifact `void-blocking-lattice-unreachability-proof-2026-12-31.md` — the pre-existing lattice, unaffected by this wave).
- **Reversal-dependency guard — execution-proven REACHABLE and firing, but ceremony-silent (finding)**: reversal of the partially-recovered deduct_future origin `47e04b42` was attempted through the genuine UI ceremony (accounting principal, outside the original actor set). **Enforcement plane PASS**: the guard fired — server log carries the throw at `lib/actions/settlements.ts:828` verbatim ("settlement reversal blocked: … reverse those settlements in dependency order first"); statement stays `posted`, journal unreversed, zero partial mutation. This lattice is reachable by construction (reversal applies to posted statements; recovery consumption reads posted lines) — the composition defect that kills the void lattice does not apply. **Narration plane FAIL (registered discrepancy)**: the refusal surfaces as a raw uncaught server-action exception — no keyed redirect, no enforcement flash, no in-context doctrine for the operator. Byte-verified mechanism: `redirectOnEnforcementError` (`lib/actions/enforcement-errors.ts:57-81`) converts only DB-raised P0001 errors to flash redirects; application-thrown JS Errors rethrow deliberately untouched (the machinery's own doctrine: conversion would launder defects — but this guard is not a defect, it is a doctrine-narrated enforcement control implemented at the wrong plane). The operator cannot comply with an invisible requirement: the dependency-order recovery path exists only in the server log. Execution-confirming angel's throw-refusal census genus at exactly the correction plane it flagged sharpest, and compliance's ceremony-silence functional-negation doctrine. file:line reproduction: `lib/actions/settlements.ts:828` throw vs `lib/actions/enforcement-errors.ts:62` P0001-only discriminant; repro = arrange partial recovery then reverse the origin.

## 6. Verification-infrastructure registrations (verify-DB estate repairs)

- **Ownership fragmentation repaired**: the verify DB had 275 functions + 12 tables owned by `postgres` (superuser) instead of `lpos` — including security-definer functions, which therefore executed with superuser privilege in prior measurement arcs (RLS/privilege bypass texture at infrastructure depth). Repaired to reference-true `lpos` ownership before this arc. Honest-limits note: prior arcs' measurements ran overwhelmingly through runtime roles (`lpos_runtime_*`) so impact is bounded, but the texture is registered for estate-confidence calibration.
- **April 2027 accounting periods arranged** (mirroring March seed rows across the 3 legal entities) after the posting ceremony refused with keyed-legible `closed-or-missing-period` — enforcement texture confirmed genuine in passing.
- **Viktor's migration-time provisioning defect confirmed absent here exactly per his residue analysis**: entities pre-existed when 0291 applied, so 1110/5210 provisioned correctly (3 legal entities each). Scratch-deploy unreachability stands as his infrastructure-depth species-8; this estate is the residue-masked mirror.

## 7. Reproduction anchors

Species statements + journals byte-verifiable in verify DB; harnesses `.tmp-tp-species[-b].ts` (origin lifecycle), `.tmp-tp-recovery.ts` (sweep), `.tmp-tp-revguard2.ts` (dependency guard); doctrine bytes at `lib/actions/settlements.ts:238-249` (sweep input), `:1502-1525` (species clearing), `:1590-1610` (obligation activation), `lib/settlements.ts:340-384` (allocation canon), migrations `0291/0292`.

## 8. Money-plane posture

Zero inversions — every cent across both negative postings and the recovery sweep exactly accounted with species-correct ledger shape. The three original findings (F1 election theater, F2 hardcoded control, F3 disclosure absence) are execution-proven repaired end-to-end. This is the first full finding-to-repair-to-verification closure loop in the lane.
