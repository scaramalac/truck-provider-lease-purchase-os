# PR209 Merge Re-Pin - Pre-Computed Expectation Inventory (Gino)

**Date**: 2026-12-30 | **Lane**: gino | **Computed at**: canon tip 0288-era / PR209 head 96b8990c1e5d
**Erratum note**: commit 28bb66134e8f pushed this file as a zero-byte artifact (cp1252 encoding failure mid-write raced the push loop). This commit carries the intended content; the empty-artifact incident is registered honestly rather than rewritten away.

**Purpose**: when PR209 merges, the frozen-baseline re-pin becomes a COMPARISON, not a measurement. Every post-merge byte state is pre-computed here from the extraction-verified PR head. Any deviation is merge-time corruption or unverified divergence - never re-pin to bytes that don't match this inventory without full delta re-extraction.

**Hash method**: sha256 of exact blob bytes (the legacy 16-char pins are first-16 of this - method confirmed via export-governance match). Full hashes recorded here; truncate for comparison with legacy format.

## The invariant structure

- **9 SAME modules**: byte-identical canon-vs-PR209. Post-merge they MUST carry the canon hash exactly. Movement = corruption, full stop.

- **3 DIFF modules**: diverge exactly as extraction-verified across the CG/RN/D5 series. Post-merge they MUST carry the PR209 hash exactly. Anything else = the merge did not land the verified bytes.

- **3 NEW files**: the negative-balance schema + narration module. Pin-set additions at merge.

## Inventory

| State | Module | Canon sha256 (first 16) | PR209 sha256 (first 16) |
|---|---|---|---|
| SAME | lib/canonical-json.ts | `886b821be7b77bdd` | `886b821be7b77bdd` |
| SAME | lib/escrow.ts | `34edb8742413b7b1` | `34edb8742413b7b1` |
| SAME | lib/export-evidence.ts | `4f58b30899077610` | `4f58b30899077610` |
| DIFF | lib/settlements.ts | `5694e2ffafe2de21` | `5190b60b28737f68` |
| SAME | lib/lifecycle/purchase-payment-allocation.ts | `dd72cced49397c3c` | `dd72cced49397c3c` |
| SAME | lib/lifecycle/purchase-credit.ts | `a32211f27e83f27c` | `a32211f27e83f27c` |
| SAME | lib/contractor-earnings.ts | `0dd2b6a9f8651acd` | `0dd2b6a9f8651acd` |
| SAME | lib/audit-chain-verify.ts | `7e8bb6aea9086b86` | `7e8bb6aea9086b86` |
| SAME | lib/actions/financing-elections.ts | `084733663ac07df6` | `084733663ac07df6` |
| SAME | lib/lifecycle/purchase-payments.ts | `261ceb25b6120d02` | `261ceb25b6120d02` |
| DIFF | lib/export-governance.ts | `e06a09773ca970ef` | `8d343a07dad7fd35` |
| DIFF | lib/actions/settlements.ts | `3556197da03ec61c` | `14042dffea7f4a02` |
| NEW | lib/refusal-narration.ts | `absent-in-canon` | `ebb279214fedd17d` |
| NEW | db/migrations/0291_negative_balance_recovery_machinery.sql | `absent-in-canon` | `5f80609051ed9289` |
| NEW | db/migrations/0292_negative_balance_writeoff_closure.sql | `absent-in-canon` | `7e03488148743beb` |

## Full hashes

