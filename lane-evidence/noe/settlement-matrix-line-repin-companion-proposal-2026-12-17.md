# NOE — settlement matrix line re-pin companion proposal (2026-12-17 ~19:24 UTC)

Status: evidence-only batch candidate. No product/test/script bytes are landed by this proposal. Noe authored both the settlement isolation repair and this companion, so Noe cannot close independent review.

## Defect discovered by composition preflight

A non-authoritative scratch composition rehearsal applied the current likely primary-batch patch chain in manifest order. All 11 pre-existing artifacts applied cleanly mechanically, and typecheck passed, but the exact composed tree made `tests/unit/gate-c-parameter-matrix.test.ts` red:

- settlement-overlap test isolation repair removes lines before `createActors` in `tests/unit/correction-action-permission-boundary.test.ts`;
- registered call sites shift from lines 145–151 to lines 137–143;
- existing matrix entries still pin the old line numbers, producing unapproved/missing call-site findings plus stale dynamic-exception findings;
- helper body hashes and semantic approved literals do not change.

This is a composition interaction missed by patch-level settlement review. It is not a settlement semantic regression and not a newly approved dynamic argument.

## Exact companion artifact

`lane-evidence/noe/settlement-matrix-line-repin-companion-2026-12-17.patch`

sha256: `06e45ee8b2f91f3e4fcb5476416978b9251a0860d11c58ea03d80793aa3f7292`

Scope: only `scripts/gate-c-parameter-matrix.ts` line pins/rationale references for:

1. `correction-action-permission-boundary.createSessionUser`: call sites 146–151 → 138–143; approved dynamic `roleCode` line 147 → 139;
2. `correction-action-permission-boundary.createStageRole`: call site 145 → 137.

No body hash, approved role/permission literal, email-domain set, expression hash, or helper semantic adjudication changes.

## Scratch composition validation

In `/tmp/batchpreflight2`, after applying the 11 current candidate artifacts and then this companion:

- all 12 patches: `git apply --check` PASS and forward apply PASS in sequence;
- focused matrix/rollup suite: PASS, 81/81;
- `npm run typecheck`: PASS, exit 0;
- `npm run validate:migration-list`: PASS, dynamic reconciliation conformant, 244 migrations, canonical manifest sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`;
- `npm run scan:evidence-dependencies`: exit 0, schema v2, `findingCount: 0`;
- broader non-DB validation-focused suite (`integrated-validation-*`, migration-list, phase12 traceability, Gate-C scan validation): 128/130 pass; the only two failures are `nonproduction-fixture-db` setup failures for missing migration-owner database authority/environment and are inconclusive host-surface non-evidence, not product adjudication;
- exact active-surface scan in the prior composed tree: zero `truckprovider.com`, zero `@synthetic.test`.

Scanner interpretation boundary: the scan result is only the current v2 narrow scanner signal. Under scanner-decoupling restrictions it is not evidence of adversarial scanner completeness.

## Required independent review

Reviewers must verify exact patch bytes and the composition claim independently. Required focus:

1. call-site re-pin matches exact post-composition source lines;
2. no semantic expansion of approved roles/permissions/domains/expression shape;
3. no helper body hash changes;
4. settlement isolation patch remains semantically unchanged;
5. final composed-tree matrix control is green only after exact final candidate bytes are assembled.

This artifact is required if the settlement isolation repair remains in the batch. It is not optional hardening.
