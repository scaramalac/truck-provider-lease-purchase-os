# NOE — non-authoritative batch composition preflight (2026-12-17 ~19:45 UTC)

Status: scratch rehearsal evidence only. **Not final assembly, not a staging application, not composed-tree dual-PASS, not landing authorization.** Exact validation must be rerun on the final base/tree after scope freeze.

## Base and composition

Approximate base: integration evidence commit `a944cff1` product/tree state. Because lane evidence advanced concurrently, this is not a final exact-tree claim.

The scratch tree first restored the immutable Gate-C artifact bytes from canonical git object:

```sh
git show ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b:docs/evidence/gate-c-final-zero-count-scan.json \
  > docs/evidence/gate-c-final-zero-count-scan.json
```

Post-restore sha256 verified exactly: `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`.

Then these artifacts applied in order, each `git apply --check` + forward apply PASS:

1. `ivc-r9-r11-repair-staged.patch` — `8f1c06d05f5511c39e83a6a6fee503c2ef3f0ac06a40e3a284caa9b0d7833828`
2. `ivc-cleanup-surfacing-amendment-staged.patch` — `ac1a82a9e748ea8b349268db108c1d7a48a7643a31f6031267f218861ea05916`
3. `settlement-overlap-test-isolation-repair-2026-12-17.patch` — `f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679`
4. `migration-eol-canonical-hash-hardening-ci-doctor-v2.patch` — `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3`
5. `migration-list-governance-ci-wiring-2026-12-17.patch` — `610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56`
6. `hash-only-matching-ci-doctor-v1.patch` — `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c`
7. `scan-365-366-373-text-correction-ci-doctor-v2.patch` — `f37082d5c26c4f08da725cc7ae7c433c441e6fcf40ba467b40cec560c522ed75`
8. `rt-g24v-01-repair-staged.patch` — `26d65d1d389a5cfb88d0391be219368992ebbdcd0b867e035193ff0c71e2eefb`
9. `rc-rollup-compositional-dbname-repair-v2-2026-12-17.patch` — `3e51acefefc02e0f38604d4604d5b8e0f2cf89387c90646928cb9e4b6242c3fb`
10. `synthetic-email-universal-sweep-v2-2026-12-17.patch` — `cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431`
11. `synthetic-email-matrix-repin-companion-2026-12-17.patch` — `f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13`
12. `settlement-matrix-line-repin-companion-2026-12-17.patch` — `06e45ee8b2f91f3e4fcb5476416978b9251a0860d11c58ea03d80793aa3f7292`
13. `gatec-registry-synthetic-email-repin-companion-2026-12-17.patch` — `d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6`

## Results on the scratch composed tree

