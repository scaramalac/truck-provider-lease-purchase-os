# PLUTO — settlement matrix line re-pin companion independent review (2026-12-17)

**Verdict: PASS for patch-level batch inclusion as a required companion to the settlement isolation repair.** Exact patch bytes perform only the needed line re-pin for the post-isolation correction-action helper call sites. On an independently reconstructed composition chain the matrix is red without the companion and green with it. No semantic expansion, body-hash change, literal-set change, email-domain change, expression-hash change, or settlement semantic modification was found. This is not composed-tree approval and not landing approval.

## Exact artifact identity

```text
patch: lane-evidence/noe/settlement-matrix-line-repin-companion-2026-12-17.patch
sha256: 06e45ee8b2f91f3e4fcb5476416978b9251a0860d11c58ea03d80793aa3f7292
proposal sha256: d000c1f87b9979ddfddd1e67e9be8df5d22235e5c7e9d0e03bee85a18ff85ef0
scope: scripts/gate-c-parameter-matrix.ts only, 10 insertions / 10 deletions
```

## Independent composition reconstruction

I verified exact sha256 for all reconstructed candidate patches before application, then applied this 11-patch pre-companion chain in a scratch worktree:

1. IVC-R9..R11 repair `8f1c06d05f5511c39e83a6a6fee503c2ef3f0ac06a40e3a284caa9b0d7833828`
2. IVC cleanup-surfacing amendment `ac1a82a9e748ea8b349268db108c1d7a48a7643a31f6031267f218861ea05916`
3. settlement-overlap isolation repair `f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679`
4. migration-EOL canonical v2 `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3`
5. migration-list CI wiring `610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56`
6. Gate-C hash-only matching `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c`
7. scan-365/366/373 combined correction `f37082d5c26c4f08da725cc7ae7c433c441e6fcf40ba467b40cec560c522ed75`
8. RT-G24V-01 repair `26d65d1d389a5cfb88d0391be219368992ebbdcd0b867e035193ff0c71e2eefb`
9. ARMAN-CN-4 v2 `3e51acefefc02e0f38604d4604d5b8e0f2cf89387c90646928cb9e4b6242c3fb`
10. synthetic-email sweep v2 `cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431`
11. synthetic-email matrix re-pin companion `f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13`

All 11 patches applied cleanly. Before the settlement companion, `tests/unit/gate-c-parameter-matrix.test.ts` was red: exit 1, 24/26 passing with unapproved/missing call-site and stale-dynamic-exception findings for `correction-action-permission-boundary.*`. After applying the exact companion, the same control was green: exit 0, 26/26 passing.

Additional composed validation:

```text
focused matrix + rc-g24-uat-rollup suite: exit 0, 81/81 passing
npx tsc --noEmit: exit 0
npm run validate:migration-list: exit 0, dynamic reconciliation conformant, 244 migrations
canonical migration-list sha256: aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81
```

## Line correctness verified on composed bytes

Composed `tests/unit/correction-action-permission-boundary.test.ts` places the calls exactly at:

```text
137 createStageRole(...)
138 createSessionUser(... denied / dispatcher)
139 createSessionUser(... prepareonly / prepareOnlyRole)
140 createSessionUser(... accounting / accounting)
141 createSessionUser(... preparer / company_owner)
142 createSessionUser(... reviewer / company_owner)
143 createSessionUser(... approver / company_owner)
```

The companion pins exactly those lines. The approved dynamic `roleCode` exception is line 139, matching the `prepareOnlyRole` argument derived from `createStageRole` at line 137.

Composed hashes observed:

```text
scripts/gate-c-parameter-matrix.ts                    f79d3cd41e65731b989642aa516a574349879259ac117cb1b90f31f23ab522e7
tests/unit/correction-action-permission-boundary.test.ts b7bc840ae73261dc79ea75632411ed9b9259a92756f59c22264ad75db0644dba
```

## No semantic expansion

I isolated the companion by reverse-applying/reapplying it in the composed tree. Reapplication was byte-exact. Normalizing only the affected line pins made the before/after helper entries semantically identical. Specifically unchanged:

- `correction-action-permission-boundary.createSessionUser` body hash `c93fd9e532d3de05568710efaadb422ecc6b83ff65ae22d5c64d932e711dd059`;
- role literals `accounting`, `company_owner`, `dispatcher`;
- email domain `example.invalid`;
- dynamic expression hash `a15852d197514ec0b57f7cfa2b6adfbbc5ca73add8cf17824a51ff8dd2c47555`;
- `correction-action-permission-boundary.createStageRole` body hash `94cf0400255acd3bb0531726e409717cd7d14e282c1a4b1033758d627e5fef73`;
- permission literal `financial.approval.prepare`;
- settlement isolation patch bytes and semantics.

The patch changes only line numbers and matching rationale line references. It does not add a helper, call site, role, permission, domain, dynamic argument shape, or expression hash.

## Reversal and boundary

All 12 patches, ending with the companion, were reverse-applied successfully in reverse order; scratch tree was clean afterward. No product, validation, test, script, workflow, migration, fixture, or evidence bytes were landed by Pluto.

Remaining requirements: second independent exact-bytes/composition review, final authoritative batch ordering, composed exact-tree dual PASS, and exact-SHA DB-backed heavy validation after any governed landing.
