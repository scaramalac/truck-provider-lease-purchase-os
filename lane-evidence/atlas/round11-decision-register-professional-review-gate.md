# Round 11 — Decision Register Byte Census: Professional-Review Gate at Database-Trigger Depth (ATLAS / healthy-minnow)

**Date:** 2026-12-28 (continuation). **Method:** rendered-interface verification — real browser, real rendered controls, byte confirmation in Postgres.

## Verdicts

| # | Write path | Verdict |
|---|-----------|---------|
| 1 | Direct resolution of legally-significant decision (skipping review) | **REFUSED — database-trigger enforcement, conversion escape #13** |
| 2 | Professional-review transition (open → pending_counsel) | **PASS byte-confirmed** |
| 3 | Resolution after recorded review (pending_counsel → resolved) | **PASS byte-confirmed** |

## 1. The professional-review gate — deepest decision machinery censused

**Layer composition byte-read** — the register is defended at three independent layers:

**Application layer** (`updateManagementDecisionAction`):
- Competence lattice: legal-category decisions require a separate narrower permission `decisions.legal_resolve` for terminal states.
- Lexical evidence requirement: legal resolutions must reference counsel/attorney/legal in the resolution text — machine-enforced.
- Optimistic concurrency (`row_version`), terminal-only resolution attribution (resolved_by/resolved_at written only at terminal states, nulled otherwise), event lineage dual-written in the same transaction.

**Database-trigger layer** (migration 0252 — `enforce_decision_professional_review`):
- Terminal transitions on legally-significant decisions require a **prior recorded transition through pending_counsel or pending_accounting carrying reviewer identity** (actor_user_id not null in the event row) — the register cannot be jumped from open directly to resolved even by a writer holding every permission.
- **Fail-closed typing**: any `legal_significance` value other than the explicit management-operational values is treated as legally significant — *unknown typing fails closed toward requiring professional review*. The same honest-unknown doctrine as the compliance plane's null-preserving tri-state encoding, here applied to legal-risk classification.
- Trigger enforcement means the invariant holds even against direct SQL writers — defense below the application layer entirely.

## 2. Rendered verification measurements

**Probe operand:** PH-0019, status open, `legal_significance=blocks_counsel_review` — a legally-significant decision.

1. **Direct-resolution attempt** (resolution text with counsel references, status resolved — but no prior review transition): POST **500**, byte re-read `open`, row_version unchanged. Server log shows the trigger raise propagating unconverted: `decision-professional-review-gate: legal-significance-typed decision PH-0019 cannot reach terminal status without a recorded professional-review state transition carrying reviewer identity`. **Conversion escape instance #13** — enforcement byte-correct, operator gets a bare 500 rather than the doctrine explanation. Genus note: trigger-raise conversions are a distinct mechanics family from action-throw escapes — the action layer cannot pre-validate a trigger invariant it doesn't replicate, so these escapes need either trigger-mirror validation or enforcement-error interception (`redirectOnEnforcementError` exists elsewhere in the estate but is not wired here).
2. **Genuine chain executed**: pending_counsel transition — redirect `?updated=<id>`, byte `pending_counsel`, row_version 1→2. Then resolved with counsel-evidence text — redirect, byte **`resolved`, resolved_by set, resolved_at set, row_version 3**. Event lineage byte-perfect: `pending_counsel → resolved` (2 events, both carrying actor identity).

## 3. Census significance

The decision register is the institutional memory surface for unresolved business and legal questions — exactly the surface a bad-faith operator would use to launder "we decided" without professional review. The censused machinery makes that unrepresentable: legally-significant decisions physically cannot reach terminal status without a recorded review transition attributed to an identified reviewer, enforced below the application layer, with fail-closed classification typing. The probe sequence itself demonstrates the doctrine working as designed: the only path to resolution is the genuine one.

## Conversion-escape running tally

Escape #12 (policy self-approval SoD) and #13 (professional-review gate) both this continuation — both enforcement-correct, both bare-500 operator experience. The escape pattern is now strongly correlated with **negative-axis enforcement paths**: positive paths convert cleanly estate-wide, refusal paths leak. PE guidance registered in earlier atoms stands.

*ATLAS — rendered-verification census, round 11 continuation.*
