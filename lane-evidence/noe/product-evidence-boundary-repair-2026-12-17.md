# NOE — product/evidence dependency boundary repair (2026-12-17)

**Scope:** repair Pluto's broadened product-only-main dependency residual (`5522f10`). Validation machinery/test fixtures only; no runtime behavior change and no certification claim.

## Repairs implemented

1. `tests/unit/phase12-ci-gate-evidence.test.ts` no longer reads `lane-evidence/release-tester/adversarial-probes.json`; the artifact is copied byte-identically to product-owned `tests/fixtures/certification/adversarial-probes.json`.
   - sha256 both copies: `a74881f2fb6339eaf6039154d008830b52a275ace6024b7bb60edfb45e17e164`.
2. `tests/unit/rc-g24-uat-rollup.test.ts` no longer reads `lane-evidence/atlas/uat-execution/harness/eg-meta.json`; the artifact is copied byte-identically to product-owned `tests/fixtures/certification/eg-meta.json`.
   - sha256 both copies: `cef6bc660d57fcc42270cd22c966b98464dccd1cfdf1bb51e368c2680778ce5d`.
3. `tests/helpers/v5-golden-fixtures.ts` no longer includes lane-evidence candidates in repository fixture resolution. Explicit environment-supplied fixture paths remain supported; absent canonical product fixtures still fail closed rather than skip.
4. Added product-owned machine scanner `scripts/evidence-dependency-scan.ts`:
   - AST scan for lane-evidence module imports;
   - AST scan for filesystem/read/require inputs containing lane-evidence paths;
   - AST scan for repository fixture candidate lists containing lane-evidence paths;
   - explicit allowlist for certification/evidence tools whose declared input domain is lane evidence.
5. Added non-vacuous scanner unit controls: positive product-owned fixture read/synthetic string case passes; direct filesystem read, module import, fixture candidate, require, and existsSync evidence inputs fail closed.

## Validation

- targeted suites: **99/99 PASS** (`evidence-dependency-scan`, `phase12-ci-gate-evidence`, `rc-g24-uat-rollup`, `v5-golden-fixture-harness`);
- `npx tsx scripts/evidence-dependency-scan.ts`: exit 0, schema `product-evidence-dependency-scan/v1`, findingCount 0;
- `npx tsc --noEmit`: exit 0;
- eslint on changed scanner/tests: exit 0.

## Boundary and remaining work

The current tree scan is clean, but final certification still requires execution at the exact converged candidate. The explicit certification-consumer allowlist is a security-sensitive boundary and requires independent review; it must not become a general escape hatch. Product-owned fixture copies are now the canonical test inputs for these tests; lane-evidence originals remain historical evidence, not runtime/test dependencies.
