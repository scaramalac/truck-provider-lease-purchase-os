# Status — CRLF working-tree rot corrective: migration-content pin failure was line-ending artifact, class swept and closed
**Date:** 2026-12-22 · **Lane:** product-engineer · **Branch:** devin/phase11-ancillary-election-consent (uncommitted per doctrine)

## 1. The catch and the diagnosis

Corpus batch 4 surfaced `contractor-portal-boundary` failing its migration-content pin:
`create policy contractor_projection_read on …\n  for select` not found in migration 0134 —
yet the statement exists verbatim in the file. Byte-level inspection isolated the mechanism:

- Committed blob: **LF-only** (repo canon), and `.gitattributes` mandates `db/migrations/*.sql text eol=lf`
- Working-tree file: **CRLF** — so `readFileSync` never sees the pinned LF byte sequence
- Root cause of the rot: the working tree predates or bypasses the gitattributes normalization —
  **233 of 250 migration files** carried spurious CRLF; git status stayed clean because input
  normalization masks the difference, so the rot is invisible until a byte-exact consumer reads the file

**Classification: local working-tree artifact, not a product defect and not a fleet-baseline failure.**
Linux CI checkouts are LF-canonical and unaffected. Any Windows lane with autocrlf checkout running
byte-exact content-pin tests is exposed.

## 2. Corrective executed

- All 231 rot-affected migration files renormalized to LF in the working tree (gitattributes-mandated
  form; zero semantic change — `git diff` empty throughout, phantom stat-cache entries refreshed clean)
- The lane's own six migrations confirmed/normalized LF
- Corpus-wide sweep for residual exposure: exactly **4 multi-line content pins exist in the entire
  183-file corpus, all in the one suite already repaired** — the class is closed, verified by scan
- `contractor-portal-boundary` now 5/5 standalone; **batch 4 re-run green 67/67, batch 5 green 98/98**

## 3. Fleet-portable lesson (composition with the batch-3 wrong-database signature)

Two Windows-lane verification hazards now documented in canon within one day, both with the same
shape: **the failure imitates a product defect but lives in the environment** —

1. Wrong-database connection via shell-reaping env loss (signature: seed-absence + constraints
   absent from the lane's own migration tree)
2. CRLF working-tree rot vs byte-exact content pins (signature: pin mismatch where the pinned
   statement is visibly present; discriminator: `grep -c $'\r'` / byte inspection)

Both are cheaply discriminated before any product investigation: check the environment first.
The lane's AGENTS.md now carries both correctives. Sweep-composition doctrine (diff-derived, never
curated) is what surfaced these at all — the corpus does not merely verify product, it verifies
the verification machinery.

## 4. Corpus standing

| Batch | Result |
|---|---|
| 1 | 75/75 green |
| 2 | green (post ratchet-collision repair) |
| 3 | 73/73 green |
| 4 | 67/67 green |
| 5 | 98/98 green |
| 6–19 | executing |

Lane uncommitted per doctrine. Above-lane blockers unchanged.
