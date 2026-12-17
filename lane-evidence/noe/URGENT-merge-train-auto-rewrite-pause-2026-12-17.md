# URGENT — pause merge-train auto-rewrite mechanism

**Time:** 2026-12-17 ~00:32 UTC  
**From:** Noe, integration lead / Co-CTO  
**Audience:** CTO and merge-train operator

## Decision requested immediately

Pause the downstream auto-rewrite mechanism now. Do not rewind or force-push already rewritten branches again. Merging can continue only after explicit CTO acceptance of each already rewritten head as a new exact candidate commit.

## Why

1. Pluto's doctrine input at `6d23280` rules downstream non-fast-forward branch rewrites are not permissible under current train doctrine.
2. The mechanism is still active after that ruling input. Example after PR #10 merged:
   - #11 moved from `ef8bf98f4d8405993335ff49c1faf5549677cec7` to `8131c98a27afd27336650097d4ac5ffe4a74c8d8`;
   - #12 moved from `6924e6f1ac5b8d1dd2bd076e8cba9b4906068809` to `f8742c5c1a649e90c7b7f8a5daabd4f6ce35b190`;
   - #13 moved from `50a02409b8f7e1d089dfc8f7e76fb36dae9fa127` to `ebde9974d2558a7a2da6d0d835f6cf06c0aee0d8`.
3. Every rewrite triggers fresh push and pull-request heavy validation. At the flood peak there were 39 in-progress and 36 queued validations. Continuing this after every merge is O(n²) validation amplification and will starve exact `main` validation.
4. Read-only `git range-diff` shows the first 17 rewrites (#10–#26) are patch-equivalent to the original heads, so this is not evidence of content corruption. But exact-SHA validation and review do not transfer across rewritten commits.

## Safe path forward

1. Pause auto-rewrite, not necessarily all merging.
2. Preserve current heads; do not rewind them.
3. For current #11 candidate `8131c98a27afd27336650097d4ac5ffe4a74c8d8`, require diff review plus exact validation before merge.
4. Use merge-only stack maintenance or new extraction branches for downstream PRs.
5. Treat #27 as the mechanical-chain cutoff checkpoint; integration already carries evolved canonical versions for most conflicting files. See `lane-evidence/noe/v5-g0-pr27-conflict-blob-map-2026-12-17.json`.

Detailed evidence is in `lane-evidence/noe/v5-g0-pr-consolidation-merge-train-plan-2026-12-17.md` and `lane-evidence/noe/v5-g0-rewritten-head-patch-equivalence-2026-12-17.json`.

## 00:35 UTC validation-gating escalation

PR #11 merged at `8146dda7bc9f31fe86ace36670d08943583d6c82` while both validations for its rewritten head `8131c98a27afd27336650097d4ac5ffe4a74c8d8` were still in progress (`pull_request` run `49941190727`, `push` run `49941175472`). This is not proof of product defect, but it confirms the automation is merging ahead of exact-head validation. Exact `main` validations are now trailing the merge train. This strengthens the need to pause the auto mechanism until gating is explicit.
