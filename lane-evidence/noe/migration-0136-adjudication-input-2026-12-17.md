# Noe — both `0136` migrations adjudication input (2026-12-17 02:00 UTC)

Read-only migration-steward input. This supplements, does not replace, the train-corruption halt/scope requirement.

## Summary recommendation input

| migration | integration canon status | technical assessment | Noe input |
|---|---|---|---|
| `0136_legal_audit_export_event_index.sql` | absent | directly supports an existing audit-export query | probably retain as low-risk additive performance canon |
| `0136_signature_envelope_document_immutability.sql` | absent | database evidence-immutability invariant not duplicated by `0137`/`0224` | presumptively required; renumber forward if retained |

Final decision remains Arsen/migration steward + CTO.

## Legal audit index

Current main file:

```sql
create index if not exists legal_workflow_events_org_created_id_idx
  on legal_workflow_events (organization_id, created_at desc, id desc);
```

Integration canon audit export query in `lib/legal-workflow/reports.ts` still does:

```sql
where e.organization_id=$1
order by e.created_at desc,e.id desc
limit 5000
```

The index exactly matches that query shape. It is additive, nonsemantic, low-risk performance infrastructure. Its absence from integration canon looks more like omitted residue than evidence of intentional harmfulness. Retaining it would not block correctness, but it does require explicit canon acceptance because it is currently an integration-omitted variant resurrected by the train.

## Signature envelope-document immutability

As detailed in `lane-evidence/noe/signature-0136-canonical-necessity-input-2026-12-17.md`, this trigger is not redundant:

- `0137` handles active-envelope uniqueness/parent locking and is permissive for terminal parents;
- `0224` isolates contractor/anonymous actors but does not fully bind management/system write lanes;
- original #35 tests expect insert/update/delete rejection after envelope preparation.

Unless Arsen identifies another canonical control, omission leaves a real evidence-mutation gap. If retained, renumber rather than colliding with legal `0136`.

## Sequencing implication

If both are retained, the clean canonical order is not determined by this note. `0155` is observed free in the original migration series, but CTO/migration steward must choose the exact ID after checking dependency/order semantics. Do not rename or edit already-applied migrations on any long-lived database without explicit migration-row reconciliation doctrine.
