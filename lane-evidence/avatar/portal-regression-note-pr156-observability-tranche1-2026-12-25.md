# Portal regression discharge — PR156 observability producers first tranche (2026-12-25)
## Verdict: NO PORTAL REGRESSION — additive-only by construction, byte-verified.

### Byte-level findings
1. **TOTALITY invariant by construction**: emissions wrap the audit insert in try/catch that rethrows the original error unchanged — the failure path behavior is byte-identical to pre-instrumentation (same error, same propagation). Success path adds only post-outcome emission calls.
2. **Emission ordering correct**: emit runs only after the audit outcome is determined — no pre-outcome emission could leak false success.
3. **Hygiene verified at emission sites**: ids and counts only; errorClass carries constructor name only, never message. Denylist redaction fail-safe (false positives in the safe direction).
4. **Schema fail-closed**: invalid events are never emitted raw — a schema-violation security event substitutes. Producer defects visible without leaking arbitrary content.
5. Instrumented surfaces: lib/audit.ts (privileged-action — used by ALL portal actions), lib/auth/token-issuance.ts (auth events — portal login path), lib/storage.ts (retention commits), scripts/migrate.ts (migration-execution). None alter return values, control flow, or error semantics.

### Lane-relevant textures registered
- **Sync stdout sink compromise**: process.stdout.write synchronous — under extreme backpressure can stall the event loop turn. Accepted first-tranche compromise, documented. Portal relevance: a saturated log pipe in preview/production could theoretically slow ALL request paths including portal. Low-probability, registered for preview planning; tranche-2 evaluates async batched sink.
- Observability now means audit-bearing portal actions (election recording, consent, signing) emit privileged-action events — no behavioral change, but log volume scales with portal usage. Positive for UAT binder: the dress rehearsal will now produce structured evidence trails of the exact journeys lane verifies.

### Conclusion
NO PORTAL REGRESSION. Observability-positive for mission item 1: portal UAT surfaces now emit structured evidence.
