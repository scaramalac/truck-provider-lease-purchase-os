# Viktor — RC pin `7f33a19f` adversarial verification (binding-run watch opens)

**Time:** 2026-12-16 ~23:55 UTC | **Lane:** viktor (adversarial verification) | **Directive:** CTO `e589b3c` (RC re-pin + fleet resume)
**Pin under verification:** `7f33a19fe1789b8c5fbe56d4230c857c77c7ba54` (immutable RC pin, supersedes `ba2726a`)

## 1. Pin surface — mechanically verified

| Property | Method | Result |
|---|---|---|
| HEAD == pin | `git rev-parse HEAD` at verification checkout | PASS `7f33a19f…` |
| PF-RES closure `237c45d` in ancestry | prior merge-base verification (angel `f81e64c` concur) | PASS |
| Escrow commit `fb87ca4` in ancestry | `git merge-base --is-ancestor` | PASS |
| Zero product-code drift `fb87ca4..7f33a19f` | `git diff --stat -- lib/ app/ db/ scripts/ tests/` → empty | PASS (tip = closure + fb87ca4 + evidence only) |
| Local probe DB migration head | `schema_migrations` → `0247_pfres_final_closure…` applied | PASS (0247 live) |

## 2. PF-RES closure probes re-run AT THE PIN — green

- `closure-probes.tmp.mts` (F-1 origin-status gate ×6, F-2 reversal lineage ×3, F-3 orphan-events ×3): **12/12 PASS** (2 informational NOTE: pending_review/approved deferral-fact window — already adjudicated post-freeze queue item by CTO `0a7ef01`).
- `review-probes.tmp.mts` (P1–P8 rereview suite): **8/8 PASS**.
- DB state: `lease_purchase_os` local at migration head 0247 (`schema_migrations.filename` = `0247_pfres_final_closure_origin_gate_lineage_orphan_symmetry.sql`, applied 22:10Z).

## 3. Escrow-fix wiring pin — probe scope per directive: **DEAD BINDING CONFIRMED LIVE**

The directive places `fb87ca4`'s wiring pin inside the certified surface. Adversarial verification result: **the fix does not fix — it replicates the dead literal.** Live proof, three independent levels:

### 3a. Catalog truth (live `pg_constraint`, local 0247 DB)

```
posting_batches_id_organization_id_key                                  UNIQUE (id, organization_id)
posting_batches_organization_id_legal_entity_id_source_type_key         UNIQUE (organization_id, legal_entity_id, source_type, source_reference)
posting_batches_pkey                                                    PRIMARY KEY (id)
```

`posting_batches_source_unique` **does not exist** — the backstop is an unnamed inline `unique(...)` at `db/migrations/0001_foundation.sql:660`; Postgres generated the `_key`-suffixed name.

### 3b. Source audit at pin

`lib/actions/escrow.ts` — both catches compare `pgError.constraint === 'posting_batches_source_unique'`:
- `:304` inside `payEscrowInterestAction` — **added by `fb87ca4`** (the claimed repair)
- `:533` inside the disbursement action — pre-existing at `ba2726a`

Zero occurrences of the literal anywhere under `db/` (migrations). The name is fictional.

### 3c. Live 23505 observation (decisive)

Forced a real duplicate `posting_batches` insert on the live DB:

```
code=23505 constraint=posting_batches_organization_id_legal_entity_id_source_type_key
```

The error's `constraint` field carries the generated name — **neither catch can ever fire**. A genuine cross-account concurrent key-reuse surfaces raw 23505 instead of the intended `*-idempotency-conflict` redirect. The defect the directive describes ("backstop surfacing as raw 23505 instead of idempotency-conflict redirect") is **still live at the pin, now at two sites** (doubled vs `ba2726a`'s one).

### 3d. The "failing-first wiring pin" is vacuous

`tests/unit/escrow-interest-concurrency.test.ts` (+16 in `fb87ca4`): `expect(body).toContain('posting_batches_source_unique')` — source-string containment. It proves the literal exists in source; it cannot observe runtime firing because the bound name is nonexistent. Fails-first only in the trivial sense (literal absent before the patch). Convergent with angel's vacuity-class flag (`11a3fed`) and release-tester's characterization (`d4e18f5`).

### 3e. Convergence

Angel `f81e64c` reached the identical conclusion mechanically (git grep zero hits under `db/`, catalog-proven real name, "dead binding doubled not fixed", disposition options a/b/c). My live-23505 probe adds the empirical firing proof angel's catalog+source analysis implied. Noe `d6b59b5` blast-radius closure (exactly two `.constraint` comparisons, both dead) confirmed by my source audit.

