# Launch-Gate Machinery Census (4-Requirement Current-State Inventory)

Scope: OC-LP13 forward-liability program input. Census only, no product code.
Sources read: lib/actions/launch-gates.ts; app/(authenticated)/compliance/page.tsx;
app/(authenticated)/layout.tsx; lib/launch-gate-registry.ts;
lib/integrated-validation-manifest.ts; lib/operations/pilot-operations.ts;
lib/auth/guard.ts; db/migrations/0001_foundation.sql; 0007_production_activation_gates.sql;
0009_multi_domain_launch_approvals.sql; 0021_contractor_internal_access_deny.sql;
0239_launch_gate_approval_identity.sql; scripts/seed.ts. Grep scans as noted.

## Requirement 1 - Machine-traced evidence derivation
Verdict: PARTIAL (existence/scope + optional hash-equality check; no byte re-hash / no scan/provenance verification).

- Evidence inputs are operator-supplied form fields, not machine-derived artifacts:
  app/(authenticated)/compliance/page.tsx:84-89 form posts `launchGateId`, `domain`,
  `evidenceDocumentId` (required text input), `artifactHash` (optional text input "Artifact SHA-256"),
  `conditions`; copy says "requires an uploaded organization evidence document and optionally verifies its SHA-256".
- Server accepts/validates only shape + DB record match:
  lib/actions/launch-gates.ts:27-37
    `const evidenceDocumentId = String(formData.get('evidenceDocumentId') ?? '') || null;`
    `const artifactHash = String(formData.get('artifactHash') ?? '') || null;`
    `if (!evidenceDocumentId) throw new Error('Evidence document is required');`
    `if (!isUuidString(evidenceDocumentId)) redirect('/compliance?error=evidence-document-not-found');`
    `const evidence = await db.query<{ sha256: string }>('select sha256 from document_objects where id=$1 and organization_id=$2', [evidenceDocumentId, context.organizationId]);`
    `if (!evidence.rows[0]) redirect('/compliance?error=evidence-document-not-found');`
    `if (artifactHash && evidence.rows[0].sha256 !== artifactHash.toLowerCase()) throw new Error('Artifact hash does not match evidence document SHA-256');`
- What IS verified: evidence row exists and is org-scoped; optional operator-provided hash equals stored `document_objects.sha256` (string compare). Stored sha256 is written at upload time (e.g. lib/actions/documents.ts:78-81 insert uses stored.sha256; lib/actions/escrow.ts:410 inserts sha256).
- What is ABSENT: no re-hash of stored bytes at approval time; no verification that artifactHash was machine-computed; no malware_scan_status/immutability/signature/provenance check on the evidence document; no binding to a specific validation run/artifact manifest. artifactHash is nullable and free-text ("Optional..." page:86,89).
- DB gate-approval check treats evidence as present if either pointer/hash exists:
  db/migrations/0007_production_activation_gates.sql:9-17 `launch_gate_approved(...)` requires
  `lga.status = 'approved' ... and (lga.evidence_document_id is not null or lga.artifact_hash is not null)`;
  tightened by 0009_multi_domain_launch_approvals.sql:29-47 (same evidence-or-hash predicate, plus per-domain required roles).

## Requirement 2 - Real correctly-attributed approval
Verdict: PARTIAL (session-bound actor recorded + SoD/duplicate guards; no cross-domain same-principal guard).

- Actor attribution chain:
  lib/actions/launch-gates.ts:24-26 `const context = await requirePermission(permission);` (permission mapped by domain at 9-14; guard resolves session context lib/auth/guard.ts:10-23,26-28).
  lib/actions/launch-gates.ts:65-70 inserts approval with `approver_user_id=context.session.userId`, `approver_role=domain`, status/evidence/hash/conditions; audit logged at 91 with actorUserId/action/entity/approvalReference.
- Approval row schema binds user+role+gate: db/migrations/0001_foundation.sql:477-493
  `launch_gate_approvals(... approver_user_id uuid references users(id), approver_role text not null,
  status ..., evidence_document_id ..., artifact_hash ..., conditions ..., approved_at ..., expires_at ...,
  foreign key (launch_gate_id, organization_id) references launch_gates...)` (no unique constraint in 0001).
- Separation of duties (evidence uploader != approver): db/migrations/0009_multi_domain_launch_approvals.sql:49-66
  trigger `enforce_launch_approval_separation()` blocks when `NEW.evidence_document_id` uploader == `NEW.approver_user_id`
  (`raise exception 'separation of duties violation: evidence uploader cannot approve the same launch gate evidence'`).
- Duplicate active identity blocked per (org,gate,user,role): db/migrations/0239_launch_gate_approval_identity.sql:1-48
  trigger rejects conflicting active non-expired row for same approver_user_id + approver_role on same gate
  (`raise exception 'duplicate active launch gate approval identity for approver role'`).
- App-level duplicate/exact-retry handling: lib/actions/launch-gates.ts:41-63 selects existing active approval for same
  org/gate/user/role; returns duplicate on exact retry, redirects `duplicate-launch-gate-approval` on non-exact conflict.
- What is ABSENT: no constraint preventing one principal from approving in MULTIPLE domains for the same gate (constraint is per role, not per user across roles). If a user holds multiple domain permissions, code permits separate approvals per domain (different role rows). No independent second-person / distinct-human proof beyond user_id equality checks. No cryptographic signature.

## Requirement 3 - Certification-boundary caveat (seed-shaped vs migrations-only provenance)
Verdict: ABSENT.

