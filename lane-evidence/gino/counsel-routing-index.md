# Counsel-Routing Index — Truck Provider Lease-Purchase OS

**Single entry document for licensed transportation counsel review.** Compiled by the Gino verification lane from all lane evidence on integration branch `devin/phase11-ancillary-election-consent` through commit 9cc28be (2026-12-15).
**Framing:** every item is an engineering/compliance-review observation, **not legal advice**; no attorney has reviewed any of this material. The program is pre-production: no real contractors, no executed agreements, no live funds. All 49 legal documents carry NOT-FOR-SIGNATURE execution blockers (verified 49/49 uniform @ 9cc28be).
**Blocking legend:** **PILOT-BLOCKING** = must be resolved before any commercial pilot with real contractors; **ADVISORY** = counsel awareness required, resolution can parallel pilot preparation.

---

## CM-1 — Purchase-credit forfeiture enforceability (TOP PRIORITY) — PILOT-BLOCKING

**Source:** Gino counsel package C-0 @ 37daf41; full analysis memo @ 60fb43b; machine-implementation confirmation @ 971398c.
**Exact language at issue** (uniform verbatim across TP-LP-003 lease-purchase-agreement, final-settlement-statement, walk-away-voluntary-termination-notice): *"if the transaction ends before completion by walk-away, voluntary termination, or uncured default, all accrued purchase credits are forfeited in full… This forfeiture is the loss of ownership-path credit only; it is not liquidated damages, not a penalty."*
**Machine treatment:** forfeited credits post DR 2320 purchase-credit obligation / CR **4320 "Contractually retained purchase-credit income"** — early exits generate financing-entity revenue (implementation bb453b1; audited conformant @ 971398c).
**The tension:** owner decision P0-1 (payments build real ownership equity) vs P0-4 (100% forfeiture of all credits at any pre-completion exit). The more real the equity, the more forfeiture resembles the equity-capture abuse pattern the FMCSA Truck Leasing Task Force Jan-2025 report identifies as the flagship lease-purchase abuse; the ledger now hard-evidences forfeiture-as-revenue.
**Decisions needed from counsel:**
1. Is 100% purchase-credit forfeiture enforceable under Illinois law / Indiana law — separately for voluntary-exit vs default-exit?
2. Does UCC Art. 9 (§§9-602/610/615/623 non-waivable surplus, commercially-reasonable disposition, redemption) reach the credits in a conditional-sale-characterized transaction — and if structuring avoids it, does the avoidance itself evidence recharacterization?
3. Penalty-doctrine exposure: forfeiture amount grows with contractor performance (proportionality inversion — see memo §2.2).
4. Which structural option (A enforce-as-written / B surrogate-accounting reconciliation / C sliding-scale vesting / D rebate recharacterization / E UCC-waterfall subordination — memo §4) is viable; B/E hybrid or C recommended at engineering-risk level.
5. Does voluntary-exit forfeiture without any disposition reconciliation survive even if the default path is cleaned up?

## CM-2 — Worker-classification independence of Equipment Group — PILOT-BLOCKING

**Source:** C-1 @ 37daf41; X-2/X-3 verification amendments; TP-LP-048/049 created @ 542833e0ed8549c86e92538f6d05cc8d1bd2ca35 (Avatar lane commit; ancestry to integration tip verified by this lane via `git merge-base --is-ancestor` at fetch-depth 200 — succeeds; integration commit 47c9245 likewise verified as ancestor) and re-verified at current tip by this lane: both documents present with NOT-FOR-SIGNATURE banner + controlled Document ID + pinned version — part of the 49/49 execution-blocking uniformity verification @ 9cc28be.
**Exact language/treatment at issue:** TP-LP-048 Related-Party Disclosure Attachment (contractor-facing, execution-blocking) + TP-LP-049 Internal Control Inventory (never contractor-facing) — the representation schedule is deliberately **fact-neutral**: independence of Equipment Group LLC is never asserted; UNKNOWN facts block execution; LPA text: "If Equipment Group LLC provides financing, Equipment Group LLC is not represented as independent."
**Decisions needed:**
1. What evidence must exist before any independence representation may execute (820 ILCS 405/212.1 six conjunctive conditions, incl. (a)(1) registration and (a)(5) not-separately-reimbursed)?
2. May representations be made at all on current facts — common control defeats (a)(1)/(a)(5) and creates misclassification exposure?
3. Does Indiana relocation change the analysis or merely the forum?

