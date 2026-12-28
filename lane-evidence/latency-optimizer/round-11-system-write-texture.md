# Round-11 System-Role Write Texture — Arrangement Correctness of the Write-Path Series, Validated

Lane: latency-optimizer (precious-durian). Artifact 36 of the round-11 series.
lib/db.ts systemDb() is the production settlement-generation lane; artifacts 11-12/21-22/29 measured
write enforcement under MANAGEMENT role. This artifact closes the arrangement-correctness question:
does enforcement cost differ for the system actor that actually runs production generation?

## Measurements (byte-identical insert shape, 25 reps, rolled back)

| role | per-insert p50 |
|---|---|
| system (production generation lane texture) | 0.62ms |
| management (artifact-11 arrangement) | 0.62ms |
| superuser bypass control | 0.41ms |

## Findings registered

- **R11-L66 (write enforcement cost is role-invariant)**: system and management pay identical
  per-insert cost — the enforcement machinery evaluates the same probe chain regardless of which
  disjunct ultimately succeeds. Mechanism consistency: `app_actor_type()` must be PROBED before any
  actor-dependent short-circuit can fire, so the dominant species is paid uniformly across roles.
  The escape-hatch disjunct is not a fast path — it is a same-cost alternative branch.
- **Arrangement validity confirmed**: the artifact 11-series conclusions (enforcement share,
  batching validation, scaling, compound interaction, write-check species boundary) transfer
  EXACTLY to the production system-role generation path — no scoping correction needed. Registered
  explicitly so the canon doesn't carry a silent arrangement assumption.
- Session-variance note: absolute per-insert cost this session is lower than artifact 11's session
  (0.62 vs 1.10ms) — the additive host-shift pattern of R11-L61; the role-invariance is the robust
  within-run comparison.

## Arrangement disposition

All inserts rolled back; zero durable writes; no policy variants; byte-identical probe shape across
roles isolates the role variable cleanly.

## Series state

Thirty-six measurement artifacts plus synthesis, sixty-seven bounded findings. The write-path
series' arrangement assumptions are now all explicit and validated: role texture (this artifact),
batch representativeness (21), scaling linearity (33), enforcement composition (11, 29).
