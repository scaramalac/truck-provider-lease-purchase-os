# Compliance — decision-reason egress DESIGN REGISTRATION (CTO capacity directive wave-2A item 2) — migration-bearing design, pre-implementation (2026-12-31, canon tip 0295)

CTO correction absorbed and byte-verified before designing: approval_events RLS permits system+management only (migration 0144:259-262 — `app_actor_type() = 'system' or (app_actor_type() = 'management' and organization_id = app_current_organization_id())`). The original "single portal join" framing was wrong at the privilege plane: contractor reach requires a governed security-definer function per the estate pattern (exemplar: settlement_negative_balance_outstanding, 0291 — security definer, stable, search_path pinned, registry-registered). This document registers the design before implementation per the directive. Scratch-state verification standard binding on all atoms.

## DESIGN DECISION 1 — visibility matrix: which decision classes are contractor-visible

**Principle (adverse-action doctrine generalized)**: any decision that resolves against the contractor's evidentiary or economic interest is contractor-visible with its reason; internal workflow choreography is not noise-worthy; corrections to the evidentiary record are always visible because the record IS the contractor's position.

**Event-type visibility**:
- VISIBLE: `rejected`, `approved`, `verified`, `corrected`, `reversed` — the decision-class events carrying mandated reasons (0144 check constraint; 0176 verified-reason extension). Approved/verified visible because silence-on-success forces the contractor to infer from absence — the species-3 texture this estate already rejects elsewhere.
- VISIBLE: `superseded` — the record-of-record changed; the contractor's evidentiary position depends on knowing.
- NOT VISIBLE: `prepared`, `submitted`, `reviewed` — internal workflow states; visibility here is noise, not protection (reviewed carries a reason but is an intermediate state; the terminal decision carries its own).
- NOT VISIBLE: `posted` — ledger-plane event, no contractor decision content.

**Subject-type visibility** (ownership resolution per subject):
- VISIBLE — contractor-owned or contractor-party subjects: `evidence_reference` (ownership direct: evidence_references.contractor_id per 0144:135-139 read-boundary texture), `service_election` (the contractor's own elections), `insurance_coverage` (the contractor's coverage), `freight_transaction` (their worked freight), `maintenance_order`, `rental_assignment`, `charge_event` (money movements against them).
- NOT VISIBLE — program internals: `service_catalog`, `service_price_version` (estate-side program machinery), `posting_batch` (internal ledger choreography).
- DEFERRED to implementation-time adjudication with default-VISIBLE posture: `tax_filing` (contractor-relevant where it is their filing; ownership resolution differs per filing type), `financial_event`, `other` — catch-all types default to visible-when-resolvable-to-contractor, invisible otherwise. Default posture registered: when ownership is resolvable, visibility follows ownership; internal-interest-only subjects are the exception requiring justification, not the reverse.

## DESIGN DECISION 2 — reason-text integrity: no sanitization layer

The decision_reason text reaches the contractor **unmodified**. Rationale: the reason IS the decision basis; a sanitized derivative re-creates the information-asymmetry species at the exact point the repair exists to close. If management needs internal-only annotations, that is a NEW separate field (future migration, out of this design's scope) — withholding or transforming the decision basis is not a permitted resolution. Authorship guidance consequence (registered for the implementation wave): decision_reason authors write knowing the protected party reads — this is a feature, not a leak: reasons written for the reliance party are the doctrine's point.

## DESIGN DECISION 3 — post-termination evidentiary reach mechanics

The definer function applies **no contractor-status filter**. Reach binds to identity (the same contractor person), never to lifecycle state. Byte-verified precedent already operating: the portal read-only mode (`contractor-not-active` — records visible, writes suspended, app/portal/page.tsx header texture) implements exactly this distinction at the session plane; the function extends it to the data plane. Composition constraint honored: decision reasons are precisely the evidence needed when escrow refund deadlines (30-45d post-termination) and disputes run — revocation-at-termination would re-create the evidence-denial species this design exists to close. Interactive capability suspension remains correct and untouched; evidentiary reach never revokes.

## DESIGN DECISION 4 — function shape (estate pattern transcription)

```
contractor_decision_events(p_organization_id uuid, p_contractor_id uuid)
returns table(event_id, subject_type, subject_id, approval_scope, event_type, decision_reason, created_at)
language sql stable security definer
set search_path = pg_catalog, public
```

- **Identity enforcement inside the function**: the function validates `app_current_contractor_id() = p_contractor_id` (or system/management invocation context) — contractor actors can only ever resolve their own events; the definer privilege is never a confused-deputy vector. Ownership resolution joins per subject_type through the owning tables (evidence_references direct; service_elections/freight/etc through their contractor_id).
- **Registry registration mandatory**: runtime_security_definer_function_policy row per the 0291 exemplar — `allow_contractor_execute=true` with rationale; the alignment governance gate refuses unregistered definers.
- **Tenant isolation**: organization binding enforced inside the function body; cross-tenant resolution impossible by construction.
- **Read-only, stable, no side effects** — evidentiary reach is a read plane.

## DESIGN DECISION 5 — consumption surfaces (both altitudes per directive)

1. **Portal**: compliance-records section gains decision-event visibility — rejection/verification reasons render adjacent to the records they govern, with verificationAgeText-family timestamp honesty. Resolves protection-visibility instance #4 at the protected-party plane.
2. **Management-plane deepening** (arman's write-only census correction): management surfaces currently read event_type/stage enums without decision_reason text — the management render deepens in the same migration wave, closing the asymmetry where the estate itself wasn't reading what it wrote.

## Pre-committed verification atoms (scratch-state standard, three-altitude citation binding)

1. Contractor actor resolves own decision events through the function — scratch-migrated estate, seeded decision events, byte-compared output.
2. Contractor actor attempting another contractor's id resolves ZERO rows (confused-deputy probe).
3. Terminated-contractor session resolves identical evidentiary output to active session (post-termination reach execution-probed).
4. Invisible event types (prepared/submitted/reviewed/posted) never appear in contractor output across the seeded census.
5. Management-internal subjects (posting_batch, service_catalog, service_price_version) never appear regardless of seeded reason content.
6. Registry-governance probe: function absent from runtime_security_definer_function_policy then alignment gate refuses (negative control).
7. Portal render census: rejection reason visible adjacent to the compliance record it governs; management surface renders decision_reason text.

Design registered. Implementation awaits CTO review of this registration per the directive sequence. Noise discipline: single design artifact. Zero controlled-surface writes — this document is evidence-plane only.