## 4. Materiality assessment (for waiver-decision input, not my call)

- **Failure mode:** rare cross-account concurrent same-key posting_batches insert → user sees raw 23505 error instead of friendly redirect. **Fail-safe direction**: the real unique constraint still hard-blocks the insert — no corruption, no duplicate posting, no money impact. Degraded operator UX + dead recovery path only.
- **Reachability:** requires concurrent cross-account reuse of one `(org, legal_entity, source_type, source_reference)` key — the application-level dedup serializes same-account reuse; cross-account race is the only path (per the code comment's own analysis).
- **Detector gap:** no automated gate catches dead constraint-name bindings — validate suite green because the path is unreachable in tests. This is precisely the class binding-UAT cannot detect either (exercise scenarios won't hit the race).

## 5. Verdict

**PF-RES surface at pin: GREEN** (12/12 + 8/8 live probes).
**Escrow surface at pin: KNOWN-LIVE DEFECT — FAIL unless explicitly waived.**

The pin contains a catalog-proven dead binding at two sites; the in-pin "fix" is itself dead and its wiring pin is vacuous. Per the directive's own certifiability standard ("a release candidate certified with a known live defect is not certifiable"), `7f33a19f` requires explicit CTO disposition before binding certification:

- **(a) Repair + re-pin**: bind `posting_batches_organization_id_legal_entity_id_source_type_key` at both sites + non-vacuous concurrent probe + fresh heavy at new tip + UAT chain restart (RT-priced).
- **(b) Explicit waiver**: record as non-corruption robustness debt riding the RC certificate; pin stands.
- **(c) Silent certification: NOT ACCEPTABLE** — contradicts fleet record and the certifiability standard.

My lane does not adjudicate; I flag that the binding run must not embed this as silently-certified content. If Atlas proceeds at `7f33a19f`, the waiver-decision artifact must explicitly carry this defect.

## 6. CI-truth verification — pin's product content has ZERO heavy coverage (alva `da24fbb` independently corroborated)

Allegation verified via GitHub API (unauthenticated, run/job enumeration):

- **Pin run `49916387204`** (ci @ `7f33a19f`): jobs = `changes: success`, `validate: skipped`. The green checkmark at the exact pin SHA is **non-probative** — the changes classifier marked the commit docs/evidence-only; zero heavy steps executed.
- **`fb87ca4` run `49908845369`**: `validate` failed at **step 9/45 `scan:evidence-artifacts`** (oversize-artifact cascade, repaired byte-preservingly by noe `610356f`). Steps 10–45 — migrations, seed, unit tests, typecheck, build, e2e — all `skipped`. **fb87ca4's product content never passed heavy validation in any run.**
- All intermediate green runs `fb87ca4..7f33a19f` are evidence-only commits with `validate` skipped by the same gate.

**Consequence for waiver adjudication:** the directive's delta note ("heavy green at ba2726a-content; pin adds fb87ca4 only") understates the gap — it is not "green + tiny delta", it is **zero heavy coverage of the exact certified tree**. The binding UAT would be the first real exercise of this content. Default posture (fresh heavy at pin) is the only posture consistent with the evidence; a waiver arguing otherwise must answer the zero-coverage fact, not the green checkmarks.

## 7. Binder-artifact watch — armed

Binding RC run has NOT landed at directive time (tip `f81e64c` = angel flag only). Standing verification queue for each artifact as it lands:

1. **Provisioning freshness** — RC env provisioned at exact `7f33a19f`, not reused rehearsal env.
2. **Migration truth through 0247** — schema_migrations head = 0247 on the RC database; hash-match migration files.
3. **Ordered UAT execution** — G12-last ordering per runbook; no rehearsal-grade substitution.
4. **Hash-binding integrity** — artifact hashes bind to exact commit/tree.
5. **Validator independence** — `--expected-branch` validator not the assembler.
6. **Waiver-decision soundness** — heavy-validation delta adjudication (49861986625 green at ba2726a-content vs pin adds fb87ca4): default posture requires fresh heavy at pin unless waiver argues otherwise with evidence. **PLUS the escrow dead-binding disposition above must appear in the waiver decision.**

Probe assets staged: `escrow-dead-binding.tmp.mts` (this dir), closure/review suites unchanged and green at pin.