- focused matrix/rollup before the later Gate-C registry companion: PASS, 81/81; after adding that companion, focused nonproduction+matrix+rollup: PASS, 98/98;
- focused Gate-C scan validation + matrix after byte restore: PASS, 30/30;
- `npm run typecheck`: PASS, exit 0;
- `npm run validate:migration-list`: PASS, dynamic reconciliation conformant, 244 migrations, canonical manifest sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`;
- `npm run scan:evidence-dependencies`: exit 0, schema v2, `findingCount: 0` both before and after byte restore;
- exact active-surface scan: zero `truckprovider.com`, zero `@synthetic.test`;
- broader non-DB validation-focused suite: 128/130 pass; only the two `nonproduction-fixture-db` setup cases failed because migration-owner database authority/environment was absent. Those are inconclusive host-surface non-evidence, not pass/fail product adjudication.

## Interpretation boundaries

1. Scanner green is only the current narrow v2 scanner signal, not adversarial-completeness evidence.
2. This rehearsal does not supply DB-backed execution, exact-SHA heavy validation, exact pack collection, interference-exclusion witnesses, final arrangement-helper audit, or binding-run evidence.
3. The settlement matrix line re-pin companion is mandatory in this composition. Without it, the matrix fails with correction-action call-site/dynamic-exception drift. The Gate-C registry synthetic-email re-pin companion is also mandatory when sweep+hash-only compose: without it, nine exact SQL hash registrations become stale/unmatched.
4. Technical Writer documentation changes landed after the approximate base; they do not overlap the patch surfaces mechanically, but final exact-tree validation must use the true final base.
5. `npm run validate:gate-c-scan` is meaningful only against a generated exact immutable implementation worktree artifact and expected commit. The scratch archive is not a git commit/worktree, so its default no-input failure mode is methodological non-evidence and was not counted as a product failure. Final staging must run the real generator/validator path exactly.

---

## 19:56 UTC — exact 13-patch clean rehearsal supersedes the approximate rehearsal above

Base: exact integration tip `ea66d26fe593cad2c969c860f699c4f0933e0a39` (`coordination: expand synthetic review unit`). This remains scratch rehearsal evidence only: not staging, not composed-tree dual-PASS, not landing authorization, and not exact final-candidate validation because the final base may advance and independent review gates remain open.

A clean `git archive` scratch tree was constructed from that exact tip. Local cloud-VM `.env`/`.env.operations` bytes were copied only into scratch for DB-backed focused tests; they were not printed or committed. The immutable Gate-C artifact was restored first and verified at sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`.

All 13 artifacts were extracted from canonical git blobs. Every artifact sha256 matched the table above exactly; every artifact passed `git apply --check` and forward apply in the listed order.

Results on the clean composed scratch tree:

