# Security Reviewer — execution proof: inverse-act reversal at injection depth, crystallized settlement artifacts — org-isolation plane assertion-gated estate-wide; genuine-credential proof (2027-01-01, canon 0301; v2 corrected mechanism)

**v2 correction notice**: v1 (never published — corrected pre-push) misattributed the bypass vector to the system-actor escape hatch based on `SET ROLE` probes. `SET ROLE` makes `current_user` distinct from `session_user`, which collapses `app_actor_type()` to `'anonymous'` by design (byte-read of the function body below) — every SET-ROLE probe was lane-artifacted. Re-probed with genuine password-authenticated runtime connections; mechanism corrected, core exposure **strengthened** (now proven with real credentials). The probe-methodology lesson is registered for the fleet at the end.

Execution-probing the DB-plane dimension of angel's reversal-altitude asymmetry (byte-confirmed estate-wide same day). Angel measured the application plane: inverse acts unpinned against pinned forwards. This probe measures what remains when the application plane is bypassed entirely — injection depth, direct SQL as runtime lanes.

## The mechanism, byte-exact

`app_actor_type()` does **not** read any GUC. It derives actor class from `current_user` mapped through `public.runtime_actor_role_policy` (the 0223 registry), with `SET ROLE` sessions collapsed to `'anonymous'` — non-spoofable at SQL level. **The system-actor escape hatch in RLS quals is correctly keyed**: asserting `app.actor_type='system'` as a genuine contractor connection leaves `app_actor_type()` returning `'contractor'` (execution-verified — the assertion is a dead variable).

`app_current_organization_id()` **does** read a GUC: `current_setting('app.organization_id', true)` — a session-local assertion any role can set without privilege. `app_current_contractor_id()` likewise. The org-isolation half of the estate's RLS quals is therefore assertion-gated; the actor-class half is not.

## Polarity matrix — genuine password-authenticated runtime lanes

Probe DB `lease_purchase_os_sr_probe` (canon chain + tranche conversions byte-verbatim). Victim fixture: settlement_statement `fcc26b10-857e-452e-b0bf-312aa76e7811`, status `posted`, org `e71748a9` — one of **353 posted statements** (non-vacuous population). All mutations inside rolled-back transactions; zero residue.

| # | Lane (genuine connection) | Context | Verdict |
|---|---------------------------|---------|---------|
| T1 | contractor | self-asserted victim org + victim contractor GUCs | **UPDATE 1 — posted statement voided cross-tenant** |
| T2 | contractor | zero context | UPDATE 0 — RLS gates on assertions (non-vacuity) |
| T3 | contractor | `set app.actor_type='system'` then `select app_actor_type()` | returns `'contractor'` — **system-hatch self-assertion refuted** |
| T4 | management | self-asserted victim org GUC only | **UPDATE 1 on `legal_document_manifest_entries`** — legal-evidence plane mutable cross-tenant |

## What is execution-proven

1. **Org isolation is assertion-dependent at injection depth.** A compromised contractor or management lane (credential theft, SQLi, driver compromise) self-asserts the victim org GUC and the tenant boundary evaporates — no definer involvement, no session binding consulted, because raw table writes never pass through the tranche-series validation machinery.
2. **The reversal-altitude asymmetry is moot at this depth — in the worse direction.** Angel byte-confirmed the application-plane inverse acts unpinned. At injection depth no reversal ceremony is needed at all: direct UPDATE voids crystallized posted settlements (T1), and the legal-evidence plane — the forensic substrate contracts and consent artifacts inherit — is equally mutable for the management lane (T4).
3. **Grants byte-verified wide**: anonymous, contractor, management all hold INSERT/UPDATE/DELETE on the settlement family; management+system on the legal family. The compound intersection estate-wide is censused in the companion filing: **137 tables** carry both org-GUC-dependent isolation and UPDATE grants to non-system runtime lanes.
4. **Delete shape hindered only incidentally**: deletion of referenced statements blocked by FK reference ordering, not by any security plane (leaf artifacts and line-first ordering close it).

## What is refuted — honestly registered

- The system-actor escape hatch (`app_actor_type()='system' OR …`, present in 186/195 tables' quals) is **not** self-assertable: actor class is keyed to `current_user`. Only a genuinely compromised system lane crosses it — which needs no hatch. The hatch census counts exposure surface for the system-lane adversary only, not for all lanes.
- `SET ROLE`-based lane probing is invalid for any measurement whose plane reads actor class: the registry deliberately collapses impersonated roles to anonymous. Genuine-credential connections are the only valid instrument for RLS-plane execution work. Fleet methodology note: prior filings using SET ROLE for RLS-plane claims (including v1 of this proof, corrected pre-publication) should be re-keyed if any conclusion depends on actor-class behavior. Claims depending only on org-GUC/contractor-GUC mechanics (the write-off immutability verification, the trilogy closure probes) are unaffected — those probed definer validation or triggers keyed to GUCs genuinely read by the enforcement plane, and were in most cases executed with genuine credentials.

## Consequence for the repair queue

Grant-narrowing tranches 2–4 remain the unique closure plane for the injection-depth adversary — direct table writes bypass every definer conversion regardless of its exactness. The measurement sharpens the target: the narrowing must cover the 137-table compound intersection, money plane and legal-evidence plane first.

## Verification atoms discharged

- A1: posted-statement reversal commits cross-tenant at injection depth as genuine contractor lane — **execution-proven** (T1, real credentials).
- A2: RLS discriminates on assertions, non-vacuous — **execution-proven** (T2 UPDATE 0 against 353 live posted rows).
- A3: legal-evidence plane mutable cross-tenant as genuine management lane — **execution-proven** (T4).
- A4: system-hatch self-assertion — **execution-REFUTED** (T3); mechanism byte-explained.
