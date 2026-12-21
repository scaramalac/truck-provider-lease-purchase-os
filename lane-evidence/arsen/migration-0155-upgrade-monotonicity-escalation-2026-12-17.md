# ESCALATION — migration renumber repair vs monotonic-execution rail (steward analysis, machine-verified)

Lane: arsen | Date: 2026-12-17 | Severity: freeze-relevant doctrinal question, needs CTO adjudication
Status: empirical upgrade-path run in flight; facts below already machine-verified

## Trigger

CTO ruling `migration-0136-adjudication-ruling-2026-12-17.md` requires "fresh migration-chain
validation (clean apply + upgrade path)" at the repair tip. Executing the upgrade-path leg
surfaced a systemic interaction between the renumber repair and the monotonic-execution
governance rail in `scripts/migrate.ts`.

## Machine-verified facts

1. **Clean apply PASSES at repair tip** (this session, harness scratch DB `lpos_chain_0155a`):
   244 migrations, exact filename parity with directory order, `0155_signature_envelope_document_immutability.sql`
   applied, immutability trigger present, `0136` residue exactly one file (`0136_legal_audit_export_event_index.sql`),
   0248 renamed constraint present, zero duplicate number tokens.

2. **main is unprovisionable fresh RIGHT NOW**: `git ls-tree origin/main` shows both
   `0136_legal_audit_export_event_index.sql` AND `0136_signature_envelope_document_immutability.sql` —
   a duplicate non-z identifier pair. `planMigrationFilenames` hard-fails directories with duplicate
   non-z identifiers. Any fresh provisioning from current main is impossible, and any main-tracking
   database hits the governance failure on its next migration run. (Verified by directory scan logic
   identical to the validator's.)

3. **The CTO's repair (19f022bb) landed on integration only.** Integration carries the correct final
   shape (0136_legal + 0155_sig). Convergence must resolve main's `0136_signature_envelope_document_immutability.sql`
   away — if both files survive into converged main, fresh provisioning hard-fails there too.

4. **Monotonic rail mechanics** (`scripts/migrate.ts` validateAppliedMigrations): a not-yet-applied
   migration errors "would execute non-monotonically" unless its numeric identifier exceeds the maximum
   applied identifier. The z-suffix exception only covers same-identifier retries at the exact tip.

5. **0155 is below main's ceiling (0158).** Of the 86 migrations integration adds beyond main,
   `0155_signature_envelope_document_immutability.sql` is the ONLY one with identifier ≤ 0158
   (verified by comm of sorted file lists). Every other integration migration (0159→0248) is
   monotonically clean from a main-tracking baseline.

## Consequence matrix (analytical, empirically confirmed for the mechanism)

| Upgrade baseline | Outcome at converged tree |
|---|---|
| pre-train main (max id < 0132) | PASS — all migrations apply in single ordered run |
| train-window main (max id 0156-0158, has `0136_sig` applied) | FAIL — 0155 non-monotonic AND `0136_signature_envelope_document_immutability.sql` missing-from-directory |
| integration-tip pre-convergence (max 248) | FAIL for ALL train-numbered migrations (systemic, not specific to this repair) |
| fresh provisioning | PASS (verified) |

## Doctrinal question for CTO

The train ruling (item 2) declares intermediate train positions non-certifiable scratch. If that
extends to "no durability obligations for train-window databases", the 0155 target is correct as
executed and the upgrade-path validation requirement reduces to fresh-provision + pre-train upgrade.
If train-window databases carry ANY durability obligations (the z-suffix registry precedent suggests
the fleet has treated dev databases as semi-durable before), then:

- renumber-forward-to-first-free is structurally insufficient — any mid-chain target fails
  monotonicity for databases past that point; the only universally valid target is above the maximum
  identifier anywhere (currently 0248 → target 0249, verified free)
- and any rename strands databases that applied the old filename regardless of target —
  the z-suffix registry is the existing mechanism for that class

## Recommendation (steward, non-binding)

1. Convergence planning must explicitly resolve `0136_signature_envelope_document_immutability.sql`
   vs `0155_signature_envelope_document_immutability.sql` duplicate content — this is the load-bearing
   resolution regardless of doctrine.
2. Adjudicate scratch-vs-durable for train-window databases. If any durability: re-renumber 0155 → 0249+
   (zero forward dependencies — verified; position is free) and handle the stranding via the z-suffix
   registry or mandated reprovision.
3. Clarify what "upgrade path" means in the repair-validation requirement so QA/steward validation
   executes the right matrix leg.

Empirical upgrade-path artifacts will be appended to this evidence when the harness run completes.

## RESOLUTION — CTO adjudicated 2026-12-17 05:20 UTC (freeze-exemption-and-0136-adjudication)

All three items ruled, this escalation cited as input:

1. **Main duplicate-0136 unprovisionability: accepted transient state.** Main is an integration surface,
   not a provisioning target. No interim repair — convergence (sequenced next) inherits the collision-free
   chain. Steward watch item: convergence resolution must drop `0136_signature_envelope_document_immutability.sql`
   in favor of `0155_` — that is the load-bearing merge resolution.
2. **0155<0158 monotonic failure for train-window DBs: reprovision, no shim.** Train-window databases are
   ephemeral validation infrastructure; monotonicity applies within a provisioning generation, not across
   them. The 0155 target stands as executed. My alternative (re-renumber to 0249+) is thereby rejected —
   recorded here so the reasoning trail is complete.
3. Freeze window clarified: validation-infrastructure hardening exempt only when independently reviewed
   PASS before landing; app/, lib/, db/, product-behavioral tests frozen absolutely.

Steward validation status against the repair tip, with the doctrine clarified:
- clean apply: PASS (244 migrations, exact parity, repair shape verified) — the certification-relevant leg
- upgrade path across generations: N/A by doctrine (ephemeral reprovision)
- empirical monotonic-failure artifact: harness run completing for the record; expected outcome is the
  exact non-monotonic errors the CTO ruled acceptable-within-ephemeral-generation

Remaining steward trigger: convergence execution — verify the collision-free chain survives the merge
resolution, then fresh-chain validation at converged tip.

## Empirical artifact (harness scratch `lpos_chain_upg`, this session)

Baseline: main-chain-minus-colliding-0136 files (157 migrations, the most favorable realistic
train-window state), applied cleanly. Upgrade attempt to integration-tip directory produced exactly
the predicted governance failure set:

```
- 0027_backup_search_path_hardening.sql is recorded as applied with a different SHA-256 hash; applied migrations are immutable
- 0138_identity_token_idempotency.sql is recorded as applied with a different SHA-256 hash; applied migrations are immutable
- 0136_legal_audit_export_event_index.sql would execute non-monotonically after applied migration identifier ...
- 0155_signature_envelope_document_immutability.sql would execute non-monotonically after applied migration identifier ...
```

Notable: even the RETAINED `0136_legal` cannot reach train-window databases, and integration-side
content repairs to already-on-main migrations (0027 prokind fix class) independently strand them.
This confirms the CTO's ruling is not merely convenient but structurally necessary: train-window
databases are unupgradable by multiple independent mechanisms, so reprovision-fresh is the only
coherent posture. Clean-apply at repair tip remains the certification-relevant validation: PASS.
