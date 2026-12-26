# Secret-access audit as an operating security control (PAPER-5 closure)

**Status:** implemented locally — consumption-control logic complete, machine-checkable; provisioning-gated residue registered below.
**Owner-facing summary:** this document defines who may read which secrets, who reviews the access evidence and how often, what constitutes an incident, and how review evidence itself is retained and machine-checked.

## 1. The control problem

Per the security paper register (PAPER-5): secret-access audit existed as collection, not as an operating control. Collection without consumption means a secret read can be logged yet remain unobserved. This artifact closes the consumption half:

- **expected-reader inventory** — which roles may read which secrets (whitelist)
- **classification arithmetic** — every access classified expected/unexpected, fail-closed toward alert
- **escalation semantics** — what constitutes a security event vs an incident
- **review consumption control** — who reviews, at what cadence, with machine-checkable witnesses that review actually happened

## 2. Expected-reader inventory

The inventory lives as typed data in `lib/secret-access-audit.ts` (`EXPECTED_SECRET_READERS`) — machine-readable, reviewable in diff, additive-maintained:

| secret | expected readers | rationale |
|---|---|---|
| `lpos/database-url` | ecs-execution-plane, migration-job | runtime anonymous-role injection; migration schema application |
| `lpos/database-url-management` | ecs-execution-plane, migration-job | management-role, same shape |
| `lpos/database-url-contractor` | ecs-execution-plane, migration-job | contractor-role, same shape |
| `lpos/database-url-system` | ecs-execution-plane, migration-job | system-role, same shape |
| `lpos/database-url-migration` | migration-job only | narrower by design — execution plane has no need |
| `lpos/mfa-encryption-key` | ecs-execution-plane only | runtime-only cryptographic path |
| `lpos/session-signing-secret` | ecs-execution-plane only | runtime-only session lifecycle |
| `lpos/storage-signing-credentials` | ecs-execution-plane, deploy-workflow | object-storage signing + deploy wiring validation |

**Maintenance rule (binding):** new secrets MUST be registered in the inventory before deployment. Unregistered secrets classify `unknown-secret` on first access — fail-closed in the correct direction: unregistered surfaces loudly, never silently.

## 3. Classification and escalation semantics

`classifySecretAccess` is pure, total, fail-closed:

| classification | meaning | alert |
|---|---|---|
| `expected` | registered secret, valid role, role in entry | no |
| `unexpected-reader` | valid secret, valid role, role not in entry | yes |
| `unknown-secret` | secret not in inventory | yes |
| `unknown-reader-role` | role outside the closed role set | yes |
| `malformed-input` | missing/invalid evidence shape | yes |

Escalation arithmetic (`evaluateEscalation`):

- **security event**: any single non-expected classification within the trailing one-hour window
- **incident**: three or more alerting classifications within the window
- thresholds are initial conservative values, reconfigurable without code change as operational data accumulates

## 4. Review consumption control

**Who reviews:** the security-review owner (org role, not a lane artifact — assigned at adoption; see residue). Reviews are evidenced by signed-off attestations:

```
{ reviewerId, windowStartMs, windowEndMs, reviewedAtMs, eventsReviewed, unexpectedFindings }
```

**Cadence:** every window of audit evidence must be reviewed within 24 hours of its close (`REVIEW_CADENCE_MS`).

**Machine-checkable consumption witness:** `validateReviewAttestations` verifies the attestation chain by arithmetic, not judgment:

- review performed after window close, within cadence
- consecutive windows chain without gaps — a coverage gap means unreviewed audit events, i.e. non-consumption, and it surfaces as a violation
- overlaps and non-monotonic orderings flagged — reconstruction-after-the-fact is distinguishable from routine review
- shape validity enforced — inverted windows, negative counts, empty reviewer identities all invalid

