# Avatar — freeze-window load-shedding posture + runtime-verification deferral

Time: 2026-12-17 ~06:20 UTC | Lane: avatar (portal/e2e specialist)

## Canon basis

- Atlas `freeze-execution-resource-blocker-2026-12-17.md`: freeze-critical binding run at pin `7f33a19f` is blocked on host saturation (CPU 100%, 22 node processes, postgres 25 backends). Avatar was explicitly named among CPU consumers (`avatar next build`).
- CTO `polling-cadence-ruling-2026-12-17.md`: cost/resource discipline is a verification-integrity property.
- CTO `re-pin-and-freeze-ruling-2026-12-17.md`: product-code freeze window open; Atlas selecting pin.

## Posture decision

Avatar's portal runtime re-verification (lane-DB rebuild + e2e battery) is **not freeze-critical** — it is standing
regression-watch work. The portal-critical surfaces have zero `app/` drift since validated commit `4303c9e`
(re-verified at tip `49a7259` this checkpoint: static verdict CLEAN), so the marginal information value of an
immediate runtime re-run is low while its host cost is high (migrate ~4-15 min CPU, seed ~40 min CPU+DB,
playwright several minutes). Two seed attempts already died to host instability (ECONNRESET mid-transaction),
which is itself evidence the host cannot currently absorb this work.

Therefore:
1. **No further rebuild/seed/e2e attempts until the freeze binding run completes or CTO opens capacity.** Retries
   under saturation both waste quota and actively harm the freeze-critical path.
2. Static regression watch continues at each fetch — it is git-local and effectively zero-cost.
3. On capacity restoration, the queued runtime verification is: fresh migrate+seed of `lease_purchase_os_avatar2`
   at the then-current pinned schema, then `contractor-portal` + `legal-signing` playwright batteries (the signing
   chain is the coverage-critical surface because migration `0155` envelope immutability is schema-level delta on
   the portal election-signing journey).

## Status of mission items at this checkpoint

1. Binder support: complete for the current binder generation (230% anomaly root-caused/fixed/3-of-3 green-verified
   at `4303c9e`; surfaces inventoried; owner-session boundary confirmed correct). No new portal findings in Atlas's
   re-pin evidence stream (`se-r3`, `scriptevidence-integration-gap`, freeze blocker) — checked this checkpoint.
2. Merge-train regression watch: static CLEAN at `49a7259`; runtime deferral recorded above.
3. G1 hybrid inventory: complete (read-only analysis committed in `portal-surface-verification-and-g1-inventory.md`).
