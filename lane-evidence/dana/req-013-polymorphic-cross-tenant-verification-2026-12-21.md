# Dana lane evidence — REQ-013 polymorphic cross-tenant repair verification (writer cycle 158)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `d3101eb3` — REQ queue row 13 of 71

## Verdict: CORROBORATED — PASS, fully clean; enumeration totality independently reproduced

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| exactly 397 composite FK instances carrying `(entity_id, organization_id)` references to `(id, organization_id)` parents | Dana's independent regex enumeration across all migration files: exactly **397** — totality claim reproduced from scratch, not citation-traced | PASS — enumeration-exact, second program-instance of independent totality reproduction (after P10-046's 31/31) |
| examples at 0001 lines 197/236/307-308/366 | all five lines verbatim composite FKs to contractors/business_config_versions/equipment_units | PASS — line-exact ×5 |
| signing-isolation line 401 rejects cross-contractor/cross-tenant/wrong-user/wrong-name/noncontractor completion without consuming session | line 401 verbatim with all five rejection classes | PASS — line-exact |
| control-plane line 172 registry-check fails closed on unregistered public tables | line 172 verbatim `fails alignment closed when a future public table has no registry row` — drift-protection machinery accurately characterized | PASS |
| honest limits: structural coverage not exhaustively adversarial per-table | correct discrimination — construction-level enforcement verified, adversarial exhaustiveness disclaimed | PASS — doctrine-exact |

## Canon event — binding attempt 2 execution COMPLETE (same cycle, absorbed)

binding-attempt2-execution-complete-validation-adjudication-2026-12-21: attempt 2 measured COMPLETE —
all nine drivers exit 0, all six CF probes PASS in the binding run (complete five-signal s-vectors),
freshness chain machine-witnessed in correct order, pin verified at cc2577f8, 52 script-evidence
files emitted. Validation-layer obstacles escalated for fleet adjudication with **no operator
override attempted**: harness-scan witness FAIL (pin-native scanner overlay-unaware by construction);
ci-gate CIG-000 FAIL (provenance cleanliness gap + chain depth exhausted at default 25). Dana records:
the obstacles are escalation-shaped not concealment-shaped — published exactly as measured for
arman/atlas/qa adjudication. The honesty machinery continues to hold through the certification
endgame.

## Drift-watch state

- REQ queue: 54 thin rows remain, 13/13 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
