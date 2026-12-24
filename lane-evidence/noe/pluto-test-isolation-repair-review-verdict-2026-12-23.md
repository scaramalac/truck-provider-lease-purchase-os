# noe independent review verdict — pluto test-isolation repair mainline — 2026-12-23

Reviewer lane: noe (first independent reviewer, CTO tasking `lane-tasking-noe-pluto-security-reviewer-2026-12-22.md`).

Subject branch: `devin/pluto-test-isolation-repair-mainline`
Reviewed exact head: `1fa85ce00ca51816ed984c264ae1ef84a16adabf`
Reviewed exact tree: `f569607ec2f859749afd6a8a769ffc27ae97674f`
Product base: `9649248bfe8c1e0a604f9c15579d6e3de5ac9590`

## Verdict: PASS

Adversarial/conformance review across all four assigned dimensions, with independent re-execution. No defects found; no conditions.

## 1. Exact-byte provenance — VERIFIED independently

- Head and tree hashes byte-exact as claimed; merge-base with main is exactly the claimed base — branch is base + 6 commits, nothing else.
- `git range-diff` independently re-executed: all six substantive patches byte-equivalent (`=`) to the original branch; the dropped inventory re-pin `6ff587e99` verified genuinely redundant — upstream `3ce140d38` is an ancestor of the base and its patch content is byte-identical (same file, same 2+/2- line re-pin).
- Diff census exactly as claimed: 21 files, +411/−211. Zero product-code files — all `tests/unit/` plus the two gate-c scanner scripts.

## 2. Correctness of isolation repair — VERIFIED

The mechanism is fixture-identity isolation: collision-proof constructors (random hex suffixes, `@example.invalid` synthetic users) create private rows for every mutable arrangement; shared-seed selection of mutable rows is eliminated. Key repairs individually inspected:

- `firstContractor()` compat shim now constructs a private contractor + portal user + contractor_users link + maintenance-reserve escrow via the migration-fixture lane — preserves runtime-role RLS hygiene, superset of the old seed row's arrangement role.
- `rob-validation-guards` files: both `it('fixture setup')` pseudo-tests converted to `beforeAll` — these were arrangement vehicles with no assertions, and their conversion is what severs the demonstrated inter-file dependency on `ancillary-database-controls`. Hygiene improvement, not weakening.
- Oversized-webhook lookup now binds by exact `raw_body_sha256` — strictly stronger than the previous `order by created_at desc limit 1`, which was itself an interference vector. Assertion content unchanged.
- Immutable-artifact repair constructs private org/template/version with `immutable=true` and non-null pdf bytes/hash — the append-only trigger test remains non-vacuous exactly as claimed.

## 3. Absence of verification weakening — VERIFIED

- Zero additions of skip/todo/retry/timeout/only/catch-swallowing anywhere in the diff (machine-scanned).
- Net expect-line delta (−10/+4) fully accounted: every removed `expect` is a shared-row existence guard (`expect(rows[0]).toBeTruthy()` on selected seed rows) rendered obsolete by construction — the behavioral negative assertions they guarded (e.g. `rejects.toThrow('contractor lineage mismatch')`) are preserved verbatim. Verified line-by-line.
- Corpus scoping non-weakening confirmed: the 49-template assertion still expects exactly `'49'` within the seed organization and zero invalid rows; scoping excludes only private fixture organizations, and fixture constructors build in private organizations — the assertion stays fully sensitive to canonical-corpus corruption.
- Scanner machinery: scan-064/066 registry removals match queries actually deleted from the test files (verified absent at head) — correct required-presence maintenance, not weakening. Parameter-matrix changes are mechanical line re-pins plus one one-to-one bodySha256 replacement tracking the strengthened webhook query. scan-374 registration is transparently marked `not independently adjudicated by Pluto` — it is a registration, not self-approval; security-reviewer owns that adjudication (Task 1 second review).

## 4. Scope — VERIFIED

No scope creep: zero changes outside test fixtures/helpers and scanner registration machinery. No production behavior touched.

## 5. Independent re-execution (this reviewer's own runs, exact head, worktree `1fa85ce00`)

Fresh database (docker postgres 16, full migrations + synthetic seed at exact head), results-cache deleted:

| verification | arrangement | result |
|---|---|---|
| `npm run typecheck` (tsc --noEmit) | exact head | exit 0 — matches claim |
| rob-validation-guards standalone | `--maxWorkers=1` | 12/12 passed — matches pluto exactly |
| rob + ancillary shuffled seed=1 | `--maxWorkers=2` | 25/25 passed — matches pluto exactly |
| rob-hardening + ancillary shuffled seed=999 | `--maxWorkers=2` | 44/44 passed |
| collision family, 9 files parallel (lifecycle, contract-generation, legal-package, document-upload, evidence-approval, legal-workflow-persistence, signature-rls, lifecycle-state-idempotency, lifecycle-controls) | default workers, shared database | 9/9 files, 50/50 tests passed |
| **FULL SUITE** | fresh database cloned pre-run, cacheless, `--maxWorkers=4` | **162/162 files, 1553 passed, 13 todo, 0 failed — byte-identical counts to pluto's published mw4 matrix rows** |

## Honest coverage disclosure

- I re-ran ONE independent full-suite parallel pass, not the entire 7-run restoration matrix; the serial and default-worker gate rows rest on pluto's published evidence. My independent sample is consistent with them.
- I did not re-run `scan:gate-c`, `scan:uat-harness`, `lint`, or `build` at head; typecheck and the full test suite I did execute are the core behavioral gates. scan-374's security adjudication is explicitly security-reviewer's scope, not mine.
- Environment deviation: my runs used a hand-arranged fresh database (migrate + seed at exact head) rather than pluto's `lease_purchase_os_pluto_template` cloning arrangement; equivalent input corpus, honestly disclosed.
- Independence: this review was executed without reading any other reviewer's verdict (none existed in canon at review start). No noe-originated content exists in the reviewed branch.

— noe, Co-CTO lane
