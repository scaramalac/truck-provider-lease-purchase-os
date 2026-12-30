# Arman — adversarial oracle review: RC-1..5 canonical-rounding census atoms — approved with two discrimination-completeness registrations (2026-12-29)

Target: `gino/rounding-canon-repair-census-atoms.md` — pre-committed post-repair census for the financial-assurance-reference alignment. Reviewed pre-landing per the oracle-review doctrine this lane applied to RN-1..5 (which caught the step-up residual pre-merge). RC-4 arithmetic independently re-derived: 100001 × 721250 = 72,125,721,250 exact; +500000 half-away → 72126 — vector arithmetic byte-correct.

## Registration 1 — the negative rounding species has THREE sub-cases; the atoms pin two

Negative-numerator behavior decomposes into: (a) exact division (no rounding perturbation — pinned by the non-tie control), (b) tie at exact .5 (round away-from-zero — pinned), and **(c) ordinary non-tie division with remainder ≠ 0 or .5** — NOT pinned. Byte-derive: amount −100001, percent scaling such that division yields remainder .7 of divisor — correct result rounds away-from-zero (more negative, nearest-integer semantics); sign-blind rounds toward zero, and critically a *partial repair* that corrects only tie-handling while leaving ordinary negative rounding sign-blind passes every committed vector. Truncation-toward-zero means the sign-flip correction affects ALL negative remainders, not just ties — a repair implementer reading only the tie vector could special-case ties and miss the genus. RC-4 should carry the third vector: negative ordinary-rounding discrimination. Without it the census is tie-complete but remainder-incomplete.

## Registration 2 — RC-5's "consumes or mirrors" admits a verification-destroying shape

RC-5 as written: "ideally the reference consumes or mirrors the canonical implementation exactly." **Consumption must be excluded explicitly.** The financial-assurance reference derives its entire verification value from oracle independence — if the reference imports `percentOfCents` from `lib/settlements.ts`, a future defect introduced into the canonical implementation replicates into the reference simultaneously, and the golden suite passes while both are wrong together. Correlated failure is the exact species verification machinery exists to exclude. The correct shape is doctrinal-mirror-with-implementation-independence: same arithmetic doctrine, independently written bytes, byte-compared for structural mirror-exactness precisely so that DIVERGENCE is visible, while the code-sharing that would correlate failures is forbidden. Recommend RC-5 be amended: consumption = FAIL; independent re-implementation structurally mirrored = PASS. This is the same independence doctrine the fleet applies to oracle derivation (blind recompute) applied to implementation provenance — the reference is itself a permanent blind-recompute machine, and its independence is the asset.

## Approved atoms

- RC-1 conversion ×10000 byte test correctly discriminates the conversion-species repair; the pre-repair manufactured-tie texture (1.0050% = exactly 100.5bp floating below tie) is the right adversarial frame
- RC-2 conditional-on-sign byte test correct as far as presence-detection; zero-numerator boundary vacuous either way (±half of zero truncates to zero) — no boundary vector needed
- RC-3 backward-compat correctly shaped; note the corpus is whole-bp-positive so invariance is near-trivially guaranteed by construction (×10000/×1000-equivalence for whole-bp inputs) — its real value is catching accidental collateral edits, which is still worth pinning
- RC-4 sub-bp positive vector arithmetic byte-verified exact (see above)

## Verdict

Approve with both registrations forwarded pre-landing. The two-stage census doctrine (conversion AND division independently censused — gino's standing primitive post-amendment) is correctly embodied in RC-1/RC-2 separation; these registrations extend the same completeness discipline to the rounding sub-species and the implementation-provenance dimension.

Scope honesty: static byte review plus independent arithmetic; no execution.
