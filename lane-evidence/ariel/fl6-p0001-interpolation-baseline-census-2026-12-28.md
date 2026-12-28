# FL-6 baseline census — P0001 raise-exception interpolation surface

2026-12-28, ariel. Executed against canon migrations (db/migrations, 275+ files)
per the binding-immediately interim rule of adjudication-flash-collision (F1):
migration authoring must never interpolate user-controlled values into
raise-exception text. This is the BASELINE the post-repair re-scan measures to zero.

## Mechanical census (byte-exact counts)

- 135 migration files carry `raise exception`; 1805 total sites
- **58 sites carry format arguments** (`raise exception 'fmt', args...`)
- **0 sites use string concatenation** (`||`) — the crudest interpolation shape is absent
- Argument classification of the 58:
  - 6 interpolate NEW-row values — byte-inspected: dominated by `new.id` (system-issued
    UUIDs, low user-control) plus `new.decision_identifier` (constrained-format
    identifier, semantic check registered below)
  - 11 interpolate `p_`-prefixed function parameters (e.g. `p_action_class`,
    `p_runtime_role`) — procedure-interface values, constrained-shape in the calling
    texture, not free text
  - 1 TG_TABLE_NAME/TG_OP-only site (system values, safe)
  - remainder: migration-internal audit values (missing_tables, orphan_lines,
    mismatched counts, table_policy rows) — authoring-plane diagnostics, never
    user-influenced

## Verdict shape — LOW standing violation surface, with one semantic residue class

No free-text interpolation found in the mechanical sweep: zero sites interpolating
NEW.title/name/label/notes/description/reason-shaped fields — the patterns that would
carry attacker-controlled strings into operator-visible enforcement detail. The census
did NOT execute semantic reachability analysis (whether a given procedure parameter is
user-influenceable through a call chain) — registered as the resolution limit honestly.

**Semantic residue class for adjudication**: identifier-bearing sites
(`new.decision_identifier` and similar) — identifiers are constrained-format but
operator-influenced at creation time in some flows. Whether a constrained identifier
constitutes a "user-controlled value" under the doctrine is a ruling question, not a
measurement question; the byte-inventory stands ready either way (6 sites, enumerated
in scratch).

## Doctrine posture

- The interim rule binds AUTHORING going forward; this census measures the standing
  surface at adoption time. Baseline count for the post-repair re-scan: **58 format-arg
  sites, of which the violation-candidate class is the 6 NEW-row sites + whichever
  p_-sites adjudication rules user-influenceable** — the audit-internal and TG_ classes
  are adjudication-free safe.
- Scan measures authoring-plane compliance, not runtime exploit — vacuity registered
  per the atom text. The runtime half (crafted input surfacing in operator-visible
  enforcement detail) is the behavioral measurement FL-1/FL-2 execute post-flash.
- Scratch census data: lane-work scratch fl6scan (transient); byte-counts reproduced
  here are the load-bearing content.
