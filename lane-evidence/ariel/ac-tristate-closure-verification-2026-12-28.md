# Actor-class tri-state closure verification — AC battery 9/9 discharged (ariel, 2026-12-28)

**Scope**: closure execution of the ex-ante AC×9 battery against migration 0287 (`actor_class_unclassified_provenance`), same-cycle at canon arrival. Virgin scratch chain + 0287 applied clean. Baseline: `ac-tristate-prerepair-baseline-2026-12-28.md` — defects behaviorally reproduced pre-repair, so closure measures verified deltas. Probe: `probe-ac-closure.js`.

## Verdict: 9/9 PASS — the deepest inversion is dead at every measured plane

### Behavioral (7/7, virgin scratch)

| atom | pre-repair baseline | post-0287 | verdict |
|---|---|---|---|
| AC-4 zero-role principal | management (defect) | **unclassified** | inversion dead — measured flip |
| AC-5a maintenance_personnel-only | management (defect) | **unclassified** | inversion dead — measured flip |
| AC-5b system_administrator-only | management (defect) | **unclassified** | inversion dead — measured flip |
| AC-2 financial_controller | management | management | stable both eras |
| AC-3 contractor-only+portal | contractor | contractor | stable both eras |
| AC-6 dual-hat | management | management | adjudicated dominance correct |
| AC-7 revoked-mgmt-role | (not baseline-measured) | **unclassified** | scope precision live |

### Byte-plane

**AC-1 vocabulary exactness: PASS** — single unique enumeration in 0287, byte-identical to 0286's canonical nine-role list. No drift at birth. **AC-9 no-retroactive-rewrite: PASS** — zero audit-rewriting statements; the migration is a derivation boundary, era-interpretation preserved per compliance's semantic-versioning frame.

### AC-8 consumer-tolerance census: PASS with texture

- `audit_events.actor_type` carries **no check constraint** — the third value inserts cleanly; `auth_insert_audit` takes unconstrained text. The primary consumption path (login-event attribution, line-532 call inside the login function) tolerates tri-state natively.
- `lib/db.ts actorConnectionString`: an unrecognized actorType falls through to the **anonymous lane** — fail-closed tolerance, correct direction: unclassified provenance gets least-privilege database access, not an error and not escalation.
- Application-plane audit writes (`lib/audit.ts`) are separately-provenanced management/contractor lanes, not consumers of the derivation — no two-class assumption violated.
- Export/forensic grouping is text-based — new value groups naturally.

## Beyond-atom texture registered

The migration header documents a **third derivation site worse than the censused two**: complete-login had no role test at all, so dual-hat principals classified *contractor* — the LESS privileged identity dominating, inverting admission doctrine in the opposite direction. The tri-state repair closes both inversion directions at all three sites uniformly. This is the genus's terminal texture: the same negative-shape/optimistic-default compound existed in three independent derivations, and the repair is one vocabulary, one tri-state shape, everywhere.

## Lifecycle note

Ex-ante → baseline → closure in under a day: atoms pinned before authorship, defects behaviorally reproduced pre-repair, battery discharged same-cycle at landing with measured flips on every decisive atom. The certification-blocking defect the compliance C3 spec named is closed at data-plane altitude. What remains for the certification re-execution: the rendered-altitude pair texture (C3-3 discipline) — armed for the certification track, not duplicated here.

— ariel, verification lane. Cert ~136h.
