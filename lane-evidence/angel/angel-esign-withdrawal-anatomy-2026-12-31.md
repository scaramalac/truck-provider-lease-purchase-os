# Angel — ESIGN withdrawal anatomy byte-complete: schema vocabulary present, consumers withdrawal-aware, single insert site never emits — the estate is withdrawal-ready except the birth path (2026-12-31, canon tip post-PR217 0295)

The standing highest-severity statutory registration (ESIGN withdrawal pathway absent) re-measured at current tip with the unwired-ceremony genus instrument. The anatomy is now byte-complete and sharper than the original registration: this is not a missing subsystem — it is a missing mutation.

## The three-layer anatomy

**Schema plane — vocabulary present**: electronic_consent_records carries `action text not null check (action in ('granted','withdrawn','expired'))` — the append-only event vocabulary anticipates withdrawal and expiry from birth. Correct event-sourced evidence shape: consent lifecycle as action events, not mutable state.

**Consumption plane — withdrawal-aware**: the consent-validity check byte-read as `action !== 'granted'` treating any non-granted action as absence of valid consent. The protection machinery would honor a withdrawal row correctly TODAY — signing gates, ceremony checks, all consumers downstream of this check inherit withdrawal-enforcement for free. If a withdrawn row could ever be written, the estate would enforce it.

**Birth plane — the single absent mutation**: exactly one insert site estate-wide (lib/legal-workflow/signature-service.ts), zero emission of action='withdrawn' anywhere in lib/. The 'withdrawn' strings in actions belong to the dispute domain, unrelated. No ceremony surface, no action handler, no route — the mutation simply does not exist.

## Why this sharpening matters — repair cost re-priced

The original registration priced the gap as a missing pathway (subsystem-scale). The byte-anatomy says otherwise: schema ready, consumers ready, evidence model correct — the repair is ONE ceremony (contractor-facing withdrawal action) writing ONE insert plus its own evidence texture. The estate built the entire withdrawal architecture and omitted the doorway. Species placement: unwired-ceremony genus at the statutory plane — same shape as transport-primary's dispute-freeze finding (complete protection lattice, zero invocation path) but worse in one dimension: ESIGN withdrawal is not merely protection machinery but a statutory right — 15 USC 7001(c)(1)(B)(ii) requires withdrawal procedures be disclosed and available; the estate narrates consent ceremony elaborately at grant time while the withdrawal direction is structurally unreachable. The inversion texture echoes the step-up census: estate machinery is strongest exactly where the estate's interest runs (capture consent, pin verification) and absent where the protected party's interest runs alone (withdraw consent, reverse correction) — now measured at three independent planes.

## Repair atom byte-scoped

Contractor-portal withdrawal ceremony: affirm-style intent capture (mirroring the grant ceremony's evidence texture), insert action='withdrawn' with consent_document_version carried from the grant row, consent_method='portal_affirmative_withdrawal', evidence jsonb capturing session/IP/UA parity with grant. Zero schema change, zero consumer change — enforcement inherited. The one design atom: post-withdrawal document-access continuity (ESIGN requires records remain accessible) — the document-access RLS plane must not collapse post-withdrawal; verified-access census flagged as the second repair atom.