- focused combined suite (`nonproduction-fixture-db`, `gate-c-parameter-matrix`, `rc-g24-uat-rollup`, `gate-c-scan-validation`): **PASS, 102/102**;
- `npm run typecheck`: PASS, exit 0;
- `npm run validate:migration-list`: PASS, dynamic reconciliation conformant, 244 migrations, manifest sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`;
- `npm run scan:evidence-dependencies`: PASS, schema `product-evidence-dependency-scan/v2`, `findingCount: 0`;
- active-surface scan in `app/ lib/ db/ scripts/ tests/`: zero `truckprovider.com`, zero `@synthetic.test`.

This closes the two previously missed composition interactions in scratch: settlement matrix line pins and the nine Gate-C exact SQL hash registrations. It still does not close independent review, final exact-SHA heavy validation, exact pack collection, interference witnesses, binding-run evidence, or Pluto's final GM-R3 exact-tree audit.

## 20:03 UTC — fresh scratch database replay addendum

After migration of the exact 13-patch scratch tree into a newly created local validation database `noe_preflight3`:

- `npm run db:migrate`: PASS, migrations complete through `0248_posting_batches_source_unique_constraint_rename.sql`; runtime privileges aligned for 4 actor roles;
- `npm run db:seed`: PASS, synthetic seed complete (30 contractors, 34 drivers, 5632 score snapshots, 8 legal workflow foundations);
- broader focused validation suite across nonproduction fixture DB, Gate-C matrix/scan validation, evidence scanner tests, migration list/runner, phase12 CI evidence, correction boundary, settlement boundary/lifecycle/escrow, integrated-validation collector/executors/gate, and RC rollup: **PASS, 273/273** with `--maxWorkers=1`.

This is stronger scratch composition evidence and directly removes the earlier stale-database/environment ambiguity. It is still **not** exact-SHA heavy validation: the tree is not a landed exact commit, no final pack was collected, no interference-exclusion witness envelope exists, no final GM-R3 exact-tree audit ran, and independent composed-tree dual PASS remains open.

## 20:07 UTC — GM-R3 compensating-auditor scratch rehearsal

Pluto's exact auditor script sha256 `a84077c6707e38a884a781c501ea2ddc486acf58d130c69e574ddf08feaa34f6` was executed read-only against the clean 13-patch scratch tree as an additional rehearsal. Result: PASS, 0 findings, 19 matrix entries / 17 files, matrix sha256 `f79d3cd41e65731b989642aa516a574349879259ac117cb1b90f31f23ab522e7`, 431 witnesses. Machine output: `lane-evidence/noe/gmr3-compensating-audit-scratch13-2026-12-17.json`, sha256 `3637f43d903226cc462f1cc975e4dc738e6dbdb6335c92d4020f728c675062a7`.

This is **not** the final GM-R3 audit. It lacks exact candidate commit identity and independent final execution/interpretation. Pluto must rerun/interpret on final assembled bytes under the prepared procedure.

## 20:12 UTC — seed-only synthetic email estate database evidence

A second fresh scratch database `noe_seedonly` was created, migrated cleanly with the exact 13-patch tree, and seeded successfully. It was not used for the broad test suite, so the email inventory reflects seed output rather than test-generated rows. Querying as migration owner (required because RLS correctly hides users from the system role outside actor context) across all public tables with email columns produced:

```text
auth_invitations|0|0|0|0|0
auth_login_attempts|0|0|0|0|0
contractors|35|0|0|0|0
legal_signatories|0|0|0|0|0
signature_envelope_recipients|0|0|0|0|0
users|8|0|0|0|0
```

Columns are `table|total|non_example_invalid|truckprovider|synthetic_test|example_com`. Thus every seeded user/contractor email present is `@example.invalid`; production-shaped/test-domain occurrences are zero in seeded rows. Machine output: `lane-evidence/noe/synthetic-seed-email-domain-scratch13-2026-12-17.txt`, sha256 `299c53830d94f4bf732c2ab32c9a77e05f9e84cb016952aef37f543979c07f87`.

Boundary: this is seed-only scratch evidence, not runtime mutation evidence, not validator certification, and not final exact-SHA authorization. The FAILed QA validator remains non-certifying telemetry.

Additional fresh-DB authentication control validation on the seed-only scratch database: `auth-production-isolation`, `auth-security`, and `auth-control-plane-foundation` passed **33/33** with `--maxWorkers=1`. This includes the synthetic/production-shaped isolation controls on exact composed bytes, but remains scratch evidence rather than final exact-SHA validation.

## 20:16 UTC — runtime-conformance scratch rehearsal

The exact 13-patch scratch tree completed `npm run test:runtime-conformance-scratch` with pinned migration 0230 sha256 `a5d55a48e67d2bb30af5d80975d0c1c6a7362725465a6c38a57e52269e01e6f2`:

- verdict PASS / execution verdict PASS;
- positive scratch run PASS, failureCount 0;
- negative no-forced-RLS control harness FAIL as expected, sensitivityProven true, failureCount 50;
- cleanup proof true: both scratch databases absent after cleanup;
- scratch integrationBranchContact false; no secrets recorded in artifacts.

Artifacts: summary sha256 `a5988fc6e14c7ca1cf15168ef723a807cad2f135d0f31300e1ed7ea2ae9f5a76`, positive sha256 `bdad3aa747601aae638d69dc6bf036f37d65defb73211d633ea4840eaeb31e5c`, negative-control sha256 `8dbf9fe6651c7fce1ddb86e04f792d55fab7bdae5931c531bee06a19e2112793` under `lane-evidence/noe/runtime-conformance-scratch13-*`.

This is strong scratch conformance evidence, not final exact-SHA certification: candidate commit identity, final pack/hash binding, independent execution, and interference-exclusion witness envelope remain open.

Additional scratch validation at 20:16-20:18 UTC: UAT harness scan PASS (19/19 checks, non-vacuous); extra focused suite (`migration-prokind-scan`, `phase12-traceability`, `ancillary-database-controls`, `ancillary-accounting-lifecycle`) PASS 45/45; fresh-database rerun of `db:migrate` PASS/idempotent after initial migration+seed. These remain rehearsal signals only.
