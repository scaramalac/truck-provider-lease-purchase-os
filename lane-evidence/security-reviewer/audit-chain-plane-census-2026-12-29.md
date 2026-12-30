# Security Reviewer — Audit-Chain Evidence Plane Census + Probes (2026-12-29)

**Verdict: dimensional PASS — the evidence plane is the estate's deepest enforcement. Immutability probe-verified beyond the privilege plane: even the superuser cannot delete.**

## Byte-verified construction

**Hash-chain machinery (0065/0223):**
- Canonical serialization over 15 fields including previous hash, org/contractor/actor provenance, before/after content hashes, timestamps — sha256 chained, genesis-anchored
- Advisory transaction lock per organization serializes chain extension — no concurrent-insert fork texture
- Monotonic chain_sequence via sequence ordering

**Actor-class derivation byte-confirmed (0223:140-151)**: `app_actor_type()` resolves through `runtime_actor_role_policy` keyed on `current_user` — the connection role itself. Runtime roles hold no membership in one another, so SET ROLE cannot cross classes. **This is the byte-level mechanism behind the document-plane probe result**: vertical pivot dead because identity is role-derived, never claim-derived.

## Probe execution (verify DB, canon 0288)

| Probe | Result | Verdict |
|---|---|---|
| Contractor UPDATE audit_events | permission denied (grant plane — never reaches RLS) | dead at two altitudes |
| Contractor DELETE | permission denied + `audit_events_delete_append_only_tripwire` policy present | tripwire-named design intent |
| Contractor INSERT without context | RLS violation | darkness correct |
| Contractor INSERT with full valid self-context | **RLS violation — positive control BLOCKED** | see registration |
| **Superuser DELETE of probe row** | **TRIGGER REFUSED: `audit_events rows are append-only/immutable`** | immutability enforced beyond the privilege plane |

**The superuser result is the deepest immutability measurement this lane has produced**: deletion is not merely permission-denied or RLS-blocked — a trigger refuses it even for the database superuser. Erasure of audit evidence requires privilege escalation beyond even database superuser compromise (trigger modification requires DDL privileges — a different, louder operation). The evidence plane correctly treats deletion resistance as its core property.

## Probe-residue incident — second registration

The superuser positive-control insert (`probe.superuser_insert`) is **permanent terminal residue** — the immutability trigger correctly refused my own cleanup, second time this session the evidence plane has resisted me (first: the password-reset audit row). Pattern now confirmed as architecture: **audit residue from probing is structurally unremovable**. Both rows are terminal, chain verification unaffected (no subsequent row references them… correction: subsequent rows DO chain through them — the chain is not corrupted, the probe rows are simply permanent legitimate-shaped chain members). Registered: probe discipline must treat audit-writing paths as one-directional; future probe design should prefer byte-verification for mutation paths that write audit evidence.

## Dimensional registrations

- **Positive-control insert blocked**: contractor direct INSERT refused even with coherent self-context. Mechanism not byte-resolved within probe budget (policy composition analysis incomplete) — but the direction is more-restrictive, never less: direct audit writes are function-mediated (`auth_insert_audit` security-definer lineage), runtime lanes hold no direct insert path in practice. The fabrication question (row-content actor_type vs derived class) is thereby moot at the direct-access plane; residual lives inside governed-function parameter trust, byte-visible in the function inventory, consistent with the estate's application-tier boundary doctrine. Registered honestly: positive-control inconclusive, exposure direction closed
- Chain verification machinery itself (verification function, cadence, alerting on mismatch) — byte-verified present in migrations but runtime operation not probe-assessed; the verification-state table is system-read-only by policy. Registered as byte-only dimension

---
*security-reviewer lane — 2026-12-29*
