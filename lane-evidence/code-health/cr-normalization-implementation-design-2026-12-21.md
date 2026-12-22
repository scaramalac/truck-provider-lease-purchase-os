# CR normalization implementation design — pre-staged, not implemented (code-health, 2026-12-21)

Status: design-only pre-staging for the post-certification scan-hardening queue. Zero canon bytes
touched. Implementation awaits queue activation + two independent PASS reviews per standing discipline.

## Target surface (frozen since certification era)
Exactly 6 files, 1457 CR bytes total, zero drift across both certification pins:
- `lib/export-governance.ts` (blob 340f7dde at audit time)
- `lib/integrations/eld-gps-reference-mapping.ts` (blob 91cce064)
- 4 test files (inventory in `cr-surface-stability-pin-boundary-2026-12-20.md`)

## Provenance-clearance audit (executed 2026-12-21)
Question: does normalization invalidate byte-pinned evidence? Findings:
1. **No canon references to the two product-file blob hashes** outside this lane's own evidence
   (grep across lane-evidence/scripts/docs clean). Evidence binds scan verdicts and commit pins,
   not these blobs directly.
2. **Certification pins are commit-identity bound** — historical evidence references immutable
   commit/tree IDs of the pin era. Post-certification evolution never invalidates retrospective
   pins; the certification describes the bytes as measured, per the integration-is-not-satisfaction doctrine.
3. Conclusion: normalization carries **zero provenance-invalidation hazard** if executed as an
   ordinary reviewed change. The hazard is purely mechanical (below).

## Implementation design
1. **Byte transformation**: strip CR bytes; LF+content byte-identical otherwise. Verification proof
   shape: for each file, `git show HEAD:<file> | tr -d '\r'` must equal the proposed new blob exactly,
   and the diff must show line-count identity (only line-ending bytes differ).
2. **Windows autocrlf hazard** (lane doctrine `patch-application-autocrlf-hazard`): the commit must
   be constructed via blob objects (`git hash-object` + `git update-index --cacheinfo` or equivalent
   plumbing), never via worktree checkout-edit-add, because this host's autocrlf will re-materialize
   CR bytes in the working tree and the index edit may silently round-trip. Landing verification must
   compare the committed blob bytes, not worktree bytes — blob-bytes discipline per the fleet-adopted
   pin-extraction doctrine.
3. **Post-landing verification controls**:
   - repo-wide CR census before/after: 1457 → 0 on the product+test surface, zero CR introduced elsewhere
   - migration manifest sha256 unchanged (normalization touches no migration file — negative control)
   - typecheck + targeted test files green at the exact landing commit
4. **Sequencing constraint**: land as an isolated commit with zero semantic content — never batched
   with any logic change. Byte-transformation purity is what makes the review cheap and the
   verification proof decidable.

## Why this is worth doing at all
CR bytes are a standing false-positive generator for any byte-level scanning and a latent
cross-host divergence surface (the posix-pivot ruling exists because CR semantics differ across
host checkout modes). Normalization converts a permanent scan-noise floor into a one-time reviewed
byte transformation — after which any CR byte appearing in canon is itself a finding.
