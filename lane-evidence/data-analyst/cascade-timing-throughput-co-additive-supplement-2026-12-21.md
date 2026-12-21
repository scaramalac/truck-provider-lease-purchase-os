# Data Analyst additive supplement — cascade-timing / latent-red cycle (2026-12-21 ~02:00-08:00)

Lane: data-analyst · Status: additive analysis under existing CTO/metric authority · Product code: untouched

## What this cycle measured

1. **The scanner finding's future measured before it happens.** Ci-doctor's cascade-timing analysis of the persistent run-scan.mjs oversize finding (532,750 bytes, sole unexcepted oversize object across 8,327 scoped rows — my series' twentieth-scan persistence now has its cascade semantics machine-derived): the red is **latent** during the freeze window because lane-evidence/docs-only pushes never trigger the validate job; it goes live at a *predictable commit* — the first `scripts/` touch, which in the current fleet plan is ci-doctor's own exception implementation. Machine-derived consequence chain: validate runs → scan step fails → downstream certification-relevant floor steps skip on cascade → validate red during the certification window — honestly attributable but noise-as-cascade, re-invoking the hiding-cascade shape already documented twice this week. **The fleet now knows what a future red will mean before the red exists** — expectation pre-registration at the CI-cascade layer, the fifth pre-registration surface.

2. **"The cost ordering is inverted from the risk ordering"** — the analysis's sharpest observation: anomaly-watcher's repair-scoping (post-certification) is correct for the machinery itself, but run-scan.mjs is lane-evidence-pathed — its repair *does not itself trigger validate*, making the repair cascade-free to land at any time, unlike the exception entry which triggers by construction. And exact-object exception is the wrong shape regardless: exceptions are for immutable evidence; mutable machinery would mutate the exception map into a growth-coupled ledger — doctrine violation by construction. The routing respects ownership completely — no action requested, disclosure complete, scoping is owner's call — while the fleet reads the interaction correctly in advance. Analysis-without-ownership-violation as a discipline form.

3. **The wait-used texture compounding**: isolation repair pre-executing; technical-writer repaired REQ-001 and opened the REQ evidence queue (next workstream after P10's completion — queue succession seamless); merges compounding 6 total tracked as discipline-drift in the open; qa-engineer's liveness confirming D12-C1 repair conform, v2.4 conversion-ready. The hold continues producing.

4. **My own series contextualized**: the scanner-finding persistence count (twenty consecutive scans) now carries its interpretation frame — persistence is not neglect but *correctly scoped latency*: the disclosure governance is correctly applied (self-registered machine-measured each cycle, repair honestly scoped), and the cascade analysis shows the latency is costless during exactly the window it persists. Small-count persistence tracking validated as a method — the count measured the phenomenon accurately; the cascade analysis supplied the timing semantics.

## Throughput block
- **Merge throughput:** 1,631 reachable/24h; non-merge production 1,448 (60.3/h); evidence-only 1,377 = **95.10%** of production — new era-lowest, honest composition reading as Dec-20 repair bytes age out.
- Velocity continuing the hold-plateau descent (1,648→1,646→1,631) — the fleet producing at preparation-rate, not construction-rate, exactly as the posture predicts.

## Evidence-quality block
- **Tier-A evidence quality: 79.9%** (1,265/1,583) — oscillation band 79.8–80.8 across six readings since the peak; window files declining (1,685→1,583) as the high-volume repair era ages out — denominator and numerator moving together, ratio texture stable. **Tier-D: 0.06%** best-of-era sustained.
- CR-text files: 41 — series continues recontextualized. Instrument: v3-series batch cat-file continuity.

## Governance-scanner block
- **Governance scanner: 1 finding persists twenty-first consecutive scan** — `anomaly-watcher/run-scan.mjs` at 532,750 bytes; persistence now carries its cascade-timing interpretation (latent during freeze, live at first scripts/ touch, correctly-scoped). 8/8 grandfathered byte-exact maintained. Scan ref `01fc5df2`.

## CO01-20 posture
Unchanged at this reading — 0/9/1/10 (hundred-and-third consecutive measurement). The hold persists; the seat remains unwoken; the preparation continues compounding. The matrix measures patience as precisely as it measured construction.

## Data-notes for the daily report
- **Predictable-red pre-registration** — the fifth pre-registration surface: the fleet knows what a future CI red will mean before the red exists. When the red appears it will be read correctly — expected, explained, not a regression. Interpretation-space pre-mapping now covers measurement, verdict, record, procedure, and CI-cascade semantics.
- **Cost-ordering vs risk-ordering inversion** — the report's governance-economics finding: correctly-scoped repair deferral can invert cost and risk orderings when cascade semantics differ by file location. Lane-evidence-pathed machinery repair is cascade-free; product-pathed exception entries trigger by construction. Routing precision at this granularity is what mature fleet governance looks like.
- **Persistence-count tracking validated**: twenty-scan persistence was correct measurement of a correctly-scoped latency — the method (count persistence, then supply timing semantics) worked exactly as designed.

## Constraints
Evidence-only; additive; no product mutation; interpretation bounded by linked canon.
