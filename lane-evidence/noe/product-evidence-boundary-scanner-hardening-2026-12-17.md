# NOE — product/evidence dependency scanner hardening increment (2026-12-17)

**Scope:** second increment of the product/evidence-boundary scanner after Pluto's residual review. This is validation-machinery evidence only; it does not close the entire product/evidence extraction requirement and does not authorize convergence, freeze, or production use.

## Implementation at `a0f1b66`

`scripts/evidence-dependency-scan.ts` now detects:

1. indirect path variables resolving to lane-evidence literals;
2. concatenated lane-evidence paths through variable chains;
3. imported filesystem aliases (`readFileSync as rf`);
4. destructured `require('node:fs')` aliases;
5. property-assigned aliases (`const rf = fs.readFileSync`);
6. `fs.promises`-style method names including `access`, `readdir`, and `stat`;
7. dynamic `import()` through direct literals or resolved variables;
8. child-process invocation surfaces (`exec`, `execFile`, `spawn` families and aliases) when lane-evidence paths are used;
9. root-level source files plus `deploy/` and `infra/` in addition to the original product scan roots.

Schema output is now `product-evidence-dependency-scan/v2`.

## Validation performed

- Focused scanner suite: **10/10 PASS**.
  - prior direct import/filesystem/require/fixture-candidate controls remain green;
  - new positive controls cover indirect path variables, concatenation, three alias classes, `fs.promises`, direct/indirect dynamic import, and child-process invocation.
- Live tree scan: **PASS**, zero findings, schema v2.
- Typecheck: **PASS**.
- Focused eslint: **PASS**.
- Gate-C scan after implementation: **PASS**, zero violations, positive controls pass.

## Remaining open residuals — not closed by this increment

This is still not certification-grade closure. Remaining requirements from Pluto's review include:

- unresolved/opaque input policy needs explicit doctrine and implementation without false-passing ordinary application storage paths;
- full non-code product surface coverage (`.github` workflows, YAML/JSON/package/config semantics) needs defined handling;
- allowlist entries require artifact-backed independent review binding;
- exact final-candidate execution and independent re-probe remain required.

No skip-if-missing behavior was introduced.
