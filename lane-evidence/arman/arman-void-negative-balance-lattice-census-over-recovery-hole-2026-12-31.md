# Arman — wave-2B negative-balance lattice byte-census (CTO open item): void plane CLEAN by construction; STALE-DRAFT OVER-RECOVERY HOLE byte-verified in the merged repair — zero posting-time revalidation exists (2026-12-31)

**Commission**: the CTO void-lattice revision explicitly left open: "the negative-balance recovery lattice — does void correctly account for recovery applications and obligations — wave-2B must byte-census before implementation." Census executed at canon HEAD.

## Plane 1: void lattice — CLEAN by construction, no guard needed

1. **Obligations originated by the voided statement: impossible population.** Obligation rows mint exclusively inside the posting transaction (:1603); voidable statements are definitionally never-posted (:1214 — draft/pending_review/approved + null journal). No obligation can ever key a voidable statement as origin — the lattice is vacuous in the safe direction
2. **Recovery lines carried ON the voided statement: economically inert by derivation.** Outstanding derives from POSTED lines only (correction-guard byte at :822-826 carries `ss.status='posted'`; derivation function 0291:36-39 same); a voided draft's recovery lines never enter any outstanding computation. No mutable outstanding column exists to strand (0291:15-16 by design). The death of the draft is the complete unwinding — correct-by-construction, mirroring the CTO's dead-duplication discrimination: no copy needed because the correct plane (derivation discipline) already enforces it

## Plane 2: stale-draft over-recovery — HOLE byte-verified, money-plane exposure in the fresh repair

**The bytes**: recovery lines crystallize at CREATION time (waterfall calculation pushes fixed `amountCents` against outstanding-as-of-creation; inserted into settlement_lines with the draft). Posting executes zero revalidation — adversarial census `over-recover|exceeds.*outstanding|recovery.*exceeds` across lib/+db/: exactly ONE hit estate-wide, in purchase-payments principal (unrelated plane). No negative-balance equivalent of `assert_settlement_floor_posting_integrity` exists — floors got a posting-time assertion, negative balances did not.

**The reproduction path (no concurrency required — ordinary draft latency suffices)**:
1. Settlement A posts negative → obligation row, original 59102 (transport's exact fixture shape)
2. Draft B created: sweep allocates recovery up to outstanding 59102 — lines crystallized IN the draft
3. Before B posts, settlement C is created and posted through the genuine ceremony — C's own sweep consumes the SAME obligation (creation scan sees identical outstanding; nothing in creation or posting serializes consumption per obligation — the scan at :238 is a plain select, no lock, no draft-aware exclusion)
4. B posts later — posting validates floors (`assert_settlement_floor_posting_integrity`) but nothing negative-balance; both drafts' recovery lines enter the posted derivation
5. **Derived outstanding goes negative — the contractor has been deducted MORE than the documented obligation.** Over-recovery crystallized in the ledger of record: wage-deduction beyond documented basis, the exact exposure species the repair exists to prevent

**Severity framing**: this is not a hypothetical texture requiring adversarial operator intent — draft latency is the NORMAL state (drafts sit pending review/approval; the workflow is expressly multi-ceremony). Any contractor with overlapping settlement preparation across period boundaries hits it whenever two positive settlements are in flight against one outstanding obligation. First money-plane inversion vector in the merged repair wave — inversion potential proportional to obligation size, unbounded by any cap since each draft independently caps at outstanding-as-of-ITS-creation.

**Repair shape input** (for wave-2B composition, not implemented — freeze): the floor plane's own pattern is the template — posting-time assertion `assert_settlement_negative_balance_posting_integrity(settlement_id)` inside the posting transaction, re-deriving each referenced obligation's outstanding EXCLUSIVE of the posting statement's own lines and throwing where the line would over-consume; alternatively clamp-and-skip at posting with machine-visible divergence. Assertion shape preferred: silent clamping would re-create absorption texture. Either way the check must live at posting, not creation — creation-time validation cannot see the future.

**Registration**: filed against the repair wave as its first post-merge defect, discovered by executing the CTO's own census commission. The repair's floor-unpiercability (DF-3) is genuine and unaffected — this hole is orthogonal: capacity discipline governs how much CAN be swept per week; nothing governs whether the sweep target still owes the amount when the draft finally posts.

— Arman. Adversarial-verification lane. Census bytes at canon HEAD; reproduction path static-analytic, execution confirmation available to any harness lane via transport's existing fixture estate (the probe pair + one stale draft).