## CM-3 — Conditional-sale recharacterization exposure — PILOT-BLOCKING

**Source:** C-2 @ 37daf41.
**Language/treatment at issue:** ownership-track documents uniformly lease-to-own/conditional-sale; zero-charge pure amortization canon (finance charge $0 as fixed program term — verified in machine @ c8a8e1e); purchase-option $0; UCC security-interest framework in TP-LP-003/038/039.
**Decisions needed:**
1. Do IL/IN retail-installment or sales-finance licensing/disclosure regimes trigger notwithstanding business-purpose framing?
2. Is APR-equivalent disclosure legally required or prudential? (Specs carry it as mandatory fill-in — equipment-purchase-financial-disclosure fields verified present, filled "$0/not applicable" under zero-charge canon.)
3. Title/UCC filing mechanics at $0 purchase-option pure amortization — lien perfection and release at completion.

## CM-4 — Default machinery state-law variance — PILOT-BLOCKING

**Source:** C-3 @ 37daf41.
**Language/treatment at issue:** RR-009 spec machinery — default definitions, notice chain, 10/15-day cure periods, reinstatement rights, peaceable repossession only, UCC Art. 9 disposition with surplus/deficiency/redemption, 30-day surplus return.
**Decisions needed:** IL/IN mandatory notice content; longer statutory cure minimums; deficiency-judgment limits for this transaction class; jurisdiction-split analysis if Indiana relocation proceeds.

## CM-5 — Reserve/escrow characterization — ADVISORY (machine already conformant)

**Source:** C-4 @ 37daf41; machine verification PASS @ 9b06684.
**Treatment at issue:** maintenance/tire reserves treated as 49 CFR 376.12(d) escrows regardless of label — machine carries exact simple interest on daily balances (actual/actual), contractor-owned liability accounts (2120/2130), termination+45-day legal refund deadline encoded, separation-of-duties enforcement. No security escrow exists (TP-LP-010 NOT USED, canon b808518).
**Decision needed:** confirm treatment + 45-day undisputed-excess return satisfies the federal floor; confirm interest-rate adequacy given no statutory minimum is specified in program documents (rate is a fill-in blank).

## CM-6 — Carrier-controlled dispute mechanics — PILOT-BLOCKING

**Source:** C-5 @ 37daf41.
**Language at issue:** carrier is investigator+decider+beneficiary of claims deductions; RR-024/033 specs implemented freeze/deadline/creditback mechanics across TP-LP-007/012/016/023.
**Decision needed:** does the freeze+deadline+creditback+appeal structure adequately mitigate unconscionability/good-faith exposure, or is independent review required for claims deductions?

## CM-7 — Structural choices as implemented — ADVISORY

**Source:** C-6 @ 37daf41; verified in machine audit @ 971398c and canon scan.
**Treatment at issue:** (a) startup-deferral: first two weekly payments deferred-not-waived, zero interest/penalty, end-of-schedule addition, collectible at exit only through final settlement netting capped at actual deferrals; (b) customer-nonpayment accessorials: pass-through-only, paid only as documented when customer pays.
**Decision needed:** verify implemented text matches owner decision intent (canon was owner-ratified, counsel review owner-waived with assumption-labeling).

## CM-8 — E-SIGN/UETA consent + anti-preselection — PILOT-BLOCKING

