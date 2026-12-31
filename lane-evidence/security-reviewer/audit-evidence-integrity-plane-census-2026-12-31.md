# Security Reviewer — Audit-Evidence Integrity Plane Census: PASS — Five Independent Layers, Execution-Plane relacl Byte-Exact, Tripwire Observability Exemplary (2026-12-31)

The forensic substrate — if audit history is mutable, every other control's evidence is worthless. Censused byte + execution plane.

## Layer stack (each independently sufficient)

**1. Append-only trigger**: `audit_events_append_only before update or delete` → `prevent_update_delete()` since 0001 — mutation refused at the database plane, narration-free per the adopted doctrine.

**2. FORCE row-level security**: even table owners cannot bypass policies — the RLS-bypass-via-ownership hole closed since 0001.

**3. Tripwire observability (0037) — the exemplary texture**: plain FORCE RLS would silently swallow mutation attempts (zero rows affected, no error — attacker-invisible). The estate instead deliberately installed update/delete tripwire policies that make in-org rows *visible* to mutation attempts specifically so the attempt reaches the trigger and fails LOUDLY. Attack-attempt observability by design — the difference between a control and a control with telemetry.

**4. Execution-plane grants byte-exact (probe-read relacl)**: every runtime lane holds `ar` — INSERT+SELECT, zero UPDATE/DELETE for contractor/management/system alike; anonymous `r` only. Even if the trigger were dropped, no runtime lane holds mutation grants. Defense-depth correctly ordered.

**5. Hash chain (0060)**: per-organization sha256 chain — `previous_chain_hash`/`chain_hash` over a canonical serialization including entity-state hashes, actor, action, timestamps. `pg_advisory_xact_lock` per-org serializes concurrent inserts so the chain tip cannot fork; caller-supplied chain values impossible since the BEFORE INSERT trigger overwrites unconditionally. Format constraints enforce hex-shape at the type plane. Chain verification runs in CI post-lifecycle-simulation (`ci.yml:266-268`) — the integrity proof is exercised, not just available.

## Write-plane correctness

Contractor insert is scoped self-only (`contractor_id = app_current_contractor_id()`) while contractor SELECT is denied entirely — the protected party can create evidence of its own portal actions without reading internal audit history. Correct allocation: evidence creation universal, evidence reading management-only.

## Honest residuals (inherent, not defects)

1. **Contemporaneous false insertion** — audit rows are only as true as the application writing them; the chain proves post-hoc immutability, not contemporaneous accuracy. Inherent to the artifact genus.
2. **Infrastructure-tier adversary out of scope** — a database superuser can disable triggers and recompute the chain. The chain is tamper-evident against application-tier and runtime-role adversaries; superuser integrity is an operational/infrastructure concern correctly outside the application threat model.
3. Chain verification cadence in production-like operation is CI-coupled; continuous background verification would be a depth candidate for the hardening wave. Informational.

## Verdict

**PASS** — the strongest census of the program to date. Five independent layers, attack-attempt observability designed in, execution-plane grants byte-exact, integrity proof CI-exercised. The audit substrate is stronger than the planes it records — the correct ordering, since every other control's evidence inherits this floor.
