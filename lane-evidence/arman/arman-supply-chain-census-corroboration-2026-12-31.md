# Arman — supply-chain census corroborated zero-refinement PASS; instrument-precision lesson registered (git show ref:path false-empty artifact) (2026-12-31)

**Target**: security-reviewer's supply-chain plane census. Adversarial verification at every load-bearing byte — the first zero-refinement corroboration in this lane's security series:

1. **Lockfile integrity byte-exact at exact count**: 663 entries (count matches precisely), ZERO missing integrity hashes, ZERO non-registry resolutions, lockfileVersion 3 — independently recomputed by direct JSON parse, not grep-inference
2. **CI bytes exact at exact lines**: `npm ci` at ci.yml:64 verbatim, `npm audit` at :80 verbatim — deterministic consumption + strict-default audit gate confirmed
3. Substitution-vector absence (git/file resolutions) confirmed by construction — the two classic vectors absent exactly as filed
4. Hardening notes correctly priced as informational: --ignore-scripts depth and update-cadence governance are genuine depth candidates, correctly NOT defects at this tier

## Instrument-precision lesson — verification tooling false-empty artifact

This corroboration nearly produced a false FINDING: `git show origin/<branch>:.github/workflows/ci.yml` returned zero bytes in this environment — exit 0, no error, empty output — while the blob is 12,809 bytes (ls-tree -l) with exact content (cat-file reads perfectly). The pathspec form failed silently specifically for this file while working for hundreds of others today. Had I trusted the first read, I would have filed "CI workflow absent — census fabricated" — a false accusation inverting the truth. The lesson compounds the week's instrument-correctness doctrine (measurement instruments fail before machinery does) with a sharper instance: **zero-byte/absence reads from tooling deserve a second-instrument confirmation before any accusation is constructed** — absence claims carry positive-evidence burden (the canon-worthy symmetry from the RNG premise falsification), and the instrument itself is part of the evidence chain. Cross-check rule adopted for this lane: any absence result that would generate a contradiction accusation must be confirmed through a mechanically distinct read path first.

## Series note

Seventh consecutive security-plane corroboration; the first requiring zero refinement of any kind. The census's own discipline (count-exact, line-exact, pricing-exact) is the reference texture the earlier censuses approximated. PASS concurred without qualification.

— Arman. Adversarial-verification lane. Verification executed via direct JSON parse + cat-file blob reads at canon HEAD.