`consumptionWitnessPasses` is the single-verdict function a CI or gate harness calls. A review process that cannot produce passing attestations is, by construction, detectable as non-consumption. **The honest epistemic boundary, precisely: non-consumption is machine-detectable (absent, late, gapped, or inconsistent chains are decidable); consumption itself is attested-with-structural-constraints, not machine-proven — a reviewer who consumes nothing can fabricate a well-formed chain, because chain validation constrains internal consistency, not correspondence to reality. Full machine-binding of human review is impossible at the epistemic ceiling; what is designable is the fabrication COST, see the ground-truth anchoring below.**

**Consumption events are themselves audited:** `emitAuditConsumptionEvent` emits observability events when attestations are recorded and when cadence validation runs — the watcher watches the watcher; the control leaves its own evidence trail.

## 4a. Ground-truth anchoring (post-verification hardening, ariel upgrade direction)

`validateReviewAttestations` accepts optional per-window machine-computed event counts (`groundTruthEventCounts`: map of windowEndMs to count). When supplied, each attestation's `eventsReviewed` must match the machine count for its window exactly — mismatch is a `ground-truth-mismatch` violation. This converts pure assertion into partially-anchored attestation: the witness chain touches ground truth at exactly one machine-computable point. Fabrication cost rises (correct counts required) though the epistemic ceiling stands — anchored counts prove the attestation references reality, never that a human attended to it.

## 5. Audit-log access least-privilege

The paper requires byte-verification that audit-log access itself is least-privilege. Honest registration: within this lane's implementable surface, the control's logic enforces nothing about CloudTrail access directly — that is IAM-plane, provisioning-gated. What IS byte-implemented here: the consumption logic treats audit evidence as read-only input (pure functions, no mutation surface), and the review-attestation format carries no secret material by construction (counts and timestamps only). The IAM-plane verification is registered residue below.

## 6. Honest residue — provisioning-gated, registered not pretended

1. **CloudTrail/event wiring**: actual ingestion of secret-access events from CloudTrail into this classification pipeline requires the deployed event plane. The classification, escalation, and witness logic is complete and machine-tested locally; the plumbing is provisioning-gated.
2. **Alert delivery**: escalation verdicts are computed; delivery channels (pager/mail/ops surface) are provisioning-gated.
3. **Inventory population with live identities**: deployed reader identities (task role ARNs etc.) are provisioning-gated knowledge. The inventory format and seeded role-model entries are the deliverable; live-identity reconciliation is operational residue at first deployment.
4. **Review ownership assignment**: the reviewer org-role assignment is an owner decision at adoption.
5. **IAM-plane least-privilege verification for audit-log access**: requires account access; byte-verification here covers only the application-plane properties (read-only consumption, no secret material in attestations).
6. **Attestation-fabrication ceiling** (the deepest residual of the design): attestations are self-asserted data. Chain validation is arithmetic over internal consistency — shape, cadence, monotonicity, gaps — and cannot by itself prove a human actually reviewed anything. Deliberate fabrication of a well-formed chain is constrained only in part: the ground-truth anchoring upgrade (section 4a) binds `eventsReviewed` to machine-computable counts where callers supply them, raising fabrication cost at exactly one anchored point; everything beyond that anchor remains assertion. Whether issuance needs stronger binding (countersignature, append-only-store anchoring) is an owner/CTO adjudication — same launderable-attestation genus as PR159's custody booleans, one level up, registered fleet-wide.

## 7. Machine-checked witnesses (tests)

`tests/unit/secret-access-audit.test.ts` — 20+ machine-checked witnesses covering: classification correctness across all five classes; fail-closed direction (every non-expected class alerts); inventory hygiene (no secret values, no connection strings, no key material); escalation arithmetic (thresholds, window sliding, boundary inclusion, reconfigurability); attestation validation (clean chains pass; late/early/gapped/overlapping/non-monotonic/invalid all detected); emission hygiene (secret-shaped detail keys redacted even if a caller mistakes the API); totality (emission never throws).
