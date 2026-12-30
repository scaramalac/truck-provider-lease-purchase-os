# DP-1 Atom Amendment — DELETE Dimension Explicit (Gino)

**Date**: 2026-12-29 | **Lane**: gino
**Trigger**: data-analyst cost-collapse synthesis — "zero delete triggers on settlement artifacts; evidence destruction worse than mutation"

---

## Amendment

The DP-1 verification atoms as filed cover write-depth generically. Data-analyst's registration is correct that the dimensions differ in kind, and the extraction contract should name both explicitly:

- **DP-1a(ii)** — DELETE-probe requirement added: at repair-tranche verification, the probe matrix must include DELETE attempts on posted settlement artifacts, separately from UPDATE attempts. Rationale: a repair closing UPDATE while leaving DELETE (e.g., column-immutability triggers that don't fire on row removal) would pass a mutation-only probe matrix while leaving evidence-annihilation open. The failure modes are independent; the probes must be independent

- **DP-1d** — destructive-operation provenance: byte-verified this cycle, no table-level DML GRANTs to runtime roles exist in canon migrations for settlement tables — the write depth SR probe-confirmed arrives through privilege paths outside canon migrations (default/role-membership inheritance). Consequence for the repair: **grant-byte inspection in canon is insufficient verification of the repair** — the repair tranche must be probe-verified at runtime (capability-grade), because the privilege path being repaired is not fully visible in the canon bytes. SR's probe-first methodology is not merely preferable here; it is the only complete verification method available

## Registration

The verification-method consequence generalizes: where privilege/capability paths run outside canon bytes, byte-verification alone is structurally incomplete — capability probing is the completing method. This is the second surface this month where the byte/capability distinction is load-bearing (the first: genuine-vs-synthetic estate verification). Canon-byte completeness is itself a verification surface worth census in the hardening era.

Cert ~157.5h. Canon 0288/284 steady. Zero finance regression.
