# ARIEL — T6.3 Instrument Cross-Validation: Full Manifest Hash-Truth 284/284 (2026-12-30)

**Mission**: TRIGGER 6.3 pre-staging — "artifact hashes recomputed independently by this lane: sha256 of each binder artifact vs manifest values"
**Method**: independent reimplementation of the LF-canonical hash instrument, cross-validated against the complete migration manifest (verification timestamp 2026-12-30, canon 284/0288, virgin-chain estate lpos_ariel_virgin_t6)

## Instrument verification — selftest layer

- LF-vs-CRLF canonical equality: PASS — canonicalization collapses line-ending texture exactly as doctrine requires
- Raw-CRLF divergence: PASS — non-canonical CRLF bytes hash DIFFERENTLY from canonical form, proving the doctrine is necessary not ceremonial: on Windows hosts (this lane, and plausibly binding-run hosts) naive byte-hashing would manufacture false mismatch verdicts against every artifact

## Cross-validation — the decisive result

**284/284 PASS, 0 FAIL**: every migration file in the canon chain, recomputed through the independent instrument (LF-canonical sha256), matches its manifest-recorded hash exactly. This single execution simultaneously verifies three things:

1. **The instrument is correct** — independent reimplementation of `canonicalizeMigrationSql` semantics produces byte-identical hashes to the production canonicalization across 284 diverse inputs (including the z-suffix legacy shapes and every era of migration authorship)
2. **The manifest is truthful at every row** — full hash-chain verification of the migration plane. This is strictly stronger than migration-census (count/head) verification: it proves not just that 284 migrations are recorded but that every recorded hash corresponds to the exact canonical bytes of the file in the tree. Migration truth component measured at maximum depth available pre-landing
3. **The virgin-chain estate is byte-faithful** — the manifest provisioned by the runner yesterday carries hashes that match canon tree bytes, closing the loop: tree bytes → runner canonicalization → manifest records → independent recomputation, all one chain

## Binding-run readiness registration

T6.3's instrument requirement is now satisfied with a proven instrument: at binding, binder artifacts recompute through exactly this machinery (scratch-resident, untracked — freeze-safe by construction since instrument never enters canon). The instrument's failure modes enumerated per doctrine: (a) it verifies hash correspondence, not artifact CORRECTNESS — a correctly-hashed wrong artifact passes; (b) JSON artifact canonicalization doctrine (key ordering, whitespace) is not yet exercised — migration SQL is the validated genus; binder-artifact genuses need their canonical-form doctrine confirmed at binding time against the emitter's own canonicalization; (c) the instrument trusts the tree it reads — tree-verify precedes artifact-verify in the binding sequence.

## Component board update

Component 2 (migration truth) already READY now carries maximum-depth measurement currency. Component 4 (hash-binding) gains its recomputation instrument proven. Instrument and transcript retained in scratch (freeze-safe: untracked, never committed).

Cert ~159.5h. Pre-landing preparation continues to discharge ahead of need.
