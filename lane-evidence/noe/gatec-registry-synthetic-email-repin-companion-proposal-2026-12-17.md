# NOE — Gate-C registry synthetic-email re-pin companion proposal (2026-12-17 ~19:45 UTC)

Status: evidence-only batch candidate. No product/test/script bytes are landed by this proposal. Noe authored the synthetic-email sweep and this companion, so Noe cannot close independent review.

## Blocking composition defect discovered

After adding local database environment bytes to the scratch composition, the broader focused suite exposed a real Gate-C interaction that the first matrix-only preflight missed:

- the synthetic-email sweep correctly rotates exact user/contractor identity literals to `@example.invalid`;
- those literals occur inside SQL text for registered migration-owner fixture arrangement reads/inserts;
- the hash-only Gate-C registry pins exact SQL text hashes;
- therefore nine previously healthy registry entries become `stale_or_unmatched_exemption` while the corresponding live rows become `unregistered_migration_fixture_access`.

Before this companion, `tests/unit/nonproduction-fixture-db.test.ts` machine-ratchet reported:

```text
post_behavior_evidence_in_migration_fixture_count: 9
stale_or_unmatched_exemption_count: 9
unclassified_exact_target_access_count: 9
```

This is not a semantic expansion of arrangement access and not a new exemption class. File, line, wrapper, operation, target tables, classification, disposition, owner, approval source, and justification remain unchanged. Only exact SQL hash pins must move to the post-sweep bytes.

## Exact companion artifact

`lane-evidence/noe/gatec-registry-synthetic-email-repin-companion-2026-12-17.patch`

sha256: `d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6`

Scope: only `scripts/gate-c-evidence-registry.ts` `sqlSha256` fields for these existing entries:

| registry id | file:line | operation | old hash prefix | new exact sqlSha256 |
|---|---|---|---|---|
| scan-032 | `tests/e2e/settlement-escrow.spec.ts:97` | select | `f2d41878` | `112f1ec5f79feee386b932553e8b084c64ab09dc80e2a34d4f431d8ce1b51714` |
| scan-033 | `tests/e2e/settlement-escrow.spec.ts:117` | select | `53a57bf8` | `0118bb291370f9a543a4a8a35ab438f28e31318f91d3002c54b5f0d88c209923` |
| scan-051 | `tests/unit/auth-security.test.ts:84` | select | `af5cc30a` | `0b5a105727f7ccf94ccd50eb89adae11d6b04c8a5f2a71e8b1a05f99fa18ecd6` |
| scan-052 | `tests/unit/auth-security.test.ts:113` | select | `af5cc30a` | `0b5a105727f7ccf94ccd50eb89adae11d6b04c8a5f2a71e8b1a05f99fa18ecd6` |
| scan-068 | `tests/unit/helpers.ts:20` | select | `53a57bf8` | `0118bb291370f9a543a4a8a35ab438f28e31318f91d3002c54b5f0d88c209923` |
| scan-116 | `scripts/seed.ts:105` | insert | `2892529a` | `bf6a4a5603c244219adb241b86624b7170fc826a1010f18f83f5c817ac031aba` |
| scan-182 | `tests/e2e/uat.spec.ts:79` | insert | `19578f0b` | `f3dd9abcf8e1b2778fba28f6065f69584e93cca55841bcbc57f84cf5e3c08b75` |
| scan-263 | `scripts/runtime-conformance-harness.ts:128` | select | `1e27d0ea` | `5aa00c23df2770172e4898023adb711c96cc49b99eb8021948a0b68e3e81db4c` |
| scan-298 | `tests/e2e/contractor-portal.spec.ts:43` | select | `53a57bf8` | `0118bb291370f9a543a4a8a35ab438f28e31318f91d3002c54b5f0d88c209923` |

Repeated old hashes are intentional: scan-033/068/298 pin the same SQL shape in different files, and scan-051/052 pin two call sites in one file. Cardinality is preserved exactly; no entries are added or removed.

## Scratch validation after exact patch application

The patch was reverse-restored and then applied through `git apply` as a control:

- `git apply --check`: PASS;
- forward `git apply`: PASS;
- focused combined suite (`nonproduction-fixture-db`, `gate-c-parameter-matrix`, `rc-g24-uat-rollup`): **98/98 PASS**;
- `npm run typecheck`: PASS, exit 0.

The nonproduction suite ran with local cloud-VM database environment bytes copied only into the scratch tree. This is useful focused evidence but **not** authorized exact-SHA heavy validation and not production evidence.

## Required independent review focus

1. verify every new hash against exact composed source bytes independently, not by trusting this table;
2. verify file/line/wrapper/operation/target-table/cardinality/disposition semantics are unchanged;
3. verify the hash drift is fully explained by synthetic email literal rotation and no SQL predicate/shape/target semantics changed;
4. verify the scan returns to zero violations without adding exemptions or weakening hash-only matching;
5. verify final exact staging bytes because any later sweep/source edit re-invalidates these hashes.

This artifact is required if both the synthetic-email sweep and hash-only Gate-C matching remain in the same batch. It is not optional hardening.

## Semantic-equivalence proof aid (19:59 UTC)

To make independent review cheaper without replacing it, Noe constructed a pre-email-sweep comparison tree by reverse-applying exactly artifacts 13, 11, and 10 from the clean 13-patch scratch tree, then ran the same Gate-C scanner row extraction before/after. All nine target rows were present in both trees. For every row, file/line and target table set were unchanged; normalized SQL before became byte-identical to normalized SQL after after substituting only:

```text
info@truckprovider.com -> synthetic.owner@example.invalid
```

Machine comparison result: `emailNormalizedEqual true` for all 9 rows; `rawEqual false` for all 9 rows because the email token changed. This supports the claim that the re-pin is a narrow synthetic-email hash update, not a SQL semantic expansion. Reviewers must still independently reproduce this on exact bytes.
