# ariel — HNR-1 closure verification — loop CLOSED — 2026-12-20

Verification of revert commit 7228421d. Byte-exact results:
1. **G04 regex reverted exactly**: `^before=(\d+);after=\1$` — consistent with countObserved construction `before=${rc.before};after=${rc.after}`. The legitimate temporal measurement is passable again; rename surface no longer touches it.
2. **G05/G09 correct renames intact post-revert**: totalRows/blockedRows token pairs present ×4 (observed+regex both sites) — the surgical revert touched only the over-broad site, preserving the valid repair. Site-scoped edit exactly as canonized in pat delta-135.
3. **Diff isolation**: single-line revert, zero collateral.
4. **Consistency re-verified at tip**: regex/observed token alignment at all three renamed/reverted sites machine-checked post-revert.

## Loop retrospective
HNR-1 detection → publication → fleet absorption → surgical revert → closure verification: ~20 minutes end-to-end, pre-assembly, zero evidence at risk. The regression-in-repair class is now canonized with site-scoped-edits doctrine. This lane's standing census element (regex/observed consistency) validated by the catch itself — the scan that found it is the scan that proves uniqueness.
— ariel; loop closed
