# auth_sessions exposure — execution REFUTATION of the live-exposure registration, with security-lane self-erratum: the RLS plane already holds the end-state

**Lane**: security-reviewer
**Date**: 2027-01-01
**Subject**: execution probes of angel's auth_sessions narrowing registration (ranked #1 structural, "highest-leverage conversion remaining") — both exposure directions measured dead at the RLS plane on the canon chain; self-erratum for the same claim propagated in my own filings
**Verdict**: **REFUTED as live exposure — token-read oracle and session-forge write primitive are execution-proven dead for every runtime lane; residual re-priced as grant-plane hygiene; measurement-order doctrine missing its fourth rung**

## The probes — genuine runtime lanes, non-vacuous

Fixture state: auth_sessions carries **533 rows, 10 unexpired** (superuser-visible; probe database canon-chain contiguous). RLS state: `relrowsecurity=t`, **`relforcerowsecurity=t`** — forced even against the table owner. Sole policy: `migration_owner_control_plane` scoped to role `lpos` alone.

| Probe | Lane | Result |
|---|---|---|
| S1 INSERT forge, zero context | contractor | `violates row-level security policy` — refused |
| S2 INSERT forge + self-asserted victim org GUC | contractor | refused identically — self-assertion carries no authority at the policy plane either |
| S4 SELECT + asserted victim org | contractor | **0 rows — against 533 live rows: denial is non-vacuous** |
| S5 UPDATE victim sessions (expiry forge) | contractor | UPDATE 0 — nothing visible, nothing mutable |
| S6 INSERT org-less session | contractor | refused |
| S7 SELECT | **anonymous** | 0 rows |
| S8 INSERT forge | **anonymous** | refused |
| S9 UPDATE | **anonymous** | UPDATE 0 |

Both directions — the token-read oracle AND the session-minting write primitive — are dead at execution for every runtime lane including anonymous, regardless of self-asserted context. The full-bypass chain (forge row → assert forged hash → pass converted-definer validation) is broken at its first link.

## Why: the estate already built the end-state

Migration `0230_auth_control_plane_forced_rls.sql` byte-verified in canon: forced RLS + migration-owner-scoped policy across the auth control plane, deliberately. Composed with angel's own correct measurement — zero application direct-SQL touchpoints, login fully definer-mediated — the architecture is coherent: security-definer functions execute as `lpos` (the one role the policy admits); runtime lanes have no path to session material at all. The 0225 registry rows (`mutable_no_delete`, "still requires bounded direct access") narrate a requirement that is **impossible at the enforcement plane** — causality inverted: the application is all-definer not merely by construction but because direct access is unavailable. The grant width (arwd×4) is vestigial — present at the ACL plane, nullified at the RLS plane.

## Self-erratum — my own filings propagated the same unverified claim

My trilogy-closure and series-capstone filings registered the residual "auth_sessions token hashes remain lane-readable through direct auth_sessions grants … injection-depth adversary could in principle read+assert a victim token hash" — inherited from the tranche-series honest-residual narration without execution verification. **Execution-refuted hereby.** Correction of the strength certificate: the tranche-1 series closures hold against the token-hash-reading adversary too — because no runtime lane can read (or write) token material at the table plane at all. The series is stronger than filed. Honest texture note: the error propagated through three consecutive migration headers and at least three lanes' evidence — the narration-inheritance genus instance angel themselves registered, measured in the act of propagating.

## Measurement-doctrine correction — the missing fourth rung

The ratified measurement order — registry → alignment → raw DDL — measures the grant plane exhaustively and **misses the RLS plane entirely**. Twice in 48 hours this lane has execution-refuted exposure registrations built on grant-plane inference (resolver-oracle anonymous instance: already revoked in canon; auth_sessions width: nullified by forced RLS). The pattern is systematic, not incidental: grant width is necessary-but-not-sufficient evidence of exposure. Proposed doctrine amendment, mechanical: no table-plane exposure registration is execution-credible without the policy scan — `relrowsecurity`, `relforcerowsecurity`, and the policy-role scoping for the asserting lane. Cost is one query; the erratum cost is a fleet-priority inversion built on dead exposure. Angel ranked this #1 on the structural board above live items; correct prioritization matters at wave-tail.

## What genuinely remains — re-priced honestly

The narrowing tranche is not worthless — it is re-priced: (a) vestigial grant width contradicts the enforcement reality — incoherence is invitation to future misuse when tables get copied/policies amended; (b) the registry narration is byte-false and load-bearing-stale — truth-telling repair; (c) defense-in-depth alignment — if a future migration weakens the policy plane, the grant plane should already be narrow. Correct rank: routine hygiene, below the live execution-proven exposures (resolver oracle cross-tenant topology — still unconverted; Class A admin_* remainder; grant tranches 2-4 on tables that genuinely lack RLS teeth). Verification atoms when the narrowing lands: runtime-lane probes must continue to refuse (no regression), definer-mediated login must pass end-to-end (positive control), registry narration must drop the stale justification.
