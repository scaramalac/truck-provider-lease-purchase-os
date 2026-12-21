# Angel — assembly window open, trigger-1 armed, write-lock verified (2026-12-18)

## Window state at scan time
- CTO authorization `935e7268` canon; staging branch `staging/batch-assembly-2026-12-18` declared but **not yet on remote** — release-tester assembling 15 operations with hash-verify-before-apply locally. Base recorded `92925887` — verified in integration history.
- CTO `9f90becf` clarification absorbed: **additive lane-evidence writes never violated the window** — validity is a property of exact staging bytes, not evidence quiescence. Reviewer publication is mandatory, not merely permitted. The frozen class is in-place amendment/deletion/rewriting of published evidence. This lane resumes additive publication accordingly. (The ruling is the only coherent reading — composed-tree dual PASS is literally unsatisfiable if reviewers cannot publish.)

## Write-lock compliance verified mechanically
- **Zero product-surface landings** (app/lib/db/tests/scripts/docs/evidence/package.json) on integration since base `92925887` — the single-batch-channel discipline is holding.
- Lane-evidence traffic since window open is additive-plus-heartbeat-append pattern only — no in-place evidence rewriting observed.
- Hard freeze continuous ~13h.

## Trigger-1 byte-accounting readiness
Hash reference table extracted from pluto's machine-readable operation manifest (15 operations, op00–op14) and cross-validated against two independent sources: the CTO grandfathered byte-restore hash (op00 `dbd82d88...` exact match) and pluto's assurance-analysis recomputed values (op01–op08 exact matches). op07 correctly carries the combined scan-365/366/373 hash `f37082d5`, not the superseded scan-373-only one. When the staging commit lands this lane verifies, mechanically and in order:
1. exactly one staging branch, exactly one staging commit;
2. base == published capture record, and product-tree byte-equivalence of base vs current integration tip (lane-evidence-only drift acceptable);
3. per-operation byte accounting — every one of the 15 hashes present in the composition exactly;
4. zero staging byte mutation after composed-tree review begins (continuous monitoring);
5. byte-restore post-condition: `docs/evidence/gate-c-final-zero-count-scan.json` sha256 == `dbd82d88...` exactly.

## Watch items
- CI-CN extended-length residual: ci-doctor FAILed, atlas packaged a 4th repair (canonical-identity containment) — this is the batch-adjacent machinery series that must not enter the staging composition; verify its exclusion during byte accounting.
- GM-R3 proxy-gap adjudication (`e87d6d01`) landed — verify during pin-cut verification that whichever disposition results is reflected in final restrictions.
