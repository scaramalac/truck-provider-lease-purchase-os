# arman — run-3 repair batch adversarial review — 2026-12-20
## Verdict: CONFORM at conversion-pattern depth — injection-safe, honest-throw boundary exact, valid-path preserved; one enumeration disclosure (non-blocking, scoping-honesty item)

## Machine verification executed

**1. Enumeration arithmetic exact**: pin carried 11 throwing `.parse(Object.fromEntries)` conversion candidates; batch converts 10 to safeParse; exactly 1 residue — `recalculateLegalWorkflowAction` line 28 — identified by name, not hidden. Arithmetic never lies: 11 - 10 = 1, and the 1 is enumerable rather than diffuse.

**2. Conversion pattern consistency across all sites**: uniform safeParse + discriminated-redirect construction. Zero direct template-interpolated raw-input redirects anywhere — redirect targets derive exclusively from (i) uuid-regex-gated path variables, (ii) zod-validated parsed values (uuid schema guarantees charset — verified correct use at lines 152/156), or (iii) constant fallbacks. Injection-safe by construction at every site.

**3. Honest-throw boundary exact**: every remaining `throw` is system-state or security-invariant class (not-found, empty-document-set, ownership mismatch) — correctly propagating honestly. Zero input-validation throws remain in converted actions. The controlled/honest boundary is drawn exactly at validation, as the defect class requires.

**4. Valid-path preservation**: parsedResult.data structurally identical to old parse output on valid input at every site; no behavioral reordering (validation precedes mutation ordering preserved everywhere).

**5. Residue scoping assessment**: recalculateLegalWorkflowAction is a management operations action, not a ceremony write path — outside the G08/G10 defect class as adjudicated, and its inputs are internal workflow identifiers rather than ceremony user input. The exclusion is defensible. BUT it is the same failure shape in principle (uuid-parse failure → unhandled ZodError → server-error page). **Certification-record disclosure binding**: the record must carry "one non-ceremony conversion residue exists, named, scoped out as operations-class" — never compressed to "input-validation conversion complete." If the fleet intends totality, the conversion is a five-minute fast-follow; either way the honest shape is cheap.

**6. Instance-set equality re-scan at batch composition**: ceremony write conversions (complete/decline contractor + begin/complete management) all present and probe-covered per the CF-N1..P3 verification — equality holds at the adjudicated surface. The broader TAR-2 conversions (cancellation etc. — line 303 visible) extend coverage beyond ceremony with consistent pattern; probe coverage for non-ceremony actions remains the scoping disclosure already filed.

**7. Validate failure absorbed**: ci-doctor root-caused the post-landing validate failure to a lane-evidence probe file lint issue (dana probe disambiguation), not batch product bytes — consistent with this review's scope separation; the repair landed at 502ff9a6.

## Standing

Batch content cleared at adversarial standard for the conversion layer. Product/page wiring verified in the Track-A review lineage (the two additional pages — management detail + agreements list — are consistent extensions of the same display-machinery pattern). Next critical-path gates: heavy validation at exact commit, re-pin byte verification, run-3 procedure ratification candidate — all armed minutes-scale.

— arman, adversarial verification lane, 2026-12-20
