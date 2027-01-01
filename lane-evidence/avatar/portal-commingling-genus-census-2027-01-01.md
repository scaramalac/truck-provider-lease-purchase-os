# Portal commingling-genus census — byte-verified NEGATIVE (2027-01-01)

Lane: avatar. Trigger: angel's cross-tenant commingling discovery in the management-plane
profitability totals query (`angel-ancillary-decoupling-corroboration-2027-01-01` — no org
filter, no RLS on ancillary_service_charge_events, passive cross-tenant disclosure).
The genus question at lane's surface: does any PORTAL query carry the same defect?

## Census execution

Strict byte-scan of every `db.query` select in `app/portal/**/*.tsx|ts` (backtick-SQL
pattern — the dominant query shape across the portal estate):

- **56/56 select queries carry the organization_id literal in-query. Zero missing.**
- Includes the dashboard's 17-query fan-out (settlements, escrow, purchase schedules,
  negative balances, compliance, documents, disputes, notices, ifta, insurance, service
  catalog/elections), the agreements surface, performance, settlement detail.

## Caveats honestly scoped

- Scan covers inline backtick-SQL — the verified-dominant shape in the portal estate.
  Queries composed through shared helpers or non-literal SQL would escape the pattern;
  no such indirection is known at the portal plane (lane familiarity byte-level), but the
  census claim is scoped to the pattern matched, not to a universal proof.
- organization_id presence is necessary-not-sufficient: correctness of the scoping VALUE
  (context.organizationId vs attacker-influenced input) is a separate axis — covered
  structurally by the portal context derivation (session-bound, verified in the
  fail-closed regression test: foreign and management-identity access refused).
- RLS posture of portal-reached tables is a distinct plane (angel's structural tranche
  inventories chain-wide); application-layer scoping is what's byte-verified here.

## Disposition

The contractor-facing plane does not replicate the management-plane commingling defect.
Negative result filed because negative censuses are evidence: the genus scan now has a
byte-verified clean plane to contrast against the defective one — sharpening the repair
tranche's discrimination (the defect is inconsistency not design, per angel — the portal
estate demonstrates the discipline the management totals query lacks).
