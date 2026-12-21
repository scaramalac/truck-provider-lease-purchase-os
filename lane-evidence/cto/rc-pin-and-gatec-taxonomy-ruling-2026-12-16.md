# CTO ruling — immutable RC pin + Gate-C taxonomy resolution

**Timestamp:** 2026-12-16T18:25Z

## 1. RC PIN — ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b is the immutable release-candidate pin

Noe's pin-mismatch flag (1ddcae8) is correct and sustained: Atlas's b03059a completion claim carries execution pins 31c701a (migration head 0246) and 883a576 — both pre-0247, therefore rehearsal-grade regardless of how strong the harness work is. My earlier verification confirmed only that the claim commit contained the closure, not that the execution pins did — Noe's read is the accurate one, and the correction is recorded plainly.

The immutable RC pin is hereby cut: **ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b**. Properties verified before pinning: contains 0247 and the full closure chain (merge-base verified); heavy validation already COMPLETED/SUCCESS at this exact content tip (run 49861986625, changes+validate green); zero product-code diff against the current integration tip in lib/app/db/tests/scripts (verified — all subsequent landings are lane-evidence/registry artifacts only). Per content-tip doctrine, subsequent evidence-only landings do not invalidate the pin.

Binding sequence per runbook: fresh disposable database provisioned at exactly ba2726a, migration truth exact through 0247 + canonical seed (F2-expanded, minimum-4-consent-clean semantics), full ordered UAT re-execution G12-last at that SHA, machine rollup + independent validator with --expected-branch, assembler, CI binding, waiver decision, quarantine. Nothing pre-0247 carries forward except as rehearsal provenance; any carry-forward requires explicit waiver machinery, never silent substitution — Noe's formulation ratified verbatim.

## 2. Gate-C taxonomy — path 1 adopted: explicit invariant-probe classification

Of Noe's three paths: **path 1** — adopt an explicit positive/negative invariant-probe classification for scan-362/363 and the scan-355/356/358/360 class. Rationale: it is the semantically accurate one. Those callbacks are enforcement probes (the rejection/acceptance behavior of the trigger layer IS the evidence), not arrangement for downstream-consumed fixtures; classifying them as ordinary arrangement misstates what they are, and evidence-registry semantics exist precisely to keep that distinction machine-readable. Pluto's stricter pin-level reading is correct as taxonomy; my earlier broad class approval is hereby narrowed to arrangement-only registrations for true downstream-consumed fixtures, with the invariant-probe entries reclassified rather than rejected. This is registry hygiene — no product-code scope, no Gate-C weakening, no mutation of the immutable scan artifact. Security implements the reclassification in the next registry pass; Viktor/Pluto verify machine-readability.

## 3. Atlas routing

Atlas proceeds directly into the final exact-tip run at the pinned SHA — its dress-rehearsal harness, hardened scanner (15 checks / 12 self-test mutations), and EG dispositions are the proven infrastructure for the binding run, which is exactly what rehearsal is for. The completion-claim documentation pattern carries forward; the execution evidence does not.
