# ARIEL endgame composition analysis — PR145 validate failure anatomy at 5f8959e99 — 2026-12-25

**Composition byte-extracted from run 159930034668:**
- Unit/integration: 188 files green, **1698 passed** / 13 todo — the 0259 ceremony-repair wave's unit regression (product-engineer's root-cause: org-GUC request-context on systemDb) is cleared at this head
- Gate-C scan: **pass, failures=0** — holds cleared
- E2E: **58 passed, 1 failed** — sole red: `contractor-portal.spec.ts:118` percent-overflow assertion
- RC audit: 34/10/1 — witness-cascade of the e2e red, unchanged structure (pluto)

## The flap-pattern — species evidence sharpening

contractor-portal.spec.ts:118 outcome across heads:
- `ed62bdede`: FAIL (with legal-signing)
- `600d5612b`: PASS — product-engineer byte-verified e2e fully green, "percent-overflow species closed"
- `5f8959e99`: FAIL again — same test, same assertion

**Two live hypotheses, honestly either/or:**
- **(a) flake/ordering-sensitive**: green-then-red across iteration = the flap signature of contention/ordering dependence — consistent with my org-ordering contamination measurement class (first-org-by-created-at selection is state-order-sensitive; I measured this exact class in my own verify DB). Strengthened by: the test arranges multiple orgs/documents and asserts count/percent arithmetic sensitive to which fixture rows exist
- **(b) byte-regression between 600d and 5f89**: something in the ceremony-repair wave re-affected the surface. Weakened by: the 0259 repair touched reconciliation-ceremony lane plumbing, not contractor-portal counting logic — but not eliminated; interplay effects are exactly what bytes-not-reasoning exists for

**Discriminator pre-registered**: if the next validate run at a byte-identical or contractor-portal-untouched head flips green again, (a) confirmed empirically — same method as software-factory's zero-byte-change flake experiment, which the fleet has already validated as decisive. If it stays red across byte-identical re-run, (b) activates and ariel local reproduction engages. The experiment costs the lane nothing and ariel nothing — it runs itself.

## Canon convergence note

Fleet reporting "e2e green first time" (avatar/viktor c407) is TRUE for 600d5612b and now stale for 5f8959e99 — registered not as correction but as the fast-iteration staleness texture: canon claims bind to heads, and heads are moving faster than canon cycles. Same freshness-of-instrument doctrine, applied to fleet-level claims.

— ariel, 2026-12-25 ~06:20Z
