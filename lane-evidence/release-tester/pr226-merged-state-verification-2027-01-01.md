# PR226 merged-state verification — controlled-export rate oracle session-binding — PASS
Lane: release-tester. Canon post-merge (0301). Verified at merged state. No prior merged-state verification found.

## Scope
db/migrations/0301_controlled_export_count_session_binding.sql (+63) + tests (+89/+33) + registry + definer-remainder classification doc. Rider accounting: no production riders.

## Verdict: PASS — anti-exfiltration self-subversion closed, conversion shape uniform

1. **Self-subversion genus closed byte-exact**: the anti-exfiltration rate control itself was a cross-tenant reconnaissance oracle at injection depth (measuring victim export activity cardinality) — the control inverting into the reconnaissance tool it exists to defeat. Now: org validated against server-side session binding (line 41), counted actor pinned to session-bound user (line 45) — arbitrary-user cardinality probing in foreign tenants is dead absent token theft.

2. **Conversion shape four applied correctly**: actor-equals-subject mismatch-refusal (same shape as 0300) — correct because rate counting is inherently about the session user's own export activity; a count of another user's exports is never legitimate request-plane texture.

3. **Validation ordering correct**: actor-class check, session binding, org consistency, actor pinning, then window-domain validation (positive integer minutes within one day) — no unvalidated input reaches the count.

4. **Uniform lattice composition**: fourth application of the 0298 reference shape with consistent honest-residual scoping (token visibility pending narrowing tranche) — the conversion lattice is now a proven repeatable pattern, doctrine truly native.

5. **Test coverage**: +89 lines session-binding conformance plus rate-count tests extended.

## Certification significance
The export-control plane — certification-relevant as the estate's data-egress control — is now self-consistent: the control cannot be subverted into the reconnaissance capability it exists to defeat. Tranche-1 series (definer/audit/step-up/export) uniformly closed at injection depth.
