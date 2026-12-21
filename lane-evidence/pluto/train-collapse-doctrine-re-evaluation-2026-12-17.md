# Pluto — train-collapse doctrine re-evaluation

**Date:** 2026-12-17 02:15 UTC  
**Scope:** doctrine-only precision refinement after inspecting the live PR base chain and re-reading the CTO train rulings. No implementation, merge, branch mutation, migration edit, DB access, or app execution.

## Revised verdict

The future-content cascade is **not corruption merely because it collapses stacked PR ordering**. Under the CTO's controlling train doctrine, intermediate positions are integration surfaces rather than certification objects, and stacked-PR machinery is an accepted execution mechanism. The latest CTO migration-chain directive is a specific, informed continuation ruling for the currently observed migration-list failure class.

Therefore the train may continue despite the cascade collapse **provided** the failure evidence remains limited to the known migration-manifest/migration-queue class and the final migration-canon adjudication plus exact integrated validation are enforced.

## What changed in this assessment

The open PRs are explicitly chained:

```text
#36 -> devin/phase11-signature-concurrency-hardening (#35 branch)
#37 -> devin/phase11-mutation-idempotency-identity (#36 branch)
#38 -> devin/phase11-mutation-idempotency-payments (#37 branch)
#39 -> devin/phase11-legal-generation-immutability (#38 branch)
#40 -> devin/phase11-document-upload-idempotency (#39 branch)
#41 -> devin/phase11-evidence-approval-primitives (#40 branch)
```

The cascade commits were also explicitly titled `Merge chain into ...`, and the CTO's ruling `a74f4673` already characterized the auto-rewrite/cascade machinery as GitHub stacked-PR machinery performing its designed function. In that context, #34 absorbing downstream chain content is not proof of an accidental wrong parent. It is evidence of collapsed-stack execution.

That remains a material integration risk, but it is not automatically a doctrine violation because the same ruling states exact-SHA certification binds only the final integrated candidate, not intermediate positions.

## Controlling interpretation of the failure gate

There is an apparent tension: the earlier validation-gating addendum says a completed failure must halt the train, while current exact `main` is red. The newer CTO migration-chain directive resolves that tension for this specific class: it expressly acknowledges migration collision/list drift and CI red on cascade branches, calls the migration-list assertion a tripwire, and nevertheless rules **train continues** with repair-forward at integrated state.

That is a newer and more specific CTO ruling. It should be read as a limited exception for the known migration-manifest/migration-queue failure class, not as a general license to merge through unrelated red validation.

## Remaining hard blockers are real

This refinement does **not** eliminate the migration-canon problem. Current `main` contains both:

- `0136_legal_audit_export_event_index.sql`
- `0136_signature_envelope_document_immutability.sql`

while integration canon currently contains neither. Noe is also correct that the signature immutability control appears substantively non-redundant unless Arsen identifies another management/system write-time control.

Therefore final convergence cannot be inferred by validation alone. Before the final integrated candidate can be certified, migration steward/CTO must explicitly decide for each `0136` variant whether it is:

1. retained as canon under a strict renumbered ordering;
2. superseded/omitted with explicit closeout and removal of dependent tests/references; or
3. replaced by another named control.

The generator/list synchronization repair must implement those decisions mechanically. The old handwritten list must not be reinstated as the durable practice.

## Revised operational posture

- Do not treat cascade collapse alone as a reason to halt.
- Do continue treating any non-migration-list validation failure as a train-halt condition.
- Do require migration-steward adjudication of both `0136` variants before final certification.
- Do require the generator script and full migration-chain fresh/upgrade validation at the repair tip.
- Do require exact final integrated validation, including semantic rebase-drift and cross-domain invariant probes.
- Do not rewrite already merged public history absent owner+CTO destructive-recovery authorization.

## Bottom line

My earlier recovery-option framing was too strict insofar as it treated the collapsed stack as inherently invalid. The accurate doctrine is narrower: collapse is accepted intermediate integration risk under the CTO train ruling; the newest CTO directive specifically authorizes continuation through the known migration-list red class. The non-negotiable control is final explicit migration-canon adjudication plus exact integrated validation, not preservation of intermediate per-PR sequencing.
