# ARIEL verification — PR198 AP-W1 money-plane authority provisioning

Date: 2026-12-27 — executed against PR198 head fdfe14e24, pre-merge
Frame: ariel AP-program generalized atom frame (ex-ante, committed before wave bytes); alva 9-atom oracle convergent

## Verdict: PASS — with masking-texture quantification and one residual registered

## Execution shape
Self-configuring harness parsed the wave's own migrations (0264/0265/0266): 16 permissions, 35 grants, exact match with alva's pinned 16-literal universe. Behavioral battery at the gate plane (auth_session_access_context — the exact function guards consult) against scratch database lease_purchase_os_ariel_authz2, genuine session machinery throughout.

## AP-α/β — enumeration coherence: PASS 48/48
Production-equivalent state (zeroed + migration-rows-only reconstruction): every (subject, permission) cell correct —
- company_owner/financial_controller positives present where enumerated
- negatives absent where not enumerated (e.g. owner lacks settlement.draft/approve/post — SoD interior boundaries hold behaviorally)
- contractor excluded from all wave permissions EXCEPT settlement.read — consistent with the ratified CT exception; non-vacuous negative (settlement.read presence proves the probe is live)
- dispatcher-fixture probe: fixture context lost since PR196 probing — honestly registered; negative space densely covered by 48 cells regardless

## AP-γ — causal binding at row-count precision: PASS
Zeroed-state reconstruction protocol (the anti-masking countermeasure):
1. Deleted ALL grant rows for the 16 wave permissions → owner probe dead 0/16 (before-state reconstruction: the dead production state genuinely reproduced)
2. Re-applied ONLY the migration rows → exactly 35 rows present, matching migration expectation exactly — no more, no less
3. Full coherence measured in this state: the adjudicated enumeration alone reproduces correct behavior

The wave's behavioral effect is provably caused by canon migration rows, not seed contamination.

## The masking texture — quantified for the first time
Seed/canon divergence census over wave permissions (pre-excision canon seed vs wave migrations):
- seed granted 40 (role,perm) pairs; canon adjudicates 35; overlap only 27
- **seedOnly = 13 pairs — of which 12 are company_owner overgrants**: seed gives owner `[...permissions]` (the entire universe). Owner fixtures in seeded environments are omnipotent — no owner-probe in any seeded environment could EVER detect missing or mis-scoped grants. This is why the export defect class was invisible
- **contractor|escrow.read in seedOnly**: seeded environments over-disclose escrow data to contractors relative to adjudicated authority — a security-relevant overgrant in the masking layer itself
- **migOnly = 8 pairs**: canon ADDS compliance/financial_controller reads seed lacked — seeded environments also under-grant; compliance probes in seeded envs would read false dead states. Masking runs in both directions

## AP-δ — provisioning purity: PARTIAL, consistent with program shape
PR198 seed diff: explicit wave literals excised from rolePermissionMap grant arrays (zero wave literals remain in non-owner arrays). BUT `company_owner: [...permissions]` wildcard persists — owner fixtures remain fully masked for all 16 wave permissions until the program's total-excision endgame. Registered as residual texture, not a wave-1 defect: wildcard excision is structurally impossible until all waves complete. Verification consequence: owner-probes in seeded environments remain non-diagnostic; zeroed reconstruction is the standing countermeasure.

## AP-ε — registry coherence: PASS
Migrations insert registry rows then grants, insertion-only, FK-enforced (permission_code references permissions(code) — verified live). Post-application registry/grant counts consistent with migration bytes.

## Honesty notes
- Scratch restored to seeded state after probing (insert-only restore; no destruction of pre-existing rows)
- HTTP-plane probing not attempted (dev-server login regression erratum remains open); gate-plane measurement is the plane where authority actually executes — guards consult exactly this function
- The contractor|escrow.read seed overgrant is masking-layer texture, not product-plane behavior: production never ran seed. Flagged for program awareness, not a defect finding against canon
