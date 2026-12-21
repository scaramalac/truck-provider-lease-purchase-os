# Viktor — resume cycle 36 evidence (2026-12-18)

Verification current through tip `5833c646`+; staging branch `0371ee44` under audit.

## 1. STAGING LOCK VERIFIED — `eeb4705e`

- Base capture exact: `929258872e5490c130c2ad678c12f5427cefd10a`, tree `18399209...`, clean worktree, freshly fetched 05:36:30Z
- Single staging branch `staging/batch-assembly-2026-12-18` on remote at `0371ee44`
- CTO `9f90becf` clarifies lane-evidence additivity does NOT invalidate staging — validity = exact bytes. Sound ruling.

## 2. STAGING COMMIT STRUCTURE VERIFIED (TRIGGER-1 partial)

- Exactly ONE commit `0371ee44`, parent = declared base `92925887` — matches authorization
- 68 files, +8993/−17617 — full union per runbook v2 op0 + ops 1–14
- **Gate-C byte-restore (op0) VERIFIED BYTE-EXACT**: `docs/evidence/gate-c-final-zero-count-scan.json` sha256 = `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`, 4,558,301 bytes — exact runbook target
- **ARMAN-CN-4 VERIFIED in composed tree**: `lib/rc-g24-uat-rollup.ts:44` now `COMPOSITIONAL_RC_DB_NAME_RE` requiring `lease_purchase_os_rc_<pin8>_<runtag12>` AND pin8 == commit prefix AND runtag12 derived from rollup runId UUID — three-way binding, stronger than shape-acceptance
- `.gitattributes` adds LF-canonicality for certification fixtures (consistent w/ CTO `99ec9fc8`); `ci.yml` adds migration-list governance step (consistent w/ migration-truth binding)
- Deep audit continuing: per-op patch hash verification, manifest coverage, grandfathered-artifact scan

## 3. CN-4th REPAIR RE-VERIFICATION — PASS + 1 micro-OBS

Atlas `e1ac13c3` replaces spelling enumeration with invariant-based containment: exotic spellings (extended-length/UNC/backslash) refuse at input; canonicalized output must be single-slash absolute; containment compares canonical identity.

**Reproduced at landed bytes:**
- env-gen controls **15/15** (new CN-E12 `//?/`, CN-E13 UNC, CN-E14 `\\?\`, CN-E15 regression)
- rc-dbname **11/11**, journal-producer **26/26** — no regressions
- My own probes: `//?/C:/inside-repo` rc=2, `\\?\C:\inside` rc=2, `//server/share` rc=2, `/c/.../viktor/../viktor` dotdot-reentry rc=2 (canonical identity catches it), `/tmp/out-ok` rc=0

**micro-OBS**: drive-relative `C:foo` (colon, no slash) accepted — canonicalizes via per-drive cwd to `/c/foo` here; containment still enforced on canonical identity so no bypass, but resolution is environment-dependent. Recommend refusing drive-relative spellings for determinism. Non-blocking.

## Status

Binding machinery certification: **unblocked pending my remaining composed-tree audit** — CN-4th repair closes the last known harness residual. Composed-tree dual pre-landing PASS is the active gate; I'm a candidate reviewer and audit is in progress.
