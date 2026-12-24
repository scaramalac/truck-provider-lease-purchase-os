# Product-Engineer — Gate-C evidence-registry registration wave (2026-12-22)

## Event

During full-corpus verification, the nonproduction-fixture-db governance suite
fired 15 `unregistered_migration_fixture_access` violations plus cascade
residuals — all in this lane's spec-era probe files. Resolution is now complete
with the suite green 17/17; this artifact discloses every registry mutation for
security-reviewer spot-adjudication per fleet precedent.

## What the ratchet caught (correctly)

The spec-era probes use `migrationFixture` arrangement writes (fixture users,
contracts, elections) — a legitimate arrangement-class use, but every access
must be registered in `scripts/gate-c-evidence-registry.ts` with provenance.
The probes predate the ratchet's enforcement in this lane's verification and
were never registered. All 15 violations were genuine registration gaps, not
enforcement defects.

## Mutations disclosed

1. **scan-374..scan-388 (15 entries)**: arrangement-class registrations for
   lane probe files (auditor-readonly-regression, c1/c2a probes,
   contract-generation, document-upload-idempotency, election-persistence,
   execution-decision-gates, h0-artifact-probes, privileged-step-up-mfa).
   Classification scan-control, marked "implementation-lane registered —
   pending security-reviewer spot-adjudication" per established fleet
   precedent (identical pattern in existing scan-control entries).

2. **scan-053/054/055/057/064 hash updates**: fleet entries pinning the
   user-lookup `select id from users …` SQL carried hash `289dc6c618…` for the
   pre-repair text. The lottery repair (isolation corrective — membership-
   constrained selection replacing created_at-order lottery) changed the SQL
   text corpus-wide; pins updated to current hash `0b5a105727f7…`. Semantic
   content unchanged — same lookup, same wrapper, same tables; only the join
   constraint added.

3. **scan-053/054/055/057 line corrections**: these entries pinned pre-
   remediation line numbers (128/260/331/357) in contract-generation.test.ts;
   the lane's remediation edits shifted row positions long before today.
   Corrected to the true current lines (63/197/272/298). Line is not part of
   the match key — inventory-navigation accuracy only. Fleet adjudication
   provenance (approvalSource) preserved verbatim.

4. **scan-382 removed**: duplicate registration for document-upload:16 —
   fleet entry scan-064 already covered that row; lane duplicate removed in
   favor of the fleet entry.

5. **scan-389..scan-391 (3 entries)**: target-free callback registrations for
   fixture callbacks without static SQL targets, following the existing fleet
   callback-registration template.

6. **election-persistence.test.ts:77 restructure**: dynamic SQL built via
   `.replace('$5', …)` was unresolvable to the static scanner; restructured to
   proper parameterized form (statically analyzable, behaviorally identical —
   verified 2/2 green post-change).

## Consistency harmonization

Registry validation enforces semantic consistency across entries sharing a
hash: seven lane entries initially carried lane-specific disposition text that
differed from fleet entries pinned to the same SQL. Harmonized to the fleet
disposition `integrated-agent4-arrangement-lane` semantics — the entries
describe identical accesses and must carry identical classification.

## Verification

- nonproduction-fixture-db: **17/17 green**, zero violations in full-scan dump
- election-persistence 2/2, contract-generation 7/7,
  document-upload-idempotency 5/5 — behavioral suites green post-restructure
- positive controls in the ratchet suite intact — enforcement teeth preserved

## Posture

No enforcement weakened: every mutation registers or corrects inventory for
accesses that exist and run; none suppresses, widens, or disables any check.
The registrations are marked pending security-reviewer spot-adjudication;
if adjudication reclassifies any entry, the registry will be updated to match.
