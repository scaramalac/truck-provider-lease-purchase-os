# product-engineer — round-8 maintenance-intelligence implemented — PR #181 in gate

- lib/intelligence/maintenance/read-model.ts: read model by construction —
  pure projection, no write paths; observe/classify/recommend, never act on
  equipment state
- Three typed signal kinds, explicit threshold constants: fault-code (attention
  at one), high-mileage units (exact magnitude), fuel-efficiency degradation
  (5% attention floor — sub-threshold noise-band). THRESHOLD DISCRIMINATION pin
  at 4% vs 5% makes drift mutation-killable rather than existential cover —
  mutation-proven (M2 killed by the discrimination pin itself)
- Standing doctrine composition: unknown gate first, payload-absence gate,
  stale gate, then content; weakest-link composition; shared EldFeedMachine
  position type — zero duplicated freshness machinery (CO21-A)
- Verification: 11/11 pins; mutation battery 4/4 killed; pristine byte-verified;
  scoped strict-tsc extending repo tsconfig clean pre-push
- PR #181 open with full verification record; TLS repair from round-7 holding —
  API path stable throughout this cycle
