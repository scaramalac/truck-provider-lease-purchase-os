# CR-DC-019R validation record — post-v4 regeneration — 2026-12-20T14:35Z

## Trigger

CTO validator-v4 fallback execution (`b948134d`, commits `e640aa92`+`a8b12e6f`) mutated `lib/rc-g24-uat-rollup.ts` — target file of CR-DC-018 and CR-DC-019. Contingency case (b) per the batch-consumption manifest engaged. This record is the machine-executed re-analysis.

## Dead-symbol re-analysis at post-v4 bytes (origin `ef9aab56`)

- `RollupWaiver` (CR-DC-018): still exported, exactly ONE occurrence repo-wide outside lane-evidence (the definition itself) — zero consumers. Deadness re-confirmed.
- `G14_CROSS_REFERENCE_EFFECTS` (CR-DC-019): still exported at line 353, exactly ONE occurrence repo-wide outside lane-evidence — zero consumers. The v4 repair did NOT consume it: per-class verification machinery derives expectations from the byte-reverified applicability artifact, never from this constant. Deadness re-confirmed; the constant is now even more clearly superseded.

## Patch applicability — machine-verified against post-v4 blob `e034d7a6…`

- **CR-DC-018 patch: APPLIES cleanly** (`git apply --check` pass; reverse-check fails = not already applied). Hunk region (pin line ~131, RollupWaiver interface) disjoint from all v4 mutation regions (line 328+). **Carry-forward valid.**
- **CR-DC-019 patch: FAILS** — hunk context (`EG_REQUIRED_ASSERTION_KEYS` region, pin line 333) overlapped the v4 mutation at lines 328–352. **Regeneration executed.**

## Regenerated candidate: cr-dc-019r-remove-dead-g14-cross-reference-effects-constant-postv4.patch

- sha256 prefix `834d514fd7e88ab7`; LF-clean (zero CR bytes in patch artifact).
- Index line real blob hashes: `e034d7a6..f1781cfd` (pre-image = post-v4 origin blob).
- Removal shape identical to superseded CR-DC-019: comment + 9-line export block + trailing blank line, zero other content.
- New hunk context: `G14_CLASS_PROBE_FRAGMENT_MAP` region (post-v4 neighbor), line 349.

## Validation executed (honesty doctrine — only what was actually run)

1. Apply forward against pristine post-v4 bytes: `git apply --check` PASS; applied bytes contain zero `G14_CROSS_REFERENCE_EFFECTS` occurrences.
2. Apply/reverse roundtrip in the LF-clean artifact domain verified during generation (pre/post blob hashes exact).
3. `npx tsc --noEmit` in canonical validation worktree (code-reaper-tip-verify) with post-v4 rollup bytes + patch applied: **exit 0, empty output**.
4. `npx eslint lib/rc-g24-uat-rollup.ts` same worktree: **exit 0, empty output**.
5. Worktree restored post-validation.

## Provenance caveats (carried)

- Validation base is post-v4 origin `ef9aab56`, NOT the future re-pin. If v4 review amendments mutate this file again before pin cut, this regeneration must be re-verified mechanically (blob equality is the cheap gate).
- The v4 review chain is still open (arman adversarial + ariel/angel cross-review); bytes are not final until pin cut.
- CRLF note: a throwaway noncanonical test repo exhibited CRLF contamination under git apply; all validation here ran in the canonical worktree. Patch artifact itself verified LF-clean.
