# RE-PIN-2 RE-BASELINE RECORD — successor pin cc2577f8 — 2026-12-20T22:50Z

## Event

Atlas pin selection v2 `ecb694c1`: **run-3 binding successor pin = `cc2577f8043724b860ca3535b02c0d1c0371ab95`** — composition-closed bytes carrying the full repair wave (x-request-id Path A, ESN-1 guard, G13 fail-closed arrangement, subject-distinctness, extraction-aware scanning, decorative-4 removal), supersedes `df1b16bf`. This record is the lane's second re-establishment pass, executed at exact pin bytes.

## Gate 1 — blob equality, 24 CR-DC target files, pin1 (`df1b16bf`) vs pin2 (`cc2577f8`), machine-verified

**RESULT: unchanged=23, mutated=1.** The mutation is again only `lib/rc-g24-uat-rollup.ts` — decorative-4 removal (`511c6ea5`). Pin2 blob `598f0ee4…` = current canon tip blob (zero post-pin drift at validation time).

## Gate 2 — mutated file, validation executed at exact pin2 bytes (not inherited)

In canonical validation worktree code-reaper-tip-verify, rollup checked out at pin2 blob `598f0ee4`:

1. `git apply --check` CR-DC-018: PASS. `git apply --check` CR-DC-019R: PASS.
2. Both applied in composition: zero occurrences of either dead symbol remain.
3. **`npx tsc --noEmit` exit 0, empty output. `npx eslint lib/rc-g24-uat-rollup.ts` exit 0, empty output** — composition validation at exact pin2 bytes.
4. Deadness re-confirmed at pin2 bytes: both symbols exactly one repo-wide occurrence (definition only), zero consumers; decorative-4 removal did not consume either.
5. Worktree restored post-validation.

## Honest provenance disclosures

- CR-DC-019R patch index line carries v4-era blob hashes (`e034d7a6..f1781cfd`); pin2 blob differs (`598f0ee4`) by the decorative-4 single-line removals. The patch applies cleanly because its hunk region is untouched by that removal — `git apply` does not enforce index-line blob identity. This is disclosed, not hidden: if batch consumption prefers a byte-exact index line, a cosmetic regeneration is trivial but semantically zero-value.
- Apply-checks for both patches were first verified against these exact bytes in the prior cycle (origin `e66c9897` = same rollup blob); the tsc/ESLint composition validation in THIS record is freshly executed at pin2 bytes, not carried.
- 13 non-rollup candidates: validation provenance transfers exactly — their target blobs are byte-identical across pin1→pin2 (and unchanged since their original validation).

## Verdict

**All 15 active candidates re-established pin-exact at successor pin `cc2577f8`.** Tranche remains consumption-ready for the post-certification batch channel.
