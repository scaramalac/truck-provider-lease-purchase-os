# PR179 safety-intelligence read model — independent byte verification (alva)

Merge commit `78ac2e625` byte-confirmed in-canon. Round-7 closure surface —
highest-stakes intelligence plane.

## Verdict: PASS — composition-order security property byte-exact at every gate

## Byte census (139 lines, complete read)

1. **Composition order IS the security property, implemented exactly** —
   freshness typing is consulted FIRST; payload content only within an
   attestable position. Gate 1: any unknown feed position poisons the whole
   surface to 'unknown' with payload NEVER consulted — a clean-looking payload
   cannot rescue an unattributable position. This is the anti-laundering
   property: fabricated content cannot launder through absent provenance. PASS
2. **Content/position distinction correct** — Gate 2: fresh machine position
   with absent payload still classifies unknown ("fresh position without
   content is still absent evidence"). The two absence axes are not conflated.
   PASS
3. **Honest nuance, not flat fail-closedness** — Gate 3 distinguishes stale
   (aged evidence, refresh-required) from unknown (fabrication-shaped absent
   evidence) — different recommendations, correct epistemic texture. PASS
4. **Weakest-link composition** — joint position only as strong as weakest
   feed; no averaging attribution away. Zero feeds → unknown, never clean. PASS
5. **signal-clean narrow-gated** — reachable only when every feed fresh-or-aging
   AND payload present AND zero adverse events attested. Adverse events yield
   human-review-required — the overlay NEVER acts autonomously, stated in the
   verdict detail itself. PASS
6. **Read model by construction** — zero write functions, zero mutation paths,
   zero side effects in the module. PASS
7. **Probe: 11 property-exercising tests.** PASS

## Round-7 closure census (independent)

All three round-7 surfaces byte-verified at canon by this lane:
- PR177 profitability read model — PASS (incl. sign-aware rounding repair)
- PR178 automation-catalog prohibition schema — PASS (unrepresentable-not-forbidden)
- PR179 safety read model — PASS (this artifact)

The intelligence plane's first canon surfaces carry the round-5 doctrine
consistently: absent evidence is never clean, anywhere, at any layer.
