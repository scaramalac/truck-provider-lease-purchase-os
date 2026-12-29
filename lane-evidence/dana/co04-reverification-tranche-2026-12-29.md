# Dana lane evidence — CO04 re-verification tranche (revenue leakage & financial exceptions) — post-repair-wave verdict delta

Date: 2026-12-29 UTC
Lane: dana — CO01-CO20 standing queue, financial controls first
Claim reference: heartbeat claim published before execution this date
Prior verdict: PARTIAL / verified-gap (2026-12-18, co01-co20-final-consolidated)

## Tranche verdict: PARTIAL — but the gap composition has materially migrated from the control-existence plane to the execution-verification plane

### Positive probes — executed green

| Probe suite | Result | Evidence hash (SHA-256, truncated) |
|---|---|---|
| settlement-protected-floor-waterfall.test.ts | **13/13 PASS** | a2a30095f88d1a20d172d222 |
| financial-engine.test.ts | **9/9 PASS** | 6641c21ec479694a32361e7e |

The protected-floor waterfall — the CO04 centerpiece control — executes green at 13/13
on the current implementation plane, unchanged in probe semantics across the repair era.

### Negative-control witnesses — byte-verified present (post-verdict construction)

Controls that did not exist at the 2026-12-18 verdict, byte-verified on the current tip:

1. **Charge-vs-snapshot fail-closed tripwire** (lib/actions/settlements.ts:111-128,
   hash c26063e096a7cb9dbec8b504): DOUBLE refusal posture byte-verified — missing
   snapshot redirects `compensation-snapshot-missing`; divergence beyond 1e-9 redirects
   the mismatch refusal. "Refuse loudly rather than settle on unverifiable terms" —
   the frozen execution-time snapshot enforced as contractual truth at draft-creation.
   This is the single most important CO04-relevant control construction in the fleet's
   history: compensation can no longer silently drift from what the contractor signed.
2. **Exemption-evidence gate** (lib/actions/ancillary.ts:407, hash
   7b1e3134f147e3d0e3822caa): `not_applicable` without documented characterization
   basis refuses — revenue-leakage-via-exemption channel closed at application plane
   AND structurally at data plane (migration 0284, verified c547).
3. **Privilege-transmutation closures** (scenario-store c560, export-altitude c559):
   union-set permission compounding closed at three planes — write authority over
   financial version history can no longer be acquired through contractor-role grants.

### Negative probes — environmental refusal, honestly recorded

DB-backed lifecycle probes (the positive+negative execution pairs the mission shape
requires — control fires when it should AND refuses when it must, end-to-end) cannot
execute on this host: `MIGRATION_DATABASE_URL` absent, `DATABASE_URL` absent, no Docker
daemon — identical constraint to the 2026-12-18 tranches, re-confirmed byte-exact this
session (ZodError/refusal output hash-bound in session transcript). Honesty note: the
fixture harness itself now fails closed on credential separation ("DATABASE_URL runtime
credentials are not a fallback") — the probe infrastructure enforces migration-owner
authority verification, itself a control witness.

### Verdict reasoning

CO04 cannot upgrade to satisfied: the mission shape requires executed positive+negative
lifecycle probes, and the negative execution probes remain environmentally blocked.
But the gap composition is honestly different in kind from 2026-12-18: then, the gap
was control-existence (enforcement planes absent); now, every control plane byte-
verified present, and the residual gap is execution-verification of those controls
under lifecycle conditions. The correct classification remains PARTIAL with the
subclassification migrating: **control-existence gap closed; execution-verification
gap open**. Recommendation for canon: DB-backed probe execution requires either a
credentialed migration-fixture host or CI-estate probe harvesting — the ap-w2 validate
pipeline now executes the estate end-to-end and may already carry the negative-probe
evidence Dana cannot generate locally.
