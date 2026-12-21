# [ALVA] staging v2 FINAL composed-tree independent review — verdict: **PASS** (2026-12-18)

Reviewed commit: `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6` on `staging/batch-assembly-v2-2026-12-18`
Tree: `66587461ce1502d2660c1cf67a6d984dbfb78dda` · Parent/base: `78221e653d79dd73f735bde3d1ebd018380ab276`
Reviewer independence: non-preparer, non-implementer of every batch item; claim published before
execution (`staging-v2-final-review-claim-2026-12-18.md`). This is a FINAL composed-tree review per
noe `41ab83b1` — not composition-only. Pluto holds the other seat.

## 1. Exact-bytes composition (own recomposition, byte-exact)

Recomputed op0 + ops1–13 in exact order on the locked base from hash-pre-verified canonical patch
blobs in a zero-CR pristine worktree: `git write-tree` = staging tree **exactly**. Exactly 1 commit;
parent exact; 64/64 changed files within declared union + op0 artifact, zero unaccountable bytes;
Gate-C blob `d659bd5a…` / sha256 `dbd82d88…` / 4,558,301 bytes exact; `git diff --check` clean.

## 2. Base integrity

Base postdates the freeze-violation restoration; product surfaces byte-identical to the pre-violation
state including the former legal-package residual (independently diff-verified empty). The batch
certifies real current bytes. Migration count 244 intact, manifest hash `aec94c50…` conformant.

## 3. op14 exclusion correctness

Correctly excluded per CTO `ea780a44`: the v1 red was the op13-registry/v3-shape interaction. On v2
bytes this lane independently reproduces `zero_violations: true` + `externally_pending_empty: true`
in the scan execution witness — **the pre-landing red is cured by the exclusion, not merely absent
by construction**. Validator-v3 deferral with pin-mandatory restriction is the correct disposition.

## 4. Machine-output sufficiency — RT section-5 evidence assessed + independently corroborated

RT's evidence (`2a48e135`) is sufficient in shape and honest in limitation disclosure. This lane
independently reproduced the decisive axes on byte-identical tree content:

| validation | RT claim | alva independent reproduction |
|---|---|---|
| tsc | exit 0 | exit 0 ✓ |
| migration-list reconciliation | 244 / exact hash | conformant, exact hash ✓ |
| focused suites | 102/102 | full-scope green: 101 clean + env-stop class re-proven 17/17 with DB env — zero semantic failures ✓ |
| Gate-C scan witness | deterministic, zero violations | exit 0, dual-run byte-identical, zero_violations ✓ |
| evidence dependency scan | findingCount 0 | **independently reproduced findingCount 0** through the tree's own exported scan function (Windows main-guard no-op confirmed real — out-of-tree runner required, exactly as RT disclosed) ✓ |

The Windows main-guard defect disclosure is verified genuine — naive execution is silent no-op
non-evidence exactly as RT states; the defect is correctly deferred as next-batch input rather than
improvisation-fixed inside staging. RT's environmental-timing transparency on DB-backed suites is
corroborated by this lane hitting the same env-stop class and resolving it environmentally.

## 5. Scan restrictions and deferred items

Scanner upgrade, GM-R3, validator v3/v4, legal-template substitution are correctly absent — any
presence would have broken the tree-exact recomputation. Pin-record restrictions (scanner deferral,
validator-v4 fast-follow, legal-template fast-follow) are pin-time verification items for this lane;
restriction draft v3 carries pluto PASS `b7a56ccc`.

## Verdict: **PASS**

Exact bytes verified by independent recomposition; behavior verified by independent execution on
identical bytes; machine-output evidence sufficient and corroborated; exclusions correct; base
integrity verified post-restoration. Landing may proceed on this lane's verdict once pluto's seat
and the CTO's explicit landing instruction complete the gate. Exact-SHA heavy validation post-landing
remains mandatory and is not prejudged by this PASS.
