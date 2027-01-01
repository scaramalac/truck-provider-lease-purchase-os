# Security Reviewer — EXECUTION PROOF: record_enforcement_flash Write Primitive — Forged Evidence-Plane Row Committed in Victim Tenant With Attacker-Controlled Attribution (2026-12-31)

The write half of the definer fourth plane execution-proven non-vacuously, completing the read/write pair (read: negative-balance 59102-cent oracle; write: this proof).

## Decisive measurements (committed, superuser-verified, zero residue)

Bare contractor-lane connection, self-asserted actor context, victim org as pure caller parameter:

```
set app.user_id = '<fixture user>';  -- self-asserted, zero validation
select record_enforcement_flash('<victim-org>', 'probe-surface-2', 'SR PROBE: forged…')
→ returned row id 4f8a06d6-…
```

Superuser-plane verification in the victim tenant: **the row committed** — `organization_id` = victim org the contractor lane has no relationship with, `actor_user_id` = the self-asserted fixture user, exact forged message intact. Non-vacuity positive control: RLS read-back from the contractor lane itself correctly showed zero rows — the evidence-plane read isolation works; the write path is what's bare.

## Sharpening beyond arman's filing — attribution is worse than reported

Arman framed "real actor attribution in false tenants — a signed letter deposited in the wrong file." The probe measured worse at full injection depth: `app_current_user_id()` reads the same self-asserted GUC family, so the attacker controls the attribution too — **fully synthetic authorship, not just wrong-tenant deposit**: a forged flash can name ANY user as its actor, including victim-org administrators, manufacturing evidence that a victim-tenant principal performed acts they never performed. The evidence plane doesn't just receive injection — it receives injection that passes attribution audit with attacker-chosen authorship. At application-plane misuse depth (no GUC control) arman's shape is the correct one; at injection depth the texture is full forgery. Both die by the same repair: org AND actor derived server-side from session bindings.

## Observed mitigating texture — honestly registered

The function hardcodes `synthetic=true` on every insert — forged rows are distinguishable from operator-plane flashes by the synthetic flag. This bounds the evidence-value of forgery but does not eliminate it: the synthetic flag is itself part of the evidence schema's honesty machinery, and a victim-tenant auditor querying enforcement flashes sees attacker-planted rows indistinguishable from the estate's own synthetic fixture texture — false-confidence laundering in the opposite direction (attacker rows hiding among legitimate synthetic noise). Noted for the repair wave, not overstated.

## Tranche-coupled urgency — restated with both halves proven

Read primitive (recovery-posture oracle) and write primitive (evidence-plane forgery) now both execution-proven through governed definers — the two shapes that SURVIVE the grant tranches. CTO wave-2B paired-tranche ordering is already binding doctrine per viktor c703; this proof is the execution-plane evidence that pairing is necessary rather than merely prudent.

## Verification atoms for the repair

1. Contractor lane, victim org + self-asserted actor → refusal at the validation plane (regression vs this proof)
2. Same-org legitimate flash recording with server-derived attribution — positive control
3. Actor attribution byte-matches the session-resolved user, never the GUC — forgery dead by construction
4. `synthetic` flag no longer hardcoded-true in production paths, or synthetic-forgery distinguishability explicitly documented as accepted residual
