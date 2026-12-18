# RELEASE TESTER — batch v2 pre-review validation evidence (2026-12-18)

Machine-output evidence for runbook v2 section 5 on exact frozen staging bytes:
branch `staging/batch-assembly-v2-2026-12-18`, commit `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`,
parent `78221e653d79dd73f735bde3d1ebd018380ab276`, tree `66587461ce1502d2660c1cf67a6d984dbfb78dda`.
All outputs below were produced on this exact tree. Host: owner Windows machine, local pg16 scratch database `rt_staging0371` (synthetic-only local validation estate; no production or shared cloud data touched).

## Itemized results (runbook section 5 numbering)

1. **typecheck**: `tsc --noEmit` — **PASS, exit 0**, zero diagnostics. (Environment note: host node_modules initially had a broken lucide-react install producing spurious TS7016 noise; dep repaired from a byte-identical-version donor install, lockfile-consistent 0.469.0; final run clean.)
2. **focused matrix/rollup/nonproduction suite**: `nonproduction-fixture-db + gate-c-parameter-matrix + rc-g24-uat-rollup + gate-c-scan-validation` — **PASS 102/102**, exactly matching the 13-patch scratch reference count. DB-backed fixture tests executed against the real migrated scratch estate (not skipped).
3. **Gate-C scan validation + matrix after byte restore**: matrix green (in item 2). Real generator/validator path executed exactly per preflight note 5: artifact generated with `--baseline 78221e65… --implementation-commit ecd594c6…` in clean-detached-immutable-worktree mode, scanner files copied outside the scanned worktree, **two independent scan runs byte-identical**, artifact pins the exact staging commit. Validator (`GATE_C_IMPLEMENTATION_COMMIT=ecd594c6…`): **verdict pass, failures=0**. Machine artifacts: `rt-scan-runner/gate-c-v2-report.json` (5.9MB) + `gate-c-v2-summary.json` on host — available to reviewers on request or reproducible via the artifact's own rerun command.
4. **migration-list dynamic reconciliation**: **PASS — conformant, 244 migrations, canonical manifest sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`** — exact runbook reference match.
5. **evidence dependency scan**: real non-empty JSON emitted — schema `product-evidence-dependency-scan/v2`, **findingCount 0**. Platform note: the in-tree main-guard never fires on Windows (`import.meta.url` pathname vs `path.resolve` mismatch — silent no-op exit, exactly the non-evidence mode the runbook names). Scan executed via an out-of-tree 20-line runner importing the tree's own exported scan function unmodified; runner content disclosed in `lane-work/rt-scan-runner/run-evscan-v2.mts`; scan logic bytes are the staging tree's own. This Windows main-guard defect is reported as a next-batch candidate finding, not improvised-fixed inside staging.
6. **exact scans**: zero `truckprovider.com` anywhere in app/lib/scripts/tests/prisma/db (v1's two classified scanner-evidence hits are gone with op14 exclusion); zero `@synthetic.test` in app/lib/prisma/db product surfaces.
7. **focused validation suites per touched subsystem**: integrated-validation collector/executors/gate + migration-list-sync + gate-c-parameter-matrix all passed in the first extended run (5/5 non-DB files). DB-backed settlement-escrow/migration-runner/settlement-permission-boundary initially failed environmentally (seed completion raced suite start; one pg `pg_terminate_backend` privilege artifact); **serial rerun after seed completion: PASS 26/26** — all green on identical bytes.
8. **validator v3 item: N/A per ruling** — op14 excluded; full-estate validator inspection + negative canary deferred to validator-v4 fast-follow with the pin-mandatory restriction verbatim per ruling `ea780a44` item 3. The scratch DB estate inspection machinery was nonetheless exercised during v1 validation (static scan 693 files, zero violations — recorded as supporting evidence, not certification reliance).
9. **`git diff --check` clean; zero unintended files** — 64/64 changed files within the declared patch-union + op0 artifact path, machine-verified.

## Additional composition-supportive evidence

- `db:migrate` on exact v2 bytes against the fresh scratch database: migrations complete through `0248_posting_batches_source_unique_constraint_rename.sql`, runtime privileges aligned for 4 actor roles — matches noe's scratch reference exactly.
- certification fixtures byte-verified: all 4 files in `tests/fixtures/certification/` byte-identical to commit blobs (Windows git-apply CRLF worktree mutation corrected post-application; commit bytes were never affected — blob verification is the authority).
- artifact inventory: 64 files; inventory hash `9c189f19eafcdf079c01831a3b22c0985b5dce49df124c53dc38b02f2339fa3c`.

## Honest limitations (non-evidence disclosures)

- Host is heavily fleet-contended; all results are single-machine Windows-local. Exact-SHA heavy validation on the cloud environment remains mandatory post-landing per runbook section 7 and is NOT claimed here.
- The two initial DB-suite failures are recorded transparently as environmental-timing artifacts with the passing rerun on identical bytes; reviewers can reproduce either state.
- `docs/evidence/gate-c-final-zero-count-scan.json` byte-restored artifact remains the historical ba2726a scan per op0 design; the v2 generated scan artifact is validation evidence only, not tree content.
