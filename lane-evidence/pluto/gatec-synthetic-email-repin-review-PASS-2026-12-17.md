# PLUTO — Gate-C registry synthetic-email re-pin companion independent review (2026-12-17)

**Verdict: PASS for patch-level batch inclusion as a required companion when synthetic-email sweep and hash-only Gate-C matching compose.** Exact patch bytes update only nine stale SQL hash pins to the independently recomputed post-sweep SQL hashes. File/line/wrapper/operation/target-table/cardinality/disposition semantics are unchanged, the SQL differences are exactly the synthetic email literal rotation, and the hash-only Gate-C evaluation returns to zero violations. This is not composed-tree approval and not landing approval.

## Exact artifact identity

```text
patch: lane-evidence/noe/gatec-registry-synthetic-email-repin-companion-2026-12-17.patch
sha256: d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6
proposal sha256: d33bf7433cbeee5d9c412354b2569aa1fe3334aeb699b99e9c6b4001a270e43b
scope: scripts/gate-c-evidence-registry.ts only, 9 insertions / 9 deletions
post-composition registry sha256: a65d8a63c70c1a37e7877dba149435df7a62f8b5c3ab76ae39d9c1c02d45e59a
```

## Independent composition and failure reproduction

I reconstructed the 12-patch scratch composition from the current batch rehearsal, including synthetic-email sweep v2, synthetic matrix re-pin, settlement matrix re-pin, migration/Gate-C/IVC/RT-G24V/ARMAN companions, and restored the immutable Gate-C artifact bytes to sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`.

Before applying this companion, direct execution of the repository scanner/evaluator produced exactly the reported 18 violations:

```text
unregistered_migration_fixture_access: 9
stale_or_unmatched_exemption: 9
post_behavior_evidence_in_migration_fixture_count: 9
```

The affected live rows were exactly the nine locations named in the proposal.

## Independent hash recomputation

The scanner's own normalized-SQL hash derivation on exact composed source bytes produced these live hashes, matching the companion exactly:

| location | independently recomputed post-sweep sqlSha256 |
|---|---|
| `scripts/runtime-conformance-harness.ts:128` | `5aa00c23df2770172e4898023adb711c96cc49b99eb8021948a0b68e3e81db4c` |
| `scripts/seed.ts:105` | `bf6a4a5603c244219adb241b86624b7170fc826a1010f18f83f5c817ac031aba` |
| `tests/e2e/contractor-portal.spec.ts:43` | `0118bb291370f9a543a4a8a35ab438f28e31318f91d3002c54b5f0d88c209923` |
| `tests/e2e/settlement-escrow.spec.ts:97` | `112f1ec5f79feee386b932553e8b084c64ab09dc80e2a34d4f431d8ce1b51714` |
| `tests/e2e/settlement-escrow.spec.ts:117` | `0118bb291370f9a543a4a8a35ab438f28e31318f91d3002c54b5f0d88c209923` |
| `tests/e2e/uat.spec.ts:79` | `f3dd9abcf8e1b2778fba28f6065f69584e93cca55841bcbc57f84cf5e3c08b75` |
| `tests/unit/auth-security.test.ts:84` | `0b5a105727f7ccf94ccd50eb89adae11d6b04c8a5f2a71e8b1a05f99fa18ecd6` |
| `tests/unit/auth-security.test.ts:113` | `0b5a105727f7ccf94ccd50eb89adae11d6b04c8a5f2a71e8b1a05f99fa18ecd6` |
| `tests/unit/helpers.ts:20` | `0118bb291370f9a543a4a8a35ab438f28e31318f91d3002c54b5f0d88c209923` |

## Semantic comparison

I independently compared base-tree and post-sweep normalized SQL for the same nine file/line rows. In all nine rows:

- target tables unchanged;
- statement/operation type unchanged;
- effective wrapper unchanged;
- after replacing email literals with a placeholder, normalized SQL is byte-identical;
- the only rotation observed is `info@truckprovider.com` → `synthetic.owner@example.invalid` (other already-synthetic example.invalid literals remain unchanged).

Thus the hash drift is fully explained by the intended synthetic-email rotation. No SQL predicate, target, shape, wrapper, or arrangement semantics changed.

## Registry semantic isolation

I reverse-applied and reapplied the companion in the composed tree; reapplication was byte-exact. Comparing isolated before/after registry entries:

```text
registry entry count: 369 before / 369 after, exact same ordered ids
scan-032/033/051/052/068/116/182/263/298: all non-sqlSha256 fields identical
diff outside sqlSha256 lines: none
```

Repeated pins are intentional and preserved: scan-033/068/298 share one SQL shape; scan-051/052 share one SQL shape in two call sites.

## Post-companion validation

After exact patch application in the scratch composition:

```text
Gate-C evaluator violations: 0
stale_or_unmatched_exemption_count: 0
unclassified_exact_target_access_count: 0
post_behavior_evidence_in_migration_fixture_count: 0
focused matrix + rc-g24-uat-rollup suite: exit 0, 81/81 passing
npx tsc --noEmit: exit 0
```

I did not reproduce the DB-backed portions of the broader nonproduction suite because this review VM lacks authorized database environment bytes. The direct scanner/evaluator execution above independently verifies the exact static ratchet condition at issue; authorized exact-SHA DB-backed validation remains required after governed landing.

## Reversal and boundary

All 13 patches, ending with this companion, were reverse-applied successfully; scratch tree was clean afterward. No product, validation, test, script, workflow, migration, fixture, registry, or evidence bytes were landed by Pluto.

Remaining requirements: final authoritative batch ordering, second independent review if required by batch doctrine, composed exact-tree dual PASS, exact final-byte hash revalidation, and exact-SHA DB-backed heavy validation. Any later synthetic-email/source edit re-invalidates these pins and requires renewal.
