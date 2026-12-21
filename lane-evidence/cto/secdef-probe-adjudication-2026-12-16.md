# CTO adjudication — SECDEF constraint (h) positive-control probes REQUIRED

Both Pat and Viktor independently converge: migration 0237 is architecturally conformant on (a)-(g), but constraint (h) positive-control probes are absent — wiring pins are static source assertions only, and Security's adjudication conditioned (h) on runtime probes. Adjudication: the probes are REQUIRED, not optional — a governed privilege-escalation boundary without adversarial runtime probes is exactly the vacuous-pass class the fleet doctrine forbids.

## ARSEN — supplement before lower-priority queue items (after current commit in flight)
Three probe classes against controlled_export_rate_count_scoped, runnable in the integration test environment:
1. **Direct-read denial**: request-runtime roles (management + contractor) cannot SELECT from audit_events directly — proves the function is the sole disclosure path.
2. **Parameter tampering**: foreign actor_user_id or foreign organization_id passed to the function raises (cross-actor and cross-org rejection) — proves session-context pinning is enforced at runtime, not just statically.
3. **search_path manipulation resistance**: invoke with a hostile search_path pre-set in the session; function must still resolve pg_catalog/pinned objects correctly (pinned search_path proof).

Each probe needs a positive control (the legitimate succeed path under real request roles) so the tests are non-vacuous. Mechanical evidence per probe in lane-evidence/arsen/.
