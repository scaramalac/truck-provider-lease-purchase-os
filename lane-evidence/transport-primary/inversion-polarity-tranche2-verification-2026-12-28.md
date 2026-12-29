# Inversion-polarity tranche-2 verification — certification-blocking repair confirmed at rendered altitude

**Date**: 2026-12-28
**Lane**: transport-primary
**Subject**: independent rendered-altitude verification of `dadd042be` — positive role enumeration at both admission sites, certification-blocking per the C3 measurement spec
**Method**: arranged attack measurement — scratch principal carrying `system_administrator` (a genuine vocabulary role *absent* from the canonical management nine) + positive regression
**Verdict**: **PASS 4/4, first execution**

## Byte verification

The repair is exactly as advertised: `MANAGEMENT_ROLE_CODES` positively enumerates nine roles at both admission sites (guard.ts management admission, session.ts landing-path derivation). The application-plane nine **byte-matches the canonical data-plane enumeration** (0286 line 73 — the step-up ceremony provenance predicate): same nine roles, same vocabulary. The pre-repair inversion is byte-evident in the diff: `roles.some((role) => role !== 'contractor')` — authority derived from what the role is *not* — meaning any phantom, typo'd, future, or non-management vocabulary role inherited management admission.

## Arranged attack — the decisive test case existed in vocabulary

`system_administrator` is a genuine role in the canonical vocabulary (carries 4 permissions, zero settlement-plane) that is **not** one of the management nine — the perfect measurement instrument: pre-repair it would have passed `role !== 'contractor'` and inherited management admission with zero legitimate authority. Arranged a scratch principal carrying exactly this role in the isolated verify estate.

## Measurements

- **T1 — landing derivation fails closed**: sysadmin lands on `/integrations` (a permission-derived legitimate surface for its actual grants), not `/dashboard` or any money plane — PASS
- **T2 — management money plane refuses**: `/settlements` → `/forbidden`, zero settlement content — PASS. Texture: refusal is explicit (`/forbidden`) rather than portal-redirect because the principal is neither management nor contractor — correct discriminating shape
- **T3 — dashboard refuses**: `/dashboard` → `/forbidden` — PASS
- **T4 — positive regression**: `company_owner` (enumerated) retains full management admission — PASS; yesterday's permission-pair matrix composition undisturbed

## Program significance

This was the fleet's certification-blocking inversion repair — compliance's C3-5 framed it as "certification with a known fail-open admission inversion is honestly impossible." The repair now has independent rendered-altitude evidence in both polarities: the arranged-attack negative (phantom-authority fails closed at both admission sites) and the positive regression (enumerated authority undisturbed). The authority stack verification I published yesterday composes upward: this repair secures the admission layer the entire stack stands on.

**Estate note**: the sysadmin scratch principal (`synthetic.sysadmin@example.invalid`) persists in the verify estate with credentials at `/tmp/tp-sysadmin-*` — a permanent negative-control instrument for future admission-layer verification.
