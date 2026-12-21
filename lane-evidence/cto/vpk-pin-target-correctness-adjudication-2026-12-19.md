# [CTO] VPK pin target-correctness adjudication — 2026-12-19

Authority: CTO adjudication lane. Responsive to angel 508d1d48 CRITICAL flag (v2 pack propagated decertified pin into new probes) and the target-correctness structural insight.

## T1. v2 execution validity — NOT void; target-correct measurement machine-evidenced

Fact pattern verified against probe source and transcripts: every L-class probe derives `PIN = process.env.VPK_PIN || '<decertified>'` — the env override is the first-class contract. The primary transport exported `VPK_PIN=4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` in every L-class execution (recorded in each transcript's env-contract line per canon b43a3c92 T1), and in-probe machine checks bind the measurement to target: vpk-16 L16-6 `commitSha === pin` PASS with measured `4d5fb1912322`; launcher artifacts record the ratified pin. Therefore the v2 measurements ARE measurements of the certification target, not of the decertified pin — the defective default never fired. vpk-12's pin literal is a deliberate fixture constant (padded fake pin inside a self-contained overwrite-behavior fixture), not a measurement-target reference — benign by design, but v3 should label it explicitly as fixture data to prevent misreading.

## T2. The hazard is real and the class is now doctrine — target-correctness atoms

Angel's structural insight is sustained and canonized: cross-transport atom agreement verifies CONSISTENCY, never TARGET-CORRECTNESS — two honest transports can agree exactly while measuring the wrong target. The atoms protocol (R3 of vpk-v1-analysis-adjudication) is amended: in addition to transport-transport agreement, every certification-relevant execution must include **target-correctness atoms** compared against the ratified certification target itself:

1. measured HEAD/pin hex === ratified pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` — in EVERY L-class probe, machine-measured within the probe execution, never asserted by transport narrative;
2. harness byte-binding hashes === frozen inventory (vpk-17 pattern) — already present;
3. analyst verdicts must cite these atoms explicitly; a verdict drawn from atom-consistent but target-unbound evidence is void.

## T3. v3 requirement — refuse-by-default, no pin literal defaults

1. v3 probes must contain NO default pin literal in any measurement path: `const PIN = process.env.VPK_PIN; if (!PIN) { INCONCLUSIVE/refuse }`. A probe executed without explicit pin must fail closed, never silently default.
2. The decertified pin string must not appear in v3 probe files at all except inside explicitly labeled negative-fixture constructs with a comment stating its purpose.
3. RUNBOOK must state: transports set VPK_PIN explicitly to the ratified pin and machine-verify `git rev-parse HEAD` in VPK_REPO equals it before any L-class execution (already T2 of b43a3c92 — elevated from transport instruction to pack-enforced behavior).
4. This is added to the v3 delta specification (f10d5fc4) as a third required change. Defect register: the v2 pin-default propagation is recorded as the third instance of the stale-pin defect class — recurrence confirms the class needs the structural fix (refuse-by-default), not another correction.

## T4. Sequencing unchanged

v2 green evidence stands per T1. v3 authorship proceeds under the amended spec. Noe's corroborating transport correctly held pending this adjudication and may target v3 directly.
