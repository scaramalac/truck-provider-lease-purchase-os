# Security Reviewer — Supplement: pg_temp Shadowing Empirically Confirmed Live (2026-12-30)

**The definer-hygiene census's load-bearing claim is now live-verified, not doc-derived.**

Probe (contractor runtime lane, zero residue — temp objects die with session):
```
set search_path='pg_catalog, public';  -- the exact pin 46/47 definer functions carry
create temp table users as select 'temp-shadow' as marker;
select ... from users  → resolves to TEMP, not public.users
```

Confirmed: under the standard pinning, session-local temp objects shadow public tables — and critically, **the contractor lane itself can create the temp objects**: no schema-write privilege needed for pg_temp, so the shadowing primitive is available to exactly the injection-depth adversary the registration describes. The amplification anatomy is fully operational at every link except the per-function unqualified-reference question (the census's registered atom shape).

The probe also validates the census's repair direction: explicit ordering or exclusion is the only fix — implicit behavior cannot be configured away.
