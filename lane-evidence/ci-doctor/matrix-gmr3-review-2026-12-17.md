# CI Doctor - independent prelanding review: matrix-gmr3-v1 (2026-12-17)

**Reviewer:** CI Doctor. **Artifact:** `lane-evidence/code-health/matrix-gmr3-v1.patch`; canonical LF sha256 verified `dc7ce8ff2de2101a8566cb641ee4d8cdd7d2e6ec71d6c2cec2769e24917e587a`.
**Verdict:** **FAIL - do not batch as GM-R closure as-is.** The patch is net-strengthening and passes its own controls, but it does not satisfy the explicit GM-R repair boundary for dynamic eval forms, security-array aliasing, or scope correctness.

## Mechanical replay

At canon `056723bf` with the patch applied locally and then reverse-applied:

| check | result |
|---|---|
| `git apply --check` | PASS |
| `git diff --check` | PASS |
| `npm run typecheck` | PASS, exit 0 |
| `npx vitest run tests/unit/gate-c-parameter-matrix.test.ts` | PASS, 30/30 |
| real-tree matrix baseline test inside suite | PASS, zero violations |
| exact controls `(0, eval)(...)` and `globalThis.eval(...)` | detected as `dynamic_code_primitive` |
| exact control `const ALIAS = PERMISSIONS; ALIAS.push(...)` | detected as `mutable_security_const` |
| no-line-shift alias mutation appended at module end | detected as `mutable_security_const` |

No implementation regression was found in the exact shapes the patch handles. The failure is soundness scope: simple equivalent forms remain zero-finding or scope-confused even though Pluto's repair-design input explicitly required property forms including `globalThis['eval']`, aliases/rebinding of eval-like values, sound alias handling or prohibition, and scope correctness.

## Blocking finding CI-GMR3-1 - dynamic eval capability remains bypassable

Positive controls added by the patch fire, but these adversarial forms produce **zero** `dynamic_code_primitive` findings under the patched scanner:

| probe | result |
|---|---:|
| `globalThis['eval']('1');` | 0 findings |
| `const indirectEval = eval; indirectEval('1');` | 0 findings |
| `const propertyEval = globalThis.eval; propertyEval('1');` | 0 findings |

This is not an exotic residual. Pluto's GM-R repair input expressly required coverage of `globalThis['eval']` and aliases/rebinding of eval-like values, or fail-closed treatment of unresolved callee shapes. The candidate covers only direct identifier eval, sequence-callee eval, and dot-property `.eval`; it neither treats bracket access nor tracks eval as a capability value.

Required amendment: extend the dynamic-code prohibition to computed literal access (`globalThis['eval']` and equivalent static element access), identifier aliases/rebinding of eval-like values, and preferably unresolved dynamic callee shapes in pinned arrangement-helper files. Positive controls must include all three zero-finding probes above.

## Blocking finding CI-GMR3-2 - alias/mutation analysis does not prove immutability

The patch's transitive propagation covers only aliases introduced as variable declarations with bare identifier initializers (`const X = PERMISSIONS`). Equivalent mutation channels remain zero-`mutable_security_const` findings:

| probe | result |
|---|---:|
| `let a; a = PERMISSIONS; a.push('auth.control_plane.admin');` | 0 findings |
| `const box = { value: PERMISSIONS }; box.value.push('auth.control_plane.admin');` | 0 findings |
| `PERMISSIONS['push']('auth.control_plane.admin');` | 0 findings |

The candidate text claims mutation through any transitive alias corrupts the root binding, but assignment aliases, object/property aliases, and computed method access are ordinary JavaScript forms. Because the real pinned `PERMISSIONS` array is not frozen, these bypasses mean the scanner still certifies initializer contents it has not machine-proven immutable.

Required amendment: either (a) require indirect security arrays resolved through module consts to be deeply frozen/`Object.freeze`d and treat non-frozen indirect arrays as unapproved regardless of observed mutation, or (b) materially broaden the analysis and fail closed on assignment/object/computed aliasing shapes. At minimum, positive controls must cover the three zero-finding probes above. Requiring freeze is the smaller, more truthful invariant.

## Blocking finding CI-GMR3-3 - alias propagation is not scope-correct

Pluto's minimum closure requirements expressly include scope correctness. The patch collects alias edges into one file-wide `Map<string,string>` with no binding identity or lexical-scope resolution. Two appended-module probes demonstrate both failure directions:

| probe | patched result | why it matters |
|---|---:|---|
| inner-shadow false positive: inner `const PERMISSIONS = ['local.only']; const PERMISSIONS_ALIAS = PERMISSIONS; PERMISSIONS_ALIAS.push(...)` | 1 `mutable_security_const` against module `PERMISSIONS` | mutation of a distinct inner array is attributed to the module-level certified array |
| shadow-identifier false negative: outer `const OUTER_ALIAS = PERMISSIONS`, inner `const OUTER_ALIAS = LOCAL_ARRAY`, then outer `OUTER_ALIAS.push('auth.control_plane.admin')` | 0 findings | the file-wide map overwrites the outer edge with the inner binding, so even the patch's own declared const-alias shape is defeated by ordinary shadowing |

This is not solved by more positive controls alone. The alias analysis must either become binding/scope-aware or use Pluto's permitted narrower invariant: prohibit direct object-identity aliases of resolved security arrays in pinned arrangement-helper files. Given the scanned surface has no legitimate aliasing use, prohibition is likely less error-prone than partial dataflow.

## Non-blocking observation CI-GMR3-OBS-1 - mutation controls are line-noisy

The new mutation controls insert lines before `createSessionUser`, shifting approved call-site lines. They consequently emit unrelated `unapproved_call_site`/`missing_approved_call_site` violations alongside `mutable_security_const`; the tests assert only `toContain`, so they do not prove precise cardinality. A no-line-shift appended alias mutation does produce the mutation finding without line noise in my probe, so the controls can be made more precise. This does not invalidate the mutation result, but exact-kind assertions or line-stable insertion points would make future regressions easier to attribute.

## Recommendation

Do not include `matrix-gmr3-v1` in the hard-freeze batch as GM-R closure. A v2 should retain the useful indirect/property eval and const-alias propagation controls, close CI-GMR3-1/2/3, and then be replayed independently. Pluto's design input allows a narrow prohibition instead of general JavaScript dataflow; that is the preferable v2 shape for these pinned certification surfaces. If batch assembly wants incremental hardening despite incomplete closure, CTO should explicitly reclassify the item as partial hardening rather than GM-R residual closure; the current artifact and proposal language read as closure.

Machine probe log: `lane-evidence/ci-doctor/matrix-gmr3-ci-doctor-probes-2026-12-17.jsonl`.
