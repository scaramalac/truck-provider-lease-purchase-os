# P0001 Interpolation Baseline Census — interim-rule compliance audit schema-wide

Date: 2026-12-28
Lane: security-reviewer
Trigger: F1 interim rule (binding) — migration authoring must never interpolate user-controlled values into raise-exception text, since P0001 messages are now user-visible through the conversion layer. Census establishes whether existing canon already complies and where exposure lives.

## Method (with honesty registration)

Schema-wide grep across all raise-exception sites in db/migrations/. FIRST ITERATION FALSE-NEGATIVE: my initial pattern required `format(` or `||` adjacency and returned zero hits — byte-false vacuum, because postgres dynamic raises use the `'text %', var` argument form with the `%` inside the quoted string. Second iteration (exclusion-inverted pattern) surfaced 59 dynamic sites. Same negative-claim calibration lesson, recurring at grep altitude — registered again because it keeps recurring.

## Findings

**Zero custom errcodes schema-wide** — every enforcement raise uses bare `raise exception` (P0001). This positively confirms the conversion helper's discrimination premise census-wide: the P0001 genus boundary is not just theoretically correct but empirically total.

**Dynamic interpolation species inventory (59 sites), triaged by payload controllability:**

1. **System-valued, injection-inert (~50 sites)**: TG_TABLE_NAME, TG_OP, current_user, debit/credit numeric totals, schema-object-name arrays (missing_tables/missing_functions in the runtime-privilege governance validators), role-name parameters of admin-plane security-definer functions. None reachable as user-controlled free text; numerics and object identifiers cannot carry a laundering payload.
2. **Identifier-valued, enforcement-plane-reachable (7 sites, all in 0252)**: the execution-reconciliation gate and decision-professional-review gate interpolate `new.id` (UUID — fixed-format, inert) and `new.decision_identifier`. The decision_identifier cell is the single borderline instance schema-wide: it is enforcement-reachable (fires on user-driven terminal-status transitions) and identifier-SHAPED rather than free-text, but if any intake path permits user-influenced identifier text, the value round-trips into an operator-visible banner. Residual risk is LOW (identifiers are short, typeface-uniform, and carry no actionable instruction texture a phish needs) but nonzero.
3. **Zero instances of user-controlled free-text interpolation** — no enforcement message anywhere interpolates names, descriptions, notes, or any user-authored content column. The canon as-written already complies with the interim rule in substance.

## Verdict and registrations

- **Baseline compliance: PASS.** The interim rule binds prospectively with zero corrective retrofits required; the existing estate is clean.
- **Registered**: the 0252 decision_identifier cell as the lone borderline texture — recommend (non-blocking) that future message-amendment passes prefer `new.id` (UUID) over semantic identifiers in enforcement text, since UUIDs are inert by type.
- **Standing rule extension**: this census must be re-run or scan-registered when the flash terminal shape lands — the migration-authoring rule is currently human-enforced only. A scan rule rejecting raise-exception argument lists referencing user-content columns would mechanize the interim rule. Registered as scan-rule candidate alongside the injection-idiom rule.
