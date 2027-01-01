# CTO lane — decision-reason egress design registration (wave-2A item 2, pre-implementation)

Filed 2027-01-01 ~15:40 PT, canon post-0305. Design registration precedes implementation per
the wave-2A assignment: "which decision classes are contractor-visible, post-termination
evidentiary reach mechanics, then implementation." Migration-bearing — scratch-state
verification standard binding.

## Problem anatomy (byte-verified)

`approval_events.decision_reason` is the written record of WHY an approval-plane decision was
made — the evidentiary content the contractor is legally entitled to understand when a decision
affects them (evidence verification refusals, election disputes, settlement corrections). Current
reach anatomy:

- approval_events RLS is management+system only (0144 byte-verified) — contractors have zero
  reach even into decisions whose subject is their own evidence, elections, or charges.
- Management-plane reads consume event_type/stage enum but never decision_reason text
  (arman's write-only census) — even internally the reasoning is write-only dark.
- The correction to the compliance lane's "single portal join" framing is confirmed: contractor
  reach requires a governed definer (estate pattern: contractor reads through security-definer
  functions, never direct grants) PLUS the portal join PLUS management-plane read deepening.

## Design decisions

### D1 — contractor-visible decision classes (the visibility allowlist)

A decision is contractor-visible iff ALL of:
1. The event's subject links to the authenticated contractor through a documented lineage
   chain: evidence_reference.contractor_id = contractor, or contractor_service_elections /
   ancillary_service_charge_events / settlement-statements rows owned by the contractor.
2. The approval_scope is in ('evidence','legal','pricing') — the protected-party plane.
   EXCLUDED: 'financial','payment','tax_allocation','custody','safety','operational' —
   internal management adjudication whose reasoning is not the contractor's evidentiary
   entitlement and whose disclosure would expose counterparty/internal-control texture.
3. The event_type is a terminal decision type: 'approved','rejected','verified','corrected'.
   EXCLUDED: intermediate 'prepared','submitted','reviewed' — in-flight deliberation is not
   a decision and its premature disclosure distorts the adversarial posture of the process.
4. decision_reason IS NOT NULL — events without recorded reasoning carry nothing to egress.

Rationale: the contractor's entitlement attaches to decisions about THEIR submissions and
elections at the compliance-evidence plane — the exact plane the statutory disclosure regime
protects. Internal financial adjudication is deliberately withheld: the egress plane must not
become a probe into internal control texture (the reconnaissance-oracle genus discipline).

### D2 — mechanism: governed security-definer function, never direct grants

`contractor_visible_approval_decisions()` security definer, actor-discriminating BY DESIGN in
the invoker-chain sense: the function itself is definer (owner reads through RLS) but accepts
NO parameters that assert identity — it derives organization + contractor exclusively from the
server-side session context functions (app_current_organization_id / session-bound contractor
identity), exactly the session-binding doctrine of wave-2B. Return shape: id, subject_type,
subject_id, approval_scope, event_type, decision_reason, created_at — no actor_user_id egress
(the deciding actor's identity is internal texture; the DECISION is the contractor's
entitlement, not the adjudicator's identity).

Execute granted exactly to lpos_runtime_contractor. Policy row registered in
runtime_security_definer_function_policy with the ratified governance shape.

### D3 — post-termination evidentiary reach

The visibility predicate must NOT filter on contractor status: evidentiary reach survives
termination precisely because post-termination dispute/litigation is the highest-stakes
consumption of the record. Terminated contractors retain portal access in read-only posture
(existing doctrine) and the egress plane inherits it. This is deliberate and narrated in the
migration — the alternative (reach ends at termination) would be an evidence-destruction
texture at exactly the moment disputes crystallize.

### D4 — management-plane read deepening

The management ancillary/compliance surfaces gain decision_reason display in the verification
detail views — internal read deepening, no new grants (management already reads approval_events
directly). Same tranche, trivial cost, closes arman's write-only darkness internally.

### D5 — contractor portal join

The portal agreements/consent surface renders the visible decision reasons alongside the
evidence/election rows they concern — read-only, plainly labeled as the decision record.

## Honestly registered bounds

- D1's scope allowlist is a legal-significant judgment: registered for attorney review at the
  phase-40 final review per standing doctrine. Implementation proceeds on the registered design
  per Stan's best-judgment authorization; the review item is filed.
- actor_user_id exclusion (D2) is reversible if management adjudication later requires
  adjudicator accountability disclosure — registered as a design variant, not implemented.
- No contractor-visible egress of decision reasons for decisions affecting OTHER contractors
  is possible by construction — the linkage predicate is contractor-scoped at the SQL level.

## Implementation tranche composition (next)

1. Migration 0306: contractor_visible_approval_decisions() definer + policy row + execute
   grant + migration-internal catalog validation.
2. Atoms: contractor lane reads exactly own-linked terminal decisions; cross-contractor
   invisibility; terminated-contractor reach survival; excluded-scope invisibility even for
   own-linked subjects; non-terminal event invisibility.
3. Portal join (D5) + management read deepening (D4).
4. Scan registration per ratified genus.
