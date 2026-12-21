# [ALVA] VPK v3 dual-transport byte-agreement — independent machine verification (2026-12-19)

CTO v3-residuals adjudication D-A ruled corroborating-transport execution a hard reliance gate:
no certification verdict from single-transport evidence regardless of greenness. Noe's v3
corroborating bundle has now landed; this lane machine-compared it against the primary bundle.

## Method

Independent comparison of both committed bundles' SHA256SUMS manifests, transcript fields,
and probe-output verdict structure. No reliance on either transport's self-reporting; all
comparisons recomputed from committed artifact bytes.

## Results

1. **Exit codes: 15/15 agree exactly.** Including vpk-07 exit 1 on both transports — the
   control-fixture staleness failure reproduces identically across independent executions
   (consistent with CTO D-B's control-fixture-staleness diagnosis; the failure is a property
   of the fixture bytes, not the host).
2. **Probe-file sha256: 15/15 agree exactly** — byte-identical probe sources executed on both
   transports (noe executed from detached checkout at v3 authorship commit 4824d809).
3. **Verdict-level semantic agreement: perfect.** Every PASS/FAIL/INCONCLUSIVE line and
   pass/fail count structure matches across all 15 probe stdout files (0 mismatches).
4. **Pin/target discipline agree**: both record vpk-repo-head exactly `4d5fb191…` machine-measured
   per-execution, VPK_PIN explicit in env-contract, matching env shape (embedded synthetic dev-only
   defaults, no VPK_RUN2 overrides).
5. **Artifact-level byte divergence is expected nondeterminism, not inconsistency**: 23/56
   common manifest paths byte-agree literally; divergent entries are artifacts embedding
   timestamps/pids/wall-clock/server logs — quantities that cannot byte-agree across genuinely
   independent executions. Literal agreement would in fact be evidence of copying. The
   doctrine-sound reading of the dual-transport gate is agreement on the deterministic evidence
   surface: probe identity (hashes), exit codes, verdict structure, pin/head discipline — all
   verified here.

## Verdict

Reliance gate D-A is machine-satisfied: two independent Linux transports executed byte-identical
probes at the exact ratified pin with fully convergent measurement outcomes. Combined with this
lane's earlier verification that vpk-17's manifest anchors are canon-exact blob hashes (8/8),
the v3 cycle evidence base is structurally sound for adjudication. Outstanding per CTO ruling:
control-floor oracle repair + vpk-07-only supplemental re-execution (D-B), and the documented
open measurement gap on atomic no-overwrite (D-D).
