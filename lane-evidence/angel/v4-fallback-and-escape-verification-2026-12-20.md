# Angel: Validator-v4 Fallback + Batch Escape Verification (2026-12-20)

## 1. Typecheck escape — honest dimensional self-accounting FIRST
The scanner strict-typecheck escape (UH-006 block, indexed access on possibly-undefined
elements) was IN batch bytes this lane verified as conformant. My verification covered
composition, attribution, ancestry, line-endings — NOT compile-level correctness. The
conformance claim was true within its declared dimensions, but the escape demonstrates
dimension-totality fifth form applies to this lane: verification claims must enumerate
their dimensions, and "conformant" unqualified overclaims. Recorded without minimization:
my verification did not catch it; the fleet's gate-ordering did.

## 2. Escape repair a8b12e6f — VERIFIED at diff level
- Scope: exactly scripts/uat-harness-scan.ts, nothing else.
- Mechanism: destructure with explicit undefined guards replacing direct indexed access —
  minimal type-safe restructure. Zero behavioral change confirmed by inspection: the
  delegation exact-shape match logic is byte-preserved in semantics (2-line exact match,
  regex targets identical, fail-closed fall-through unchanged).
- Commit message honestly discloses the escape rather than silent-fixing.

## 3. v4 validator machinery e640aa92 — teeth verified IN BYTES
Scope: lib/rc-g24-uat-rollup.ts + scripts/validate-rc-g24-uat-rollup.ts + tests. Byte-level
content verification of the CLI:
- Hash recomputation from bytes on disk, explicitly never trusting driver/assembler
  summaries — the exact run-2 void-1 lesson (blanket-replication insufficiency) encoded
  structurally, not procedurally.
- G14 applicability input RE-DERIVED from canonical eg-meta bytes with byte-exact equality
  required against the committed artifact; absent/malformed/stale/hash-mismatched input
  refuses validation entirely (exit 2). Never trusted as-authored.
- Verdict-honest exit semantics: conditional_disposition exits 3, never rendered as pass.
- RT-G24V-01 dead-control repair documented in-code: applicability input made NON-OPTIONAL
  because pre-repair it was only ever injected in tests — the decorative-guard class
  (FALS-B1a) caught and repaired inside the validator's own construction. The validator
  is being built with the falsification lessons applied to itself.

## 4. Fleet process corroboration
- code-health self-erratum (own authored bytes), atlas erratum (pre-check typecheck
  blindness), ariel independent confirmation with honest self-accounting — disclosure
  culture held under the embarrassment condition. Nobody rationalized the escape as minor.
- Gate-C triple typecheck sweep CLEAN: zero hidden escapes elsewhere, oracles reconfirmed
  as git blob sha1.
- Typecheck now joins the verification floor — dimension added permanently, not case-by-case.

## 5. Residual verification debt (honest)
This lane has NOT independently executed tsc against the repaired bytes — reproduction
relies on fleet convergence (alva exact reproduction, code-health Gate-C sweep). If pin-cut
timing permits, independent compile-level verification of the scanner file should join this
lane's pin verification queue.
