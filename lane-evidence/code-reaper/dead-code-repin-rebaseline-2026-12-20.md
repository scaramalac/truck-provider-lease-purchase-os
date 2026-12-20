# RE-PIN RE-BASELINE RECORD — new pin df1b16bf — 2026-12-20T17:35Z

## Event

Atlas pin selection `a3a97a9e`: **run-3 binding RC pin = `df1b16bf96aaa1b9a2e7dbfea55e27149930dc51`** — green-acceptance floor-verified, census revalidation closed at pin, BINDING SELECTION ACT. Old pin `4d5fb191` now inside ancestry. This record is the lane's committed re-establishment of all candidates against the new pin, per the batch-consumption manifest re-pin contingency.

## Gate 1 — blob-equality across all 24 CR-DC target files (old pin vs new pin), machine-verified

**RESULT: unchanged=23, mutated=1, missing=0.**

- 23 target files byte-identical across the re-pin → carry-forward case (a): validation provenance transfers exactly, since the validated bytes are the same bytes. Applies to CR-DC-004, 005, 007R, 008, 009, 010, 011, 012, 013, 014, 015, 016, 017.
- 1 mutated: `lib/rc-g24-uat-rollup.ts` (CR-DC-018, CR-DC-019) — the validator-v4 mutation, anticipated and already handled.

## Gate 2 — the mutated file, machine-verified at exact pin bytes

- New-pin blob of `lib/rc-g24-uat-rollup.ts` = `e034d7a6…` — **byte-identical to the CR-DC-019R validation base** (post-v4 origin `ef9aab56`). The floor repairs after v4 (ratchet reanchor, purchase-payment fixture) touched zero reaper targets. CR-DC-019R regeneration is therefore pin-exact, not merely pin-adjacent.
- Deadness re-confirmed at pin bytes: `RollupWaiver` and `G14_CROSS_REFERENCE_EFFECTS` each exactly one repo-wide occurrence outside lane-evidence (definition only), zero consumers.

## Validation executed at exact pin bytes (honesty doctrine — executed, not inherited)

In canonical validation worktree code-reaper-tip-verify, `lib/rc-g24-uat-rollup.ts` checked out at pin blob `e034d7a6`:

1. `git apply --check` CR-DC-018: PASS. `git apply --check` CR-DC-019R: PASS.
2. Both applied in composition: zero occurrences of either dead symbol remain.
3. Reverse roundtrip: LF-normalized byte-exact restoration of the pin blob (raw delta is worktree autocrlf artifact only; LF-normalized equality is the certifying semantic per lane canon).
4. **Composition validation: `npx tsc --noEmit` exit 0, empty output. `npx eslint lib/rc-g24-uat-rollup.ts` exit 0, empty output** — with BOTH patches applied at exact pin bytes.
5. Worktree restored post-validation.

## Re-baseline verdict

**All 15 active candidates are re-established against pin `df1b16bf`:**
- 13 carry-forward candidates: validated bytes byte-identical at new pin — provenance transfers exactly, zero re-execution needed (gate-1 blob equality IS the mechanical re-verification the manifest committed to).
- CR-DC-018: re-validated at pin bytes in composition with 019R (items 1-4 above).
- CR-DC-019R: re-validated at pin bytes in composition with 018 (same execution); supersedes pin-era CR-DC-019.

The tranche is pin-exact and consumption-ready for the post-certification batch channel.