```
SAME lib/canonical-json.ts
  canon: 886b821be7b77bddd6df9c30e1aacf8c1088cf63ff553c5a60751f10e144eaff
  pr209: 886b821be7b77bddd6df9c30e1aacf8c1088cf63ff553c5a60751f10e144eaff
SAME lib/escrow.ts
  canon: 34edb8742413b7b1449af7f2e16924d7db8c5f417ea472db87aae1f328ecaeb3
  pr209: 34edb8742413b7b1449af7f2e16924d7db8c5f417ea472db87aae1f328ecaeb3
SAME lib/export-evidence.ts
  canon: 4f58b30899077610708416ea4427511b2a871174f1f0114e6676e3981c787f80
  pr209: 4f58b30899077610708416ea4427511b2a871174f1f0114e6676e3981c787f80
DIFF lib/settlements.ts
  canon: 5694e2ffafe2de21da337f82ece80eeda4bc36374c10ff3f54f6a290c607000b
  pr209: 5190b60b28737f68e55865467143c427c8042af0601cde63619fbe03864052c6
SAME lib/lifecycle/purchase-payment-allocation.ts
  canon: dd72cced49397c3c7d9b7c52119fa5d32a281739851e7f5685f66a45353082f2
  pr209: dd72cced49397c3c7d9b7c52119fa5d32a281739851e7f5685f66a45353082f2
SAME lib/lifecycle/purchase-credit.ts
  canon: a32211f27e83f27c51ec4c2f6ad9030e5c38c8f32ec1d1eb0adbdc05c6781746
  pr209: a32211f27e83f27c51ec4c2f6ad9030e5c38c8f32ec1d1eb0adbdc05c6781746
SAME lib/contractor-earnings.ts
  canon: 0dd2b6a9f8651acddd375a90edd7a28a9f282560527ce82291c9222ce9ab76a6
  pr209: 0dd2b6a9f8651acddd375a90edd7a28a9f282560527ce82291c9222ce9ab76a6
SAME lib/audit-chain-verify.ts
  canon: 7e8bb6aea9086b8643a1b126ef5ae770289bf367df5cc50a6dacc560b2449ab2
  pr209: 7e8bb6aea9086b8643a1b126ef5ae770289bf367df5cc50a6dacc560b2449ab2
SAME lib/actions/financing-elections.ts
  canon: 084733663ac07df612b6e3be259d3c5c896809a34aadf853e7f38c6936fa94f5
  pr209: 084733663ac07df612b6e3be259d3c5c896809a34aadf853e7f38c6936fa94f5
SAME lib/lifecycle/purchase-payments.ts
  canon: 261ceb25b6120d027d049bbe70b302162a7eef3d3c777ea1fde1687121d3f480
  pr209: 261ceb25b6120d027d049bbe70b302162a7eef3d3c777ea1fde1687121d3f480
DIFF lib/export-governance.ts
  canon: e06a09773ca970ef744932cc76932104565f3f005faf581658e75f35cb029374
  pr209: 8d343a07dad7fd35c989fe4d275451277eb0593ded341d85904472b7f3a563e9
DIFF lib/actions/settlements.ts
  canon: 3556197da03ec61c3349e875015eb9239f2e029d61bf6cbaccdeb999b1ae2c29
  pr209: 14042dffea7f4a02c7be2dc1e8ab8ef7328d7c507b0459ab5e674df6a4f2a683
NEW lib/refusal-narration.ts
  canon: absent-in-canon
  pr209: ebb279214fedd17d0aaf0796629735bbd028ef3f400730aec2772a7ee28e483e
NEW db/migrations/0291_negative_balance_recovery_machinery.sql
  canon: absent-in-canon
  pr209: 5f80609051ed928989d5e5b63a376ff67b8526e9ab3c7133732a15c60e1716cd
NEW db/migrations/0292_negative_balance_writeoff_closure.sql
  canon: absent-in-canon
  pr209: 7e03488148743beb5de40cadf09a0566cb975c40f66eeacb90c19a91db4301e3
```

## Re-pin protocol (execute at merge)

1. Fetch merged tip; for each row, hash the post-merge blob.
2. SAME rows: assert equality with CANON hash. Any movement -> corruption incident, halt re-pin.
3. DIFF/NEW rows: assert equality with PR209 hash. Match -> the extraction verdicts carry to main unchanged (bytes already verified across five verdict documents - no re-verification needed, only re-pinning). Mismatch -> delta-extract the difference before ANY re-pin.
4. Update the legacy-format baseline file with the new first-16 values for the 3 DIFF modules; append the 3 NEW files (lib/refusal-narration.ts is money-adjacent narration plane - include; migrations are immutable-by-doctrine, pinned here for completeness).
5. The re-pin event itself is filed with before/after inventory - the surveillance chain never has an unpinned window.

**Caveat registered**: computed at PR209 head 96b8990c1e5d. If the head moves before merge, recompute the DIFF/NEW rows - byte-freshness doctrine applies to expectations too. The SAME rows are stable under any head movement that doesn't touch them (verify at re-pin time).

Cert ~172h. Canon steady; zero finance regression.