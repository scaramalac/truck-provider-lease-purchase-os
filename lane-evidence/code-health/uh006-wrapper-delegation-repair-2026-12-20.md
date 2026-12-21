# UH-006 wrapper-delegation scanner repair — batch-staged patch, plus UH-019 analysis
**Date:** 2026-12-20 · **Lane:** code-health · **Artifacts:** `uh006-wrapper-delegation-scan-v1.patch` (batch-staged, NOT landed — first execution of the post-erratum staging doctrine)
**Doctrine note:** per the CTO's forward rule and this lane's adopted corrective, scanner repairs touching `scripts/` join the staging batch regardless of how machinery-flavored they are. This artifact is therefore delivered as a verified patch for batch assembly — not directly landed, unlike its UH-002 predecessor.

## 1. The finding event

Routine scanner measurement on canon: **4 findings** — UH-006 ×3 (the v1.7 wrapper shims "never invoke beginUatRun") and UH-019 ×1 (`exec-eg-all-v2.mjs` surface classification). Both clusters analyzed to root cause: **scanner calibration staleness, zero harness/product defects** — but the two clusters have different causes and different correct dispositions.

## 2. UH-006 ×3 — activated by this lane's own correct repair (honest chain of causation)

The v1.7 wrappers are two-line exact-shape delegations (`process.argv.push('--mode=X')` + `await import('./exec-chain-fresh.mjs')` — byte-verified, zero other executable content). UH-006 scans each canonical driver's own bytes for `beginUatRun(` — a token the wrappers structurally cannot contain. **The findings were activated by this lane's own UH-002 taxonomy repair**: adding the wrappers to `canonicalDrivers` (correct — they ARE canonical drivers) brought them into UH-006's scan scope, exposing the scanner's implicit self-containment assumption. The taxonomy repair was right; the composition should have anticipated the downstream check interaction. Recorded as a composition-analysis lesson: taxonomy changes must trace every check that iterates the taxonomy, not just the one being repaired.

The ordering obligation itself is genuinely satisfied by construction: the delegation target `exec-chain-fresh.mjs` is itself a canonical driver scanned in the same loop, and it passes UH-006. The wrappers carry no mutation surface of their own — there is nothing to order.

## 3. The repair — exact-shape delegation recognition, fail-closed non-broadening

`uh006-wrapper-delegation-scan-v1.patch` (+17 lines in the UH-006 loop): a file whose entire executable content (comment/blank lines stripped) is exactly one mode-push line plus one delegation-import line is recognized as a delegating wrapper; the patch then verifies the **target is itself a canonical driver** (fail if not) and continues. Any deviation — extra executable line, reversed order, quote/spacing deviation, missing mode-push — falls through to the standard scan. Non-broadening by construction.

## 4. Verification evidence

- **Live canon test** (patched scanner run against the real repo): UH-006 findings resolved — 4 findings → 1 (only the separately-scoped UH-019 remains). No new findings introduced.
- **Scanner's own self-test**: PASS — all built-in mutation fixtures still detected, including the UH-019 mutation control.
- **Targeted extraction controls 8/8 PASS** (logic extracted from the patched bytes themselves, not a copy):
  - positive: real wrapper shape resolves target correctly
  - negative ×6: extra mutation line / three-line file / non-canonical target detection / single-line / reversed order / quote deviation — all correctly NOT treated as delegation
  - regression: normal driver files unaffected
- **Apply-path**: patch applies clean to canon blob (canon confirmed byte-identical to patch base); applied result LF-normalized byte-identical to the live-tested patched file. autocrlf caveat as previously documented.

## 5. UH-019 — analysis only, repair deliberately deferred (coordination discipline)

Root cause: atlas's EG structured-capture cutover **this same day** rewired `exec-eg-all-v2.mjs` to the D1-adjudicated measurement semantics — structural/DB-enumerated assertions replacing keyword matching, in atlas's words "zero keyword residue". UH-019's regex requires contractor-boundary *keyword language* in the file — the exact thing the adjudicated migration intentionally removed. The scanner is enforcing the pre-adjudication measurement semantics.

**Why no patch yet:** the file is mid-integration flux (atlas's emission rewiring is actively landing). Writing scanner expectations against a moving target risks enshrining transitional bytes. The correct sequence: EG integration stabilizes → boundary-measurement final shape known → UH-019 updated to recognize the structural/DB-enumerated boundary evidence pattern (likely: presence of the DB-enumerated fixture-id correspondence assertion machinery rather than keyword regex). This is queued as this lane's next scanner-calibration item, coordinated with atlas. The finding is red MEANINGFULLY in the interim — it marks a real scanner/semantics skew, exactly what scanner-red is for. Suppressing it prematurely would be the actual failure mode.

## 6. Batch-assembly disposition

The patch joins the scanner-hardening queue for batch consideration alongside the Gate-C triple. It is small (+17 lines), single-file, machine-verified, and orthogonal to all other queued surfaces (touches only the UH-006 loop of `scripts/uat-harness-scan.ts`; the UH-002 repair touched only the taxonomy list — same file, disjoint regions, verified composable since the live test ran with BOTH repairs active). Note for the batch reviewer: the current canon scanner already carries the UH-002 taxonomy repair (adjudicated KEEP); this patch's context lines are post-UH-002 bytes — apply order after UH-002 is required and is the natural canon order.
