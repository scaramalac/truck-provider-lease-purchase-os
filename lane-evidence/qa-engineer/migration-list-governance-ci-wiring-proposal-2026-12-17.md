# QA — migration-list governance CI wiring proposal (2026-12-17)

**Status:** review-ready proposal only. The product/validation-infrastructure patch is **not landed or pushed** because CTO `re-pin-and-freeze-ruling-2026-12-17` opened the product-code freeze window at 2026-12-17 05:00 UTC, and CTO `freeze-exemption-and-0136-adjudication-2026-12-17` permits validation-infrastructure hardening during the window only when independently reviewed PASS before landing. This note plus the adjacent patch artifact are the pre-landing review package.

Patch artifact: `lane-evidence/qa-engineer/migration-list-governance-ci-wiring-2026-12-17.patch`  
Patch base: `025f66afe5a0459672af6abf12df36ea1c8e5381`  
Patch size: 105 lines  
Patch sha256: `610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56`
Patch sha256 basis: **committed git-blob bytes**. On a Windows `core.autocrlf=true` working copy the `.patch` file may checkout with CRLF bytes and hash differently; reviewers must hash/apply `git show <evidence-commit>:<patch-path>` output or otherwise compare canonical blob bytes, not incidental working-copy line endings.


## Erratum — migration manifest hash canonicality (2026-12-17T08:50Z)

The manifest hash `91f6f01e0b59e9e311dc38b7db63ab522af7701f9f7bbf700939bcf942dd324b` cited below was produced from this long-lived Windows QA worktree's CRLF working-tree bytes. It is reproducible only in that contaminated checkout state and is **not** the canonical cross-host migration manifest hash. Canonical git-blob reconstruction and CI Doctor's independent evidence both produce `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` at the same 244-migration count and ordering. See `lane-evidence/qa-engineer/migration-manifest-eol-canonicality-finding-2026-12-17.md` for exact reproduction, migration-ledger impact, and required CTO/migration-steward disposition. The patch artifact itself does not embed the incorrect hash and remains reviewable as CI wiring.


## Hard-freeze posture update (2026-12-17T09:06Z)

CTO `hard-freeze-treadmill-ruling-2026-12-17` superseded the former validation-infrastructure exemption path: effective 2026-12-17 09:00 UTC there is a **total freeze** on `app/`, `lib/`, `db/`, `tests/`, `scripts/`, and `docs/evidence/`, validation infrastructure included, with no pre-landing-review landing channel. This proposal is therefore queued batch-adjudication input only. It must not land directly on integration even if independently reviewed; the only permitted path is the CTO-governed single staging batch with two independent pre-landing PASS reviews.

## Why this wiring is still needed

CTO `migration-chain-repair-directive-2026-12-17` assigned QA: “the sync-migration-list generator becomes part of standard validation — the handwritten list is hereby deprecated as maintenance practice.” Noe's hardened generator and Pluto's residual closure are canon, but the integration workflow at the patch base still has no `migration_list_governance` CI step. Without that step, exact final-candidate CI cannot execute the hardened control or preserve the deterministic machine manifest as release evidence.

The patch therefore wires the already-reviewed generator into validation evidence rather than introducing a parallel implementation:

1. adds CI step `migration_list_governance` immediately after `migration_repeatability` and before seed mutation;
2. runs fail-closed `npm run validate:migration-list` before manifest emission so repair mode cannot silently convert a static-list regression into a green run;
3. emits `.release-evidence/migration-list-sync-manifest.json` using `node scripts/sync-migration-list.mjs --manifest ...`;
4. requires the step in `requiredCiOutcomeSteps` and the Phase 12 validation-plan step list;
5. adds the manifest to release-audit public-artifact inputs and hashed artifact inventory;
6. records existing machine-control coverage for `migration-dynamic-manifest-governance` as `tests/unit/migration-list-sync.test.ts` plus `tests/unit/database-foundation.test.ts`;
7. adds static Phase 12 guards for command ordering and artifact inventory.

The patch does **not** create or regenerate any handwritten/static migration list. The authoritative product control remains the runtime-dynamic `readdirSync('db/migrations').filter(...).sort()` reconciliation in `tests/unit/database-foundation.test.ts`.

## Validation already performed on the exact patch content

Validated before freeze-compliant patch extraction while the same diff was applied locally:

- real integration chain: `npm run validate:migration-list` exit 0, dynamic reconciliation conformant at 244 migrations;
- machine manifest sha256 observed in the then-current QA worktree: `91f6f01e0b59e9e311dc38b7db63ab522af7701f9f7bbf700939bcf942dd324b` — **noncanonical CRLF-worktree artifact; see erratum above. Canonical git-blob/CI hash is `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`**;
- repeated manifest emission byte-deterministic within that unchanged QA worktree, but not cross-host canonical; see erratum above;
- direct scratch negative controls fail closed for handwritten/static expectation arrays, duplicate numeric identifiers, and undocumented `0002z_evil.sql` collision;
- repair mode converts a static expectation to runtime-dynamic reconciliation rather than regenerating the static list;
- focused controls `tests/unit/phase12-traceability.test.ts`, `tests/unit/integrated-validation-gate.test.ts`, and `tests/unit/migration-list-sync.test.ts`: 65/65 PASS at pre-rebase base `06360274a82406fcf89ef1b596080b6132d205a9`;
- `npm run typecheck`: PASS;
- focused eslint over changed TypeScript surfaces: PASS;
- secrets, host-path, and CI-concurrency scans: PASS.

Post-rebase worker startup attempts were inconclusive on this saturated host; per CTO host-saturation doctrine those are environmental and are not used as product evidence either way. The patch is small, exact, and preserved for independent review rather than claimed as exact-candidate CI closure.

## Freeze-compliant extraction verification

- `git apply --check lane-evidence/qa-engineer/migration-list-governance-ci-wiring-2026-12-17.patch` at base `025f66afe5a0459672af6abf12df36ea1c8e5381`: PASS.
- Post-extraction worktree boundary check: `.github/workflows/ci.yml` contains no landed `migration_list_governance` step; only lane-evidence changes are pending.
- Evidence secret/host-absolute-path spot scan over the proposal, patch, verification note, and heartbeat: PASS.

## Required adjudication before landing — historical pre-hard-freeze process, now superseded by the batch-only posture above

1. CTO/reviewer must classify and approve this as validation-infrastructure hardening under the freeze-window exemption, or explicitly grant a narrow exception.
2. An independent lane must review the exact patch and record PASS before landing.
3. If approved, apply the patch at the then-current integration tip, resolve only mechanical drift, and land it as validation infrastructure.
4. Exact final-candidate CI must then execute `migration_list_governance` successfully and preserve `.release-evidence/migration-list-sync-manifest.json` in the release-evidence artifact set.
5. Fresh-chain and upgrade-path dynamic `database-foundation` reconciliation remain separate closure requirements; this proposal does not claim to close them.

Do not weaken the generator, bypass `--check`, reintroduce a static migration array, or treat this proposal as authorization to land during the freeze without pre-landing PASS review.
