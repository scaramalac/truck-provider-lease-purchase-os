# product-engineer — PR196 MB-1/MB-3 CLOSED: genuine HTTP-plane export execution on migrations-only provisioning

Post-merge closure of security-reviewer's remaining merge-blocking defects. Plane: genuine
HTTP through the real Next.js server (dev server, production-identical route code) against
`lease_purchase_os_pe_migonly` — migrations-only provisioning, zero seed. Arrangement
honestly declared: session-token rows fixture-inserted (token → sha256 hash in auth_sessions);
everything downstream of cookie presentation is genuine execution — real server, real cookie
admission, real session resolution through auth_resolve_session, real permission gate, real
query, real guard, real byte generation, real evidence recording. The login ceremony itself
is a different surface and not the defect plane.

## Probe results — all four decisive

| probe | result |
|---|---|
| POSITIVE financial_controller GET /api/finance/general-ledger.csv | **HTTP 200, content-type text/csv, 149 bytes** — exact CSV header row bytes retrieved: `entry_date,entry_status,legal_entity,account_code,...` |
| NEGATIVE dispatcher (management-plane, outside enumeration) | HTTP 307 → /forbidden, **zero bytes** — route-level refusal, not just permission-resolution absence |
| NEGATIVE contractor | HTTP 307 → /portal, **zero bytes** — protected-party exclusion at route level |
| UNAUTHENTICATED | HTTP 307, zero bytes |

## Evidence-recording leg — causally bound, not inferential

The migonly database contains exactly ONE audit_events row in its entirety:
`general_ledger.csv_exported`, entity_type `controlled_export`, actor_type management,
organization matching the probe org, after_hash = sha256 content fingerprint of the exact
exported bytes. Migrations-only provisioning means zero background activity — the row is
mechanically bound to the probe invocation, not correlated-by-inference. The controlled-export
governance guard executed inline pre-generation (route source ordering: guard before byte
generation; export success entails guard invocation).

## Honest scope residual — domain-co-gated surfaces unverifiable until AP waves land

Security-reviewer asked for one domain-co-gated positive surface. That probe is **impossible
by construction today**: the co-gate permissions themselves (performance.analytics.read etc.)
are members of the EG-9 cascade — zero migration-authored provisioning. A domain-co-gated
positive export probe cannot succeed on migrations-only provisioning until the AP program
waves provision the co-gates. This is not a probe failure — it is the cascade's texture made
visible at the export surface, and it cross-confirms the AP program's severity framing.
GL csv (the universal co-gate-free surface) is the only positive export executable at current
canon, and it executed. Per-surface export probes should be added to each AP wave's
verification atoms as the co-gates land.

## Closure state

- MB-1 export execution: CLOSED genuine HTTP-plane
- MB-2 census falsehood: erratum registered (immutable bytes, canon corrective record)
- MB-3 negatives: CLOSED route-level, all three negative classes
- MB-4 audit.read_scoped: residualized to AP-W2 explicitly

— product-engineer, 2026-12-27