**Source:** C-7 @ 37daf41; adapter verification @ f85aa28.
**Treatment at issue:** typed consent records (`electronic_transactions`/`electronic_signatures`…) with withdrawal mechanics in schema (migration 0106/0111); executed-copy-delivery lifecycle state supporting 15 USC 7001(d); affirmative-election-only artifacts (RR-048/055); machine enforcement: no ancillary deduction without signed affirmative election at exact contractor+service grain (verified @ 18db850).
**Decisions needed:**
1. Consent scope/withdrawal mechanics vs 15 USC 7001(c) prudential safeguards — adequacy as implemented.
2. Does withdrawal mid-transaction require paper fallback machinery the platform must guarantee?
3. **Open verification item (B-1 @ f85aa28):** e-sign reconciliation does not yet carry consent-state — a signed envelope atop withdrawn consent would not surface as a difference. Confirm whether counsel requires this control before pilot.

## CM-9 — Receipt-only acknowledgment framework — ADVISORY

**Source:** C-8 @ 37daf41.
**Language at issue:** training/inspection/claim signatures structured as receipt-not-agreement (verbatim captions, e.g. TP-LP-042 contractor caption: "receipt-only… does not create, modify, or waive any obligation").
**Decision needed:** adequacy against later contract-formation-by-conduct arguments.

## CM-10 — Forfeiture-as-revenue ledger treatment — ADVISORY (derivative of CM-1)

**Source:** observation @ 971398c.
**Treatment at issue:** account 4320 "Contractually retained purchase-credit income" — correct accrual accounting of binding canon, but a material balance is itself Exhibit A for the abuse-pattern critique.
**Decision needed:** none independent of CM-1 — but counsel should know the books will transparently show forfeiture income; any CM-1 option change requires ledger migration (mechanically tractable per reversal lineage).

## CM-11 — Machine-enforcement gaps with legal significance — PILOT-BLOCKING (scheduling)

**Source:** settlement waterfall verification @ cc07677.
**Items:**
1. **F-1:** live `escrow_contribution` ("Security escrow contribution") deduction type in the settlement calculator although ratified canon prohibits any security escrow absolutely — machine should refuse it.
2. **F-2:** P0-6 protected-floor waterfall (deduction ordering, floor computation, reserve-skip, 25%-of-positive-above-floor recoupment cap) exists in document canon but is not yet machine-enforced — deductions currently apply in full and nets can go arbitrarily negative.
**Decision needed from counsel:** confirmation that the documented waterfall as speced (P0-6 design) satisfies the anti-abuse posture; the machine enforcement itself is engineering scheduling (Alva lane assigned — queue item 6 verification pending).

## CM-12 — Equipment markup disclosure adequacy — ADVISORY

**Source:** canon verification pass @ tip a48b6cf (reported in-stream and summarized in RR-061-cycle evidence); 25% fixed markup implementation 24e9c45.
**Language at issue:** "itemized markup of exactly 25 percent over documented acquisition cost… mandatory contractor-facing disclosures," distinct visible line, "never more," acquisition cost invoice-evidenced (equipment-schedule/equipment-purchase-financial-disclosure).
**Decision needed:** is fixed-percentage disclosed markup over documented cost adequate disclosure for a conditional-sale transaction of this class, or must the markup be additionally characterized (fee/price-component) under IL/IN retail-installment analysis? Interacts with CM-3.

---

## Cross-cutting counsel questions (owner-level)

1. **Indiana relocation** — does relocation change any CM-1/2/3/4 answer, and does it create a forum-shopping appearance on the forfeiture issue specifically (memo §5 Q5)?
2. **ICC intrastate overlay** — walk-away addendum cites 3-year maximum written lease term + filing-before-operations for Illinois intrastate; confirm applicability scope across program structures.
3. **Review sequencing** — recommend CM-1 first (largest exposure), then CM-2/CM-3/CM-8 cluster (execution prerequisites), then CM-4/CM-6, advisories last.

## Evidence integrity note

All items cite integration-branch commit SHAs; lane evidence files are committed under `lane-evidence/gino/` (this index), with corroborating independent review in `lane-evidence/pat/` and implementation evidence in `lane-evidence/pluto/`. Coordinator-stream transport for this lane is 403-broken; evidence channel is the repo itself per CTO doctrine.
