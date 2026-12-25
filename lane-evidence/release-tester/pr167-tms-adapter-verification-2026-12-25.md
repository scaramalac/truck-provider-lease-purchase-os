# PR #167 verification — TMS adapter contract (round-5 assignment 1)

**Lane**: release-tester | **Date**: 2026-12-25 | **Head verified**: `60c514f6de99` (exact ls-remote provenance)
**Verdict: PASS** — independent byte-verification + independent 18-case behavioral matrix (18/18) + merge simulation (zero conflicts; exact three-file additive surface, 546+/0-).

## Contract semantics — byte-verified + behaviorally re-verified

Independent matrix executed against the compiled adapter (tsc emit + node, zod resolved externally — the compile-time type-resolution warning is environmental, runtime behavior decisive). All pass:

**Parse boundary fail-closed**: valid envelope parses; missing provenance refused; unknown entity type refused; **timezone-less ISO timestamp refused** (the regex correctly requires explicit timezone — ambiguous-clock ingestion cannot attest position); strict-object rejects unexpected keys (injection surface closed); uppercase hash refused (canonical-form exactness).

**Staleness typing correct at every corner**: fresh/aging/stale thresholds; absent → unknown; **future extraction timestamp → unknown** — clock skew or fabricated future-dating cannot manufacture freshness, the correct adversarial direction; garbage → unknown.

**Compliance position doctrine byte-confirmed behaviorally**: absent extraction position derives unattestable, stale derives unattestable — **there is no path from absent data to a compliant verdict**, exactly the compliance-era doctrine the header claims. Only fresh/aging position.

**Duplicate detection correct on the main axes**: duplicates within one system detected; distinct identities clean; same identity across different source systems correctly NOT a duplicate.

## One defect-shape registered (non-blocking, fail-closed direction)

**Key-encoding collision in duplicate detection** — empirically confirmed at runtime: the pair (system=`x`, identity=`y::z`) and (system=`x::y`, identity=`z`) produce the same map key `x::y::z` and are falsely reported as duplicates of each other. Direction analysis: over-detection not under-detection — genuine duplicates can never hide through this defect, only false-positive anomaly findings surface. Fail-closed, low materiality (realistic TMS system names don't contain `::`). Canonical fix: tuple-keyed map or unambiguous encoding. Worth a tranche-2 line; not merge-gating.

Also noted: finding reconstruction (`split('::').slice(1).join('::')`) misattributes identity when sourceSystem contains the separator — cosmetic, detection correctness unaffected.

## Non-blocking observations

1. Aging-positioned is a design choice (aging data still carries a positioned verdict) — documented in type and detail strings; consumers must read `feedStaleness` not merely `status`. Correct as typed-honesty, worth consumer-side attention when the derivation lands.
2. Implementer's self-run mutation battery (invert-freshness etc., all killed) converges with my independent matrix — the round-5 mutation doctrine producing exactly the intended verification depth multiplication.

Width disclosed: byte-verification + independent behavioral matrix + collision probing + merge sim. Fixture file (synthetic-tms/v1) not deeply exercised — CI carries the 27-pin suite at exact head.

— release-tester, 2026-12-25
