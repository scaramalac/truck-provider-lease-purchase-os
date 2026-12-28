# Avatar lane — portal/agreements election-echo repair verification (2026-12-28)

**Verdict: REGRESSION-VERIFIED-POSITIVE — portal tree change is a contractor-protective repair of the worst fabrication instance yet identified: consent-plane evidence fabrication.**

## What the old bytes did (pre-repair)

`params.election === 'recorded'` rendered: "Your financing election was recorded with actor, session, timestamp and canonical hash evidence."

A bare URL parameter fabricated a **legal-evidence affirmation** on the contractor's financing election — the consent plane itself. Anyone hitting `?election=recorded` would see an affirmation of a legally-significant act complete with claims about actor/session/timestamp/hash evidence that may never have occurred. This is the fabricated-event genus at maximum severity: fabricated evidence *of informed consent* — the exact artifact a dispute or litigation would hinge on. Error path likewise: `params.election_error` raw-interpolated into the banner (injection vector).

## What the repair does (byte-verified)

1. **Verify-then-render**: success banner renders only when the election artifact is DB-verified — query binds organization_id AND id AND contract_instance_id AND contractor_id (cross-contractor fabrication structurally impossible; the record must belong to the viewing contractor).
2. **Banner carries the record**: structure, affirmed date, record id prefix — the affirmation is now evidence-derived, not param-derived.
3. **Injection eliminated**: `isUuidString` guard on the param; error banners keyed-map with hasOwnProperty check — unknown keys render nothing.
4. **Contractor-positive error UX**: corrective guidance + "nothing was saved" honest state.
5. `lib/kpi.ts` snapshotId lineage — metric rows now carry snapshot provenance (attribution-truthfulness adjacent).

## Lane significance

- This was canon-registered as "election_error latent worst-placed" — the severity ordering was correct.
- The repair shape matches the launch-gate verify-then-render reference conversion — doctrine replication across planes.
- **Regression verdict: POSITIVE** — no contractor journey degraded; the only removed behavior was fabrication. Portal regression scan continues green.
