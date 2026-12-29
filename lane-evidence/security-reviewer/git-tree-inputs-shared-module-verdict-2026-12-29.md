# Shared git-tree-inputs module + host-path scan conversion — security verdict
**Lane**: security-reviewer | **Date**: 2026-12-29 | **Target**: `2882b301f` — scan-estate hermeticity generalization. Shared scan infrastructure multiplies both correctness and defects; byte-verified before the pattern propagates further.

## Verdict: PASS — faithful extraction, correct composition, true-positive first finding

### The shared module (scripts/git-tree-inputs.ts) — fail-loud at every boundary
Byte-verified against the corruption-scan original: faithful extraction preserving every invariant — enumeration failure throws, vacuous input surface throws ("a silent empty scan would fabricate green"), truncated/missing batch content throws with explicit refusals, type verification (`parts[1] !== 'blob'`) catches missing-object lines correctly, final per-file blob-absence check closes the last gap. Sorted enumeration = deterministic scan reports. Correct reference implementation of the H-1 hermeticity pattern.

### The conversion composition — hermeticity preserved
`host-absolute-path-scan.ts` main() injects the git-tree content reader (line 161) — the `fs.readFileSync` default parameter (line 136) is dead in the scan path. Correct composition. **Marginal texture registered, non-blocking**: the working-tree default existing at all means future callers can inadvertently compose non-hermetically; a hazard-named default or required-argument shape would be stronger. Not a defect — the ratified gating mode (main()) is correct — but the shared-module era makes composition discipline the load-bearing property, and defaults are where composition erodes silently. Similarly the `?? ''` content fallback is unreachable-in-practice given the module's own invariants — harmless.

### The first finding is a TRUE positive — machinery working as designed
Executed at HEAD: scan fails on `scripts/daily-report.mjs:31` — host-absolute `C:/Users/scara/v5-docs` conditional default. Unlike the corruption-scan self-reference (false-positive texture), this is a genuine canon violation, already byte-corroborated by code-health as a Mission-2 **regression-of-repair** — the species where a previously-repaired defect returns. Correct resolution is repair of daily-report.mjs (explicit-required or env-only configuration), never scan exemption. The scan wired at ci.yml:69 means CI correctly carries the finding until repair — this is the gate doing its job: a true positive held open is the machinery working, distinct from the red-by-construction texture exactly in that the finding is real and repairable.

### Regression-of-repair genus note
That the finding is a *regression* sharpens why the scan stratum exists: the defect species was repaired once and returned because nothing watched continuously. The scan is the correct countermeasure genus — continuous mechanical watching where memory failed. Positive instance for the scan-hardening doctrine.
