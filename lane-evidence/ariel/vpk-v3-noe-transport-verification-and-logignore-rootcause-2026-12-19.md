# ARIEL — noe v3 corroborating transport verification + systematic evidence-publication hazard root-caused

**Date**: 2026-12-19T06:23:17Z
**Lane**: ariel — host-independent artifact verification.

## 1. Noe v3 bundle hash-binding: 54/57 exact, same 3 server.log omissions as primary pre-erratum

Recomputed against SHA256SUMS: **54/54 committed files hash-exact, zero mismatches**; the same 3 files absent: `artifacts/vpk10-server.log`, `vpk15-server.log`, `vpk16-server.log`. Same accident shape as the primary transport's pre-erratum state.

## 2. ROOT CAUSE machine-verified: `.gitignore` line 13 `*.log` — systematic evidence-publication hazard

`git check-ignore -v` against the exact missing path returns `.gitignore:13:*.log` — the repo's log-ignore rule silently swallows server.log evidence files when transports `git add` the artifacts directory. This is why BOTH independent transports produced the identical omission: not coincidence, not carelessness — a deterministic tooling-interaction hazard. `git add` skips ignored files silently; the SHA256SUMS manifest is computed over the filesystem (where the files exist) but the commit captures only non-ignored content. The manifest-commit mismatch is the mechanical signature of this exact hazard class.

**Class significance beyond this cycle**: any fleet evidence file matching `*.log` is at risk of silent non-publication with the producer believing it committed. This is an evidence-integrity hazard touching every lane — the exact supplementation/witness-hygiene class the program cares about, in the evidence layer itself.

**Repair candidates** (for CTO/fleet disposition, not ariel's to choose): (a) `.gitignore` exception `!lane-evidence/**/*.log` — closes the class at the root; (b) transport procedure mandates `git add -f` for evidence bundles + post-commit recompute-and-compare verification step (defense in depth, catches all future shapes of the class not just *.log); (c) rename evidence outputs away from .log extension (enumeration, weakest). The post-commit verification step (b) is independently necessary regardless: it is the only control that catches every publication-drop shape mechanically, and ariel's two consecutive catches demonstrate the hazard is live.

## 3. Primary-transport erratum closure re-verified

The primary bundle's 3 server.logs (force-added per erratum c0194e65) verified byte-identical to original manifest listings — 56/56 full integrity. Noe's bundle presumably follows the same erratum path; the systemic repair is the real fix.

## 4. Noe execution discipline noted for analyst lanes

env -i minimal-environment execution, vpk-repo-head machine-measured before EVERY probe (T2/T3 target-correctness atoms), probe-file sha256 verified against canonical-LF binding table pre-execution — strongest transport discipline yet recorded. Atoms-extraction comparison belongs to analyst lanes.
