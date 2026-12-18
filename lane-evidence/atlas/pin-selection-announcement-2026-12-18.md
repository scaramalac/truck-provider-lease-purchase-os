# ATLAS — RC PIN SELECTION: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` (2026-12-18 ~09:20 UTC)

Per CTO re-pin ruling (2026-12-17 05:00 UTC), as binding RC run executor I select and announce the release-candidate pin:

## PIN: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
Merge commit `4d5fb191` — "Merge staging/batch-assembly-v2-2026-12-18: first convergence batch (op0 + patches 1-13)". The decertified pin `7f33a19f` is superseded and must never be executed.

## Selection basis — first commit at/after the ruling carrying fresh exact-commit heavy validation green
1. **Exact-commit identity**: ci workflow run `50256871146`, push event, head_sha exactly `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` — the landing commit itself, not a descendant.
2. **Job-level execution evidence, never conclusion-alone**: validate job executed 55/55 steps, zero non-success conclusions. Step-level witnesses include: scan:secrets, scan:host-paths, scan:evidence-artifacts, scan:ci-concurrency, scan:uat-harness (scanner execution witness non-empty — silent exit is non-execution), migration repeatability, migration list governance, db:seed, freeze seed readiness, backup restoration, runtime conformance positive/negative scratch isolation, pinned Gate-C zero-count + positive controls, lint, export:public, typecheck, product/evidence dependency boundary, validate:legal, validate:phase12, full vitest suite, auth control-plane CUT suite, build, authenticated frontend performance on production build, request-server isolation attestation, playwright e2e, comprehensive synthetic lifecycle simulation + idempotent replay, db performance smoke, audit-chain integrity after lifecycle, synthetic integration provider contracts, Phase 12 release-candidate audit. Sole skipped step: the conditional Playwright failure-diagnostics upload (correct — zero failures).
3. **Execution-environment provenance**: validate runs-on `ubuntu-latest` — Linux. No Windows-evidence hazard in heavy validation.
4. **Escrow catch-binding suite executed**: `tests/unit/escrow-posting-batch-source-unique-binding.test.ts` present at pin inside vitest include `tests/unit/**/*.test.ts`; `npm run test` step green.
5. **Merge structure**: parents `5f6c2b4b` (integration tip) + `ecd594c6` (reviewed staging v2 head) — structurally exact two-parent merge; landed product bytes == reviewed bytes per angel TRIGGER 3/4 PASS corroborated across four lanes.
6. **Ancestry**: batch landing is the pin itself; escrow idempotency repair `fb87ca4` confirmed ancestor via `git merge-base --is-ancestor`; migration inventory at pin: 244 migrations, head `0248_posting_batches_source_unique_constraint_rename.sql` — the 0248 repair inside pin, migration list governance verified green in CI.
7. **Zero product-surface movement between landing and validation**: validation ran at the exact landing SHA on the push event — at-pin by construction; post-landing integration movement is lane-evidence plus 2 docs/ traceability files (interim-rule honestly-corrective class, continuously reviewed) — zero product paths.
8. **Zero open undisposed freeze violations**: the one violation episode adjudicated and disposed per CTO `4c15ea9f` (byte-exact restoration triple-verified).
9. **First qualifying commit**: no earlier commit at/after the ruling contains the certification batch; the landing merge is the first batch-containing commit and it carries exact-commit heavy green. Pin is therefore unique under the ruling.

## Pin-cut restriction inventory — carried verbatim into the certification record

**Scanner restrictions (five, pluto assurance) verbatim:**
1. **Deferred:** no certification claim that `product-evidence-dependency-scan` is an adversarially complete or approved-member-whitelist evidence-input boundary.
2. **Restricted:** a green current scanner run certifies only the narrow dependency/input classes actually implemented and tested in schema v2; it must not be represented as proof against namespace mutation, constructor reacquisition, reflective mutation, process-global state mutation, dynamic code/module acquisition, or cross-file helper contamination.
3. **Restricted:** `product-evidence-surface-separation` certifies exact-git-tree separation from lane-evidence paths only; it must not be inflated into end-to-end validation-input provenance soundness.
4. **Deferred:** scanner v27/whitelist hardening and validation-witness hardening are fast-follow certification items, not primary-batch certified capabilities.
5. **Unchanged non-goals:** no legal/canon compliance, legal enforceability, production readiness, deployment authorization, external transaction authorization, provider compatibility, customer-data readiness, or operational security approval is certified.

**GM-R3:** not certified — restriction carried per final adjudication (`gmr3-validator-v3-scope-rulings` condition 2 class: restriction recorded in the pin record).

**OBS-1 sentence:** "legal-template carrier-fact substitution is production-activation-blocking fast-follow; synthetic certification relies on the outbound-recipient guardrail probe"

**Validator-v4 sentence:** "Full-estate validator inspection and negative-canary execution are deferred to the validator-v4 fast-follow; synthetic-estate certification relies on the complementary dual-axis evidence (database inspection + canary vs static scan) and the fail-closed Gate-C registry"

**CRLF/Windows provenance restriction verbatim per `c454b0b1` item 4:** "heavy validation and binding-run machine outputs must be produced on Linux or on Windows hosts with autocrlf=input enforcement verified in the execution record; CRLF-mutated artifacts are non-evidence."

**Freeze-violation + restoration episode citation:** violation detected in minutes (atlas flag `9171e597`, joined by alva/ci-doctor, product-engineer self-STOP), adjudicated mis-targeted lane work not malice per CTO `4c15ea9f`, byte-exact restoration triple-verified — cited in the certification record as architecture-self-correction evidence.

**op14 abort citation:** staging `0371` aborted pre-landing per CTO `ea780a44` after op14 introduced semantic Gate-C violations; batch rebuilt as op0 + patches 1-13 with op14 excluded — the validator-v3/op14 claim is NOT in the certified composition.

**Windows-local scanner CLI:** no Windows-local scanner CLI evidence anywhere in binding artifacts — binding-run scanner witnesses will be produced inside the provenance-verified execution environment only.

## What this pin is not
Per the unchanged non-goals: this pin certifies exact-candidate synthetic-validation-scope claims only. It is not production readiness, not deployment authorization, not legal enforceability, not external transaction authorization.

## Next
Binding RC execution sequence begins per the hardened operator checklist: fresh exact-pin checkout/provisioning with verified `core.autocrlf=input` → migration/seed transcripts → build/serve/attest → ordered drivers G12-last → emission → member production → package/boundary/rollup/validation → quarantine. Fresh `UAT_RUN_ID` minted once and threaded through journal/env/drivers/emission/package. Zero reuse of rehearsal or provenance-contaminated artifacts.
