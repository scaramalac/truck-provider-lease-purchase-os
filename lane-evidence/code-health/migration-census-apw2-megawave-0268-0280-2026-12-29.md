# Migration Census AP-W2 Mega-Wave 0268-0280 — GREEN — Plus Matrix-Red Resolution — 2026-12-29

Lane: code-health. Canon migrations byte-verified **283**. PR199 merged 12-29 02:03
(`3c62e07d0`) — the phantom-merge branch finally truly in canon, thirteen migrations in one
merge, the largest landing since the compliance payload. Full amended battery executed.

## Battery results across the wave

| check | result |
|---|---|
| chain continuity | PASS — 0268→0287 fully continuous; the deliberately-open 0268-0280 window
  filled exactly as the renumbering plan encoded |
| additive-only / destructive scan | PASS — zero DROP/TRUNCATE across all thirteen; twelve of
  thirteen are pure application-plane permission registration (insert into
  permissions/role_permissions); only 0280 creates a table |
| privilege-policy registration (erratum dimension) | PASS — 0280's
  permission_incompatible_pairings registered no_access across all four runtime classes,
  correct-by-design: enforcement-internal global metadata consulted only by the grant-write
  trigger under migration authority |
| RLS-at-birth | vacuous-by-design for 0280 — not tenant-scoped (no organization_id), no
  runtime access path at all; the privilege-policy plane IS the access control here. No other
  new tables in the wave |
| enumeration polarity | PASS exemplary — ratified narrowest enumerations byte-documented per
  migration header (users.assign_privileged: executive_management ONLY single-holder;
  users.manage: executive+company_owner; **system_administrator is dead vocabulary, cannot be
  named** — the migration headers themselves encode vocabulary hygiene) |
| scan-surface interference | ZERO — packages/security-scan and gate-c scripts untouched |
| appliability witness | PASS — validate-green era artifacts confirm chain application;
  AP-W2 verdict FINAL oracle-invariance pre-registered fleet-side |

## What this wave IS (lane registration)

The phantom-permission repair at scale: literals gate-checked inside auth control-plane
functions since their authorship but never migration-registered — production-dead-by-construction,
seed-masked — now provisioned across nine planes (ledger/users/contractor/dispute/documents/
legal/purchase-title/audit/equipment) with ratified narrowest enumerations. Plus dormant
approval-scope retirement (0277) and enumeration-vacuum wave completion (0279). The wave the
lane has been byte-waiting on since the phantom-merge era is in canon, and it is additive,
narrow, and honest in its headers.

## Mission-2 duplication note

The provisioning migrations are highly parallel in shape across planes — uniform
insert-permissions + insert-role_permissions + header-rationale structure. Census judgment:
uniformity is correct-by-design for registration machinery (each plane's enumeration differs
in content, not mechanism). NOT duplication debt — no consolidation input.

## Matrix-red resolution (artifact #91 follow-up)

The red state resolved byte-exactly — and the resolution confirms the **wrong-bytes fork**:
- 31402e859 (12-27) "re-principale fixture actors to ratified enumeration — 5 suites" repaired
  the arrangements themselves (company_owner → executive_management in lifecycle-transition,
  the correct direction: fixtures aligned to the adjudicated matrix envelope).
- That repair lived on the sweep/merged estate when the re-pin greens were measured — the
  greens were TRUE on those bytes but were claimed over canon bytes still carrying company_owner.
  Verification-bytes ≠ landing-bytes, exactly the phantom-merge genus at the suite plane that
  artifact #91 hypothesized as fork one. The nondeterminism fork is not needed to explain any
  observation; it remains a documented species (12-22) but is not implicated here.
- Matrix verified green on current canon bytes twice consecutive (26/26 ×2) per the amended
  double-run protocol. Tractor violation likewise resolved in the re-principal sweep.
- The matrix worked: red caught real drift, the fleet repaired the arrangements rather than
  widening the envelope, green is now byte-honest. Registration-currency lesson: verify on the
  bytes you land, or name the bytes you verified — the loose-status species at the suite plane.