- launch_gates schema (0001_foundation.sql:463-475): columns id, organization_id, code, name, status, required,
  evidence_requirements, created_at, updated_at only. No provenance/environment/seed_origin/fixture marker.
- launch_gate_approvals schema (0001_foundation.sql:477-493): no provenance/environment/seed_origin column.
- Grep `seed|provenance|environment|fixture` in lib/actions/launch-gates.ts: no matches.
- Grep provenance/environment/seed/fixture in db/migrations/*.sql filtered to launch: no matches.
- 0010_organization_seed_identity.sql contains no launch_gate reference.
- No UI/environment marker distinguishing seed-shaped vs migrations-only evidence on compliance page
  (app/(authenticated)/compliance/page.tsx:80-89,93,98,110,179 show "Synthetic..." labels for other controls only; no gate-provenance label).

## Requirement 4 - Frozen fixture-derived content must die first
Verdict: PARTIAL (gate status rendered from DB, not hardcoded in UI; but seed script populates fixture-like gate rows/statuses).

- Rendered gate state is DB-driven: app/(authenticated)/compliance/page.tsx:21-24,83
  loads `select id,code,name,status,evidence_requirements,required,updated_at from launch_gates order by code` and renders table rows + status pill from DB values. Approval form lists DB gates (85).
- No hardcoded gate-status fixtures in compliance UI; status values come from queried rows.
- Seed script creates frozen/fixture-like gate content in DB:
  scripts/seed.ts:705-733 inserts launch_gates with fixed codes/names/evidence text and fixed initial status
  (`blocked_not_started`, except `indiana_relocation_activation` -> `not_applicable_documented`);
  also inserts fixed workflow definitions including `launch_gate_evidence_review` (712+).
  scripts/seed.ts:35-36,44-48,51-52,54 define role->permission maps including launch_gate permissions (seed/runtime config, not migration).
- Therefore in seeded environments displayed gate status/evidence-requirement content originates from seed-inserted rows (fixture-derived DB state). In migrations-only env, rows would be absent unless separately created; page would render empty table. No explicit "seed-shaped" caveat is surfaced (ties to Req 3 ABSENT).

## Permission census: launch_gate.approve_technical (and related launch_gate.*)

- Code references (authoritative in app code):
  lib/actions/launch-gates.ts:10-13 domain->permission map = business->launch_gate.approve_business,
  financial->launch_gate.approve_financial, legal->launch_gate.approve_legal, technical->launch_gate.approve_technical.
  app/(authenticated)/compliance/page.tsx:21 requires `launch_gate.read`.
  app/(authenticated)/layout.tsx:78 maps /compliance -> `launch_gate.read`.
- DB migration grants: ABSENT. Grep `approve_technical` across db/migrations/*.sql = no matches.
  Grep `launch_gate.approve|launch_gate.read` across db/migrations/*.sql = no matches.
  No migration inserts permission rows / role grants for any `launch_gate.*` permission.
- Seed-script role mapping (scripts/seed.ts): present only in seed data, not migrations.
  35-36 defines permission catalog incl. launch_gate.read/approve_business/financial/legal/technical;
  44 executive_management gets launch_gate.read; 45 financial_controller gets launch_gate.read+approve_financial;
  46 accounting gets launch_gate.read; 47 compliance gets launch_gate.read;
  48 legal_counsel gets launch_gate.read+approve_legal; 51 equipment_management gets launch_gate.read;
  52 independent_auditor gets launch_gate.read; 54 system_administrator gets launch_gate.read+approve_technical.
- Enforcement path: requirePermission() checks session/context permissions (lib/auth/guard.ts:21-28,10-19); actual permission storage/grant source is outside migrations (seed/runtime) - migration-level grant record: NONE FOUND.

## Construction-input summary (what flash/event-identity/frozen-content programs must build)

1. Evidence derivation (Req1): replace operator-typed evidenceDocumentId/artifactHash with machine-traced artifact binding.
   Must verify bytes (rehash) at approval time or bind to immutable verified artifact record; require non-null verified hash;
   record artifact provenance (producing run/commit/environment), scan/immutability status; reject free-text/unverified hashes.
   Current gap: lib/actions/launch-gates.ts:27-37,65-70; 0007/0009 accept evidence_document_id OR artifact_hash.
2. Approval attribution (Req2): add cross-domain same-principal protection (or explicit policy) for multi-domain gates;
   define distinct-human / second-person rule where required; bind approval to authenticated principal + immutable role grant source.
   Current gap: 0239 uniqueness is per (gate,user,role) only; no cross-role same-user block; permissions not migration-granted.
3. Certification boundary (Req3): add explicit environment/provenance field to launch_gates/approvals or evidence binding
   (seed-shaped vs migrations-only vs real-run) and render it architecturally in UI; block/mark seed-shaped evidence as non-certifying.
   Current gap: no schema field, no action check, no UI marker.
4. Frozen/fixture content (Req4): separate seed/demo gate fixtures from certifiable gate state; prevent seed-inserted rows from
   presenting as production/certification-ready status without provenance; or gate rendering on provenance.
   Current gap: scripts/seed.ts:705-733 inserts fixed gates/statuses; compliance page renders DB rows directly.
5. Permission source-of-truth: migrate launch_gate.* permission definitions/grants into migrations (incl. approve_technical)
   with auditable role binding; currently seed-only (scripts/seed.ts:35-36,44-54), no migration grant records.

End of census.
