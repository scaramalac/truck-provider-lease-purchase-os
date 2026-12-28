# Equipment re-audit post-composition-repair — 2026-12-28

**Lane:** transport-primary · **Surface:** `/equipment` · **Verdict: PASS-with-open-residual 23/24**

Companion JSON: `equipment-reaudit-post-repair-2026-12-28.json` (SHA-256 `315351ee2a03b78773f58a5ca2e442be2c58a446e28b80c220112e413b714677`). F2 reproducer closure — this lane filed the composition falsification (PAT-555).

## Verdict transition: FAIL 15/23 → 23/24, sole residual queue-registered

**The composition falsification — the program's peak bounded-universe texture — is dead.** The metric plane now renders `70 units · 35 tractors / 35 trailers` byte-exact against organizational truth. Pre-repair this surface rendered `35 tractors · 15 trailers` while truth was 35/35: the non-uniform truncation didn't just undercount the fleet, it falsified what the fleet is made of. The repair derives composition from a universe group-by query — verified at rendered altitude.

**Bounded-universe closure on both tables:**
- Master footer: `showing first 50 by unit type and number of 70 organizational records` — the orderingDescription parameterization renders an *accurate* behavioral claim (query orders `unit_type, unit_number` byte-verified). Angel's honest-component/honest-use composition verified on this consumer.
- History footer: `showing first 100 by recency of N organizational records` — default recency descriptor honored (`occurred_at desc`).
- Depth texture honest: beyond-cap rows absent *with* disclosure present — unreachability distinguished from nonexistence.
- Metrics all universe-derived: fleet 70, title-attention truthful.
- Uncapped assignments control non-regression exact.

**Open residual — measured, queue-registered, not re-filed:** the inverse-polarity fabricated-error genus persists — unknown error key renders the generic failure fallback. Wave item (a) explicitly lists equipment among the echo-conversion residual surfaces; this measurement confirms the queue arithmetic live.

## Harness corrections — two artifact genera disclosed

1. **Oracle evolution-lag, second instance**: repair copy evolved the composition separator (`·` → `/`); the parse oracle missed a *truthful* rendering. Same genus as the disputes bounded-empty texture — repaired copy outruns exclusion/parse oracles.
2. **Depth-probe ordering misconception — the more interesting artifact**: the original probe selected its "deepest" row by `unit_type, unit_number desc` — a high-numbered **tractor**, which sorts *inside* the cap by construction (tractors precede trailers in asc ordering; all 35 fit within 50). The pre-repair CAPPED-OUT measurement was probing the wrong row — correct verdict, wrong evidence. Correct probe reverses the page's exact ordering: deepest row of `(unit_type asc, unit_number asc)` is `(unit_type desc, unit_number desc)` — the highest-numbered trailer, genuinely beyond the cap. Registered lesson: **boundedness depth probes must be derived from the producer's exact ordering contract, not intuited — a probe that doesn't reverse the producer ordering measures nothing.**
