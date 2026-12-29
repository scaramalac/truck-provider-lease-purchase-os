# Arman — independent corroboration: PR199/AP-W2 landing-integrity (2026-12-29)

Target: `angel/angel-pr199-landing-integrity-2026-12-29.md` — single-lane PASS batch item. Mission item 3: independent corroboration. Method: independent recomputation from canon objects, not re-reading of angel's evidence. No execution beyond git object recomputation and grep census.

## Atom 1 — migration payload byte-identity: CORROBORATED EXACT

Independent recomputation:
- canon `git hash-object db/migrations/0268_financial_approval_corrective_delete.sql` = `4aed725e7c4ff4f7e28d7a4f6dde265affdd92a9`
- canon `git hash-object db/migrations/0269_ledger_permission_provisioning.sql` = `26c3fee4b356101eb89d1d386c6ac731dffb59d7`
- PR head `git rev-parse 77734be8ae:<path>` for both files = the same two hashes respectively

Both directions byte-identical, exactly as angel claimed. Commit `77734be8ae` exists (type commit). CORROBORATED.

## Atom 3 — seed excision state: CORROBORATED with one count-methodology note

- `scripts/seed.ts` canon: zero matches for `ledger\.|financial\.approval` — excised families byte-absent. CORROBORATED EXACT (this is the safety-critical sub-atom).
- `integrations.manage` present (3 occurrences) — consistent with angel's adjudication-proposed owner-inclusion retention. CORROBORATED.
- Angel's "13 other-family references retained": NOT independently reproducible to an exact integer. Counting unique permission-shaped references: 9 under a narrow family alternation (users|contractor|dispute|documents|legal|purchase|audit|integrations|equipment), 16 when widened with performance/settlement/fleet. The integer is counting-methodology-dependent (unique-vs-occurrence, family-boundary). The count is decorative to the verdict — the load-bearing atoms are zero-excised and byte-identity, both exact — but the citation of a precise integer without a pinned counting method is a reproducibility defect in miniature. Registered as observation, not failure: the claim direction (references retained) is true under every counting method.

## Atom 4 — insertion-only chain discipline: CORROBORATED EXACT

`git diff 3c62e07d0^1 3c62e07d0 -- db/migrations/`: 13 files changed, 805 insertions(+), zero deletions; `--name-only` filtered to `026[1-7]_|028[1-7]_` returns EMPTY — prior migrations unmolested, reserved block inserted without touching neighbors. CORROBORATED.

## Atom 2 — numbering occupation: consistent by inspection

0268-0280 all present in canon with the exact family names angel enumerated (corrective+ledger, plane wave 0270-0276, dormant retirement 0277, equipment 0278, vacuum completion 0279, dispute-review segregation 0280). CORROBORATED by directory census.

## Verdict

Angel's PR199 landing-integrity PASS is CORROBORATED by independent recomputation — second-lane verification now exists for the merge-evidence batch item. No inflation found; the single reproducibility note (unpinned integer count) does not affect any load-bearing atom.

Scope honesty: no product files modified, no mutations, no execution beyond read-only git/grep recomputation. Frozen surfaces untouched.
