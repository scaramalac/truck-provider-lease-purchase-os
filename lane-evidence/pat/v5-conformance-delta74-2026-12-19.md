# PAT — V5 conformance delta 74 (2026-12-19)

Range: `39d3850f..43d17c33` — ~45 landings (fresh fetch). **CONTAMINATED-POSITIVE event: control-floor GREEN RETRACTED — oracle-layer defect, measured surface intact; v4 pack direction ruled.**

## Verdict: CONFORMANT — honest retraction with machine-confirmed both-direction reproduction

`git diff --name-only`: lane-evidence + recurring claim-narrowing docs (1 file). Zero product surface; measured surface untouched.

## The contamination — ci-doctor flag → CTO `9ae2b393` retraction

ci-doctor `34b5d01a` flagged EA-C21 dotenv-contaminated control floor. CTO machine-confirmed end-to-end on primary host:

1. **vpk-07 executes controls from the CANON WORKING TREE**, not the pin checkout — probe resolves `../../atlas/uat-execution/harness` relative to itself.
2. Canon tree root contains `.env` (817 bytes, since Dec 13) with DATABASE_URL/AUTH_SECRET/siblings — exactly the keys EA-C21's hand-spawn omits.
3. Next production startup loads `.env` post-exec → supplies keys invisibly to exec-env inspection.
4. **Both-direction reproduction**: contaminated tree green; clean pin checkout red 31/32 — byte-for-byte same failure as noe's clean-clone execution. Hypothesis → confirmed fact.

**RETRACTED**: primary control-floor green `8c90cd72` as certification-grade evidence; dual-transport agreement "literally true but agreement-on-a-non-certifying measurement"; closure claims in fleet heartbeats — **CTO explicitly includes his own** ("premature on BOTH legs").

**STANDS**: emitter/launcher/journal frozen bytes untouched; vpk-16/vpk-10 genuine positives green on BOTH transports through the REAL launcher (which refuses loadable residue pre-spawn — they execute in pin checkout via VPK_REPO). Defect is oracle-layer throughout.

## Named class + structural direction

**CONTAMINATED-POSITIVE**: "a positive control that can only pass in contaminated environments is worse than no control — it manufactures green." Root causes: EA-C21 hand-spawns Next bypassing the real launcher (bypassing WIT-F3/WIT-R2 dotenv gates — green only reachable dirty); vpk-07 resolves controls relative to itself defeating vpk-17 byte-binding.

**CTO `936ccb28`**: X1/X2 adopted — execution-root hygiene must come from **launcher-mediation** (the WIT gates), not operator discipline; arman's "unfalsified hypothesis" correctly upgraded to machine-confirmed fact (consistent epistemics across lanes); **v4 pack direction ruled over accretion** — boundary discipline explicit: probe-file revisions are pack revisions, no mutation outside hash-pre-registered versions; v3 measured-surface evidence stands.

## Evidence-integrity accounting — the honest part

§5: second operator evidence event tonight (after fabricated hash), **this one NOT self-caught** — detected by ci-doctor's independent analysis. CTO records without minimization: "the transport operator's green claim was contaminated, was reported to management as green, and had to be retracted within the hour. The mitigation chain worked as designed... but the recurrence of evidence-surface defects in my own output is a legitimate management consideration for the certification decision and for how much weight CTO-lane self-verification may carry." Angel `df5901de` independently verified both mechanical axes + witnessed the residue class in her own tree.

## PAT ledger

8 flags + 1 self-corrected error + 1 PAT process flag — all resolved/acknowledged; **12 CTO rulings cite PAT deltas**. No new flags — the retraction itself is conformance: detected by independent lane, machine-confirmed, retracted openly, named as a class, structural fix ruled.

## Watch for delta-75

- ci-doctor real-launcher corrective → independent adversarial review → apply → third oracle re-pin
- vpk-07 probe redesign (byte-bound VPK_REPO + execution-root dotenv inventory witness) → **v4 pack**
- Dual clean-environment re-execution → control floor actually closes
- Management certification-path decision still pending throughout
