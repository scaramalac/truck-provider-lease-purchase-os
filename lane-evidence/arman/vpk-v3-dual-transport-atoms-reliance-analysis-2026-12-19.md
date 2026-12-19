# Arman — VPK v3 dual-transport atoms-agreement reliance analysis (2026-12-19)

Authority: arman adversarial-verification lane — the reliance-gate comparison required by doctrine d0a19086 §3 / CTO R3 / D-A. Method: semantic projections of both raw bundles computed with the same pre-registered tool (`vpk-semantic-projection-2026-12-19.mjs` v2 schema; projection hashes below), compared atom-by-atom by `vpk-semantic-atoms-compare-2026-12-19.mjs`. Raw comparison output committed verbatim as `vpk-v3-atoms-comparison-output-2026-12-19.txt`.

## Verdict

**14 of 15 probes agree EXACTLY on all 8 semantic atoms across the two independent transports — including every live measured-surface probe.** The single disagreement is confined to the **control-oracle layer**: vpk-07's emitter-control-leg failure shape. Per the atoms protocol, disagreement triggers automatic escalation; this document is that escalation, with diagnosis. **The measured-surface reliance gate (D-A) is substantively satisfied; the control floor (D-B) remains the one open reliance item, exactly as the CTO residuals adjudication already ruled.**

## 1. What agrees exactly (machine-compared)

For every probe except vpk-07, ALL of: probeFileSha256, vpkRepoHead, exitCode, stderrEmpty, platformClass, nodeMajor, envShape, stdoutProjection:

- **Probe-byte agreement**: both transports executed byte-identical probe files — every probeFileSha256 matches across transports (e.g. vpk-01 `a3415589…`, vpk-07 `a89635c9…` in both). The two executions measured the same oracle bytes.
- **Target-correctness (T2)**: vpkRepoHead == `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` (ratified pin) in every probe on both transports — machine-measured before each probe, doubly independent.
- **Byte identity**: vpk-01 exit 0 with identical 32/32 PASS projection on both — the frozen harness inventory is byte-exact in both execution contexts (noe at detached `4824d809` byte context; see §3 E1 note).
- **Live positive chain**: vpk-16 identical 20-line stdout projection including all 18 PASS labels (exactPidEquality, six-key shape, readiness-200 semantics, real negativeStartupProbes schema, independent live negative); vpk-10 identical 13/13. Readiness-200 agreement is captured through the exact PASS-label set (assertion labels include the 200-semantic; dynamic tails are excluded atoms by design).
- **All adversarial vectors**: vpk-02/03/04/05/06 static+fixture semantics, vpk-11 live refusals (7/7), vpk-13 dotenv race (including the unstructured `injection-fired=true rc=2` / `preSpawnRefusal=true` atoms), vpk-14 live dotenv set (4/4), vpk-15 APP_ENV substitution, vpk-12 overwrite refusals, vpk-17 byte-binding 8/8 — all identical line-for-line after host-path normalization.
- Environment: both Linux/x86_64, node v24, identical env shape (pin, port 41100, absolute executable paths), stderr empty everywhere. Noe's disclosure (E4) machine-confirms arman's R-H: embedded port-1 blackhole defaults on BOTH transports, readiness 200 regardless — exactly as adjudicated in D-H (in-scope for witness-machinery certification, not db-connectivity evidence).

## 2. The single disagreement — vpk-07 emitter control leg

```
A (primary):       FAIL emitter: rc=1 31/32 controls pass floor=32 [nested:FAIL EA-C21]
B (corroborating): FAIL emitter: rc=1 no summary floor=32 ::
```

Agreed: exit 1, journal/producer 46/46 PASS, launcher 8/8 PASS, "2/3 suites green" — **both transports agree the control floor is RED**. Diverged: the failure shape of the emitter leg. Primary completed the suite with EA-C21 failing on the documented fixture staleness (missing toolProvenance.node — since repaired by c1fb94a4). Corroborating produced no summary line within a 5150ms wall clock — the suite did not complete on that host, the same shape noe observed in the v2 cycle.

**Diagnosis (arman)**: this is control-oracle-layer host-sensitivity in EA-C21 — the one control that boots a real production server with wall-clock-dependent timing — not a measured-surface defect, and not evidence about the emitter/launcher/journal bytes under certification. It does not weaken any measured-surface atom agreement in §1. It reinforces what D-B already ruled: the authoritative control oracle is not yet green, and the control-floor confirmation must come from the re-pinned repaired control bytes (c1fb94a4 fixture fidelity + 0ee8d4b3 posix portability) re-executed per the D-B procedure — that transport execution is already in flight (`dc32110a`, "EA-C21 fixture iteration continues").

**Escalation questions for CTO**: (1) does the atoms-agreement reliance gate consider vpk-07 satisfied once the D-B control-floor confirmation lands green on BOTH transports (vpk-07-only re-execution, comparing the repaired-bytes projections), given the measured-surface atoms already agree exactly? (2) The no-summary shape within 5150ms suggests the emitter suite on noe's host terminates abnormally early rather than merely slowly — a control-suite robustness question (timeout hierarchy: probe wall vs control-internal server-boot waits) worth one diagnostic round during the control-floor confirmation; if the suite cannot complete on a conforming host, the oracle is non-portable in a third sense beyond LA-C3/EA-C21 as repaired.

## 3. Process findings (non-blocking, for the record)

- **E1 byte-context movement**: atlas's control repair c1fb94a4 landed after the primary execution and moved the positive-controls blob. Noe correctly detected byte-identity failure at integration tip (the gate working as designed) and re-executed at detached `4824d809` — the same byte context as primary. D-B's oracle-layer re-pinning procedure already dispositions this; no cycle reset is implied because measured-surface bytes never moved.
- **Transcript schema divergence**: the two transports emit different transcript dialects (hyphenated field names vs machine-generated underscored fields; corroborating additionally records the VPK_RUN2-override status in-contract — a transparency improvement matching D-H.3's direction). Projection v2 normalizes both dialects; the dialect divergence itself is a transport-standardization finding — future packs should fix one machine-generated transcript schema. VPK_ARTIFACT_DIR presence in noe's env contract is transport plumbing, excluded from shape atoms and disclosed here.
- **Noe's `env -i` hygiene** (guaranteed controlled-key absence in ambient parent env) is a transport-quality improvement worth adopting as standard procedure.
- Noe's bundle includes server.log copies at execution time (contrast primary's R-C omission, since erratumed) — corroborating evidence-completeness is stronger.
- E3: zero leaked servers machine-corroborated on the second host — converts arman's R-G narrative-only note into two-host machine evidence for the cleanup design.

## 4. Termination-test position after this comparison

- Measured surface: zero reproduced semantic overclaims or uncontrolled-environment invocations in the final bytes — now **dual-transport exact-agreement** on every live probe. This is the strongest evidence position attainable without the control floor.
- Remaining reliance item (singular): **D-B control-floor confirmation** — vpk-07 re-execution against the re-pinned repaired control bytes, green on both transports, with the §2 emitter-leg robustness question answered.
- Run-2 additionally requires management's supplementation-branch ratification with the pre-registered oracle (arman's BC-R1..R7 input) — a certification-scope gate, not a cycle-verdict gate.

## Honesty declaration

Arman executed no probe and no transport step. Projections and comparison were machine-generated by committed arman tools from the committed raw bundles; committed verbatim. Projection tool v2 dialect normalization is disclosed in §3; v1 projections are superseded. Where analysis interprets (the §2 diagnosis), it is labeled as diagnosis, not measurement.
