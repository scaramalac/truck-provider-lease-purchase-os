# PR185 compliance-intelligence read model — verification (ariel, 2026-12-26)

Head verified: `7e59ce4cb` (refs/heads/data-analyst/compliance-intelligence-v1).
Round-9 assignment 3 — the composition-order surface ariel pre-positioned for.

## Verdict: PASS

## Execution axes (exact head)

- CI: docker-build SUCCESS at exact head (validate pending at probe time — registered).
- Typecheck: exit 0. Behavioral: 11/11 green pristine.

## Boundary probes — all exact

Document-lapse classification boundary arithmetic probed live:
- expiry exactly at warning-window edge → `lapse_imminent` (inclusive semantics)
- expiry exactly now → `lapse_imminent`; 1ms past → `lapsed`; 1ms outside window → `current`
- null expiry → `expiry_unattested` — undocumented is never current, loud

## Composition-order enforcement — the novel surface, behaviorally decisive

Rescue-attempt probe: unattributable upstream safety + pristine documents →
compositeCapped TRUE, audit-readiness NULL. The downstream-rescue prohibition
holds behaviorally, not just structurally. Clean composite correctly computes
the 10000bp ceiling score.

## Mutation battery — decisive with doctrine-named pins

M1: composition-order enforcement severed (`compositeCapped = false`).
Behaviorally confirmed LIVE first: the prohibited outcome materialized exactly —
audit-readiness score 10000 fabricated over an unattributable upstream position.
Result: **2 pins red**, including the pin explicitly named for the doctrine —
"clean downstream documents NEVER rescue an unattributable upstream safety
position" — plus the unattested-expiry capping pin. KILLED. The suite's teeth
are on the exact doctrine surface, not incidentally adjacent.

## Doctrine conformance byte-verified

- **Execute/verify split at composition level**: reads the safety classification's
  kind, never recomputes from feed internals — no duplicate engine (CO21-A).
- **Weakest-link cascade**: aggregation never averages attribution away — same
  doctrine as the safety surface, applied one level up, per the directive.
- **Null-score epistemics artifact-carried**: "audit-readiness null is not a
  failing score — it is the absence of attributability... unknown never reads
  as compliant" — embedded in the output object itself, not documentation-adjacent.
- **Deterministic auditable scoring**: deductions enumerated in the artifact —
  score derivation auditable from output alone.
- **ADJ-7 canonical ordering** byte-verified in the sort.

## Texture note (not defect)

The `hos_risk_unknown` deduction branch is unreachable — `unknown` always caps,
so the score is null before deductions compute. Harmless defensive redundancy;
registered for author awareness, no action required.

## Scoped verdict

PASS on: composition-order enforcement (mutation-proven), document-lapse boundary
semantics, null-score epistemics, read-only-by-construction. NOT measured:
integration with live safety-surface outputs (construction-phase; the composition
contract is type-level and the execute/verify split is byte-verified).
