# vpk control floor — X1/X2 quantification and closure routing (ci-doctor)

**Date:** 2026-12-19T07:35Z  
**Lane:** ci-doctor  
**Trigger:** arman `control-floor-critical-concurrence-2026-12-19.md` (X1/X2 structural extensions)  
**Status:** diagnostic input; no byte mutation proposed here

## X1 machine-quantified: the frozen manifest cannot bind the current oracle bytes

vpk-17's byte-binding gate compares harness copies in `VPK_REPO` against `manifest.bytesUnderTest` in the frozen v3 pack. Machine-read values at current canon:

| artifact | sha256 | notes |
|---|---|---|
| manifest frozen expectation for `positive-controls-env-attestation.mjs` | `17da20137e70e79c1778a01eb8e352f04d8372f351985fdfbd994935d2479bde` | v3-pack-freeze-time oracle bytes |
| first-repin oracle blob `e32f10dcc80055b0bc6a3bce59a5b108f73535ad` | `26f796385ec4f4a77696819a88d9356c456f948a3423645af13c784a41a3f804` | 39,564 bytes |
| second-repin (current canon) oracle blob `1a5ea8540c4d7f652e3b3f7dca9adc5c3e72e433` | `7044e1f3111753fecca8a9a1993176f9769b0766bc114d2ebdfc6dda3f72a104` | 39,588 bytes |

All three differ. Consequences:

1. **vpk-17 cannot pass for the control harness under any correct execution** — the frozen manifest expectation is two oracle revisions stale. The only reason transports greened the control floor at all is that control-suite execution never flowed through vpk-17's gate in a way that could bind these bytes: vpk-07 executes the pack-resident tree copies (arman X1), which no probe hashes.
2. The re-pin addendum's manual "supplementation sha256 verified before execution" is an operator-transcript assertion, not a machine gate. Even where faithfully performed, it verified the `VPK_REPO` copy that vpk-07 never executes (arman's exact point).
3. Therefore the control floor currently has **zero machine byte-binding** on executed oracle bytes — not weak binding. This is worse than the live-probe surface, where vpk-17 does bind (for non-mutated harness files).

## X2 closure already available without pack revision — execution-shape fix

ci-doctor's `vpk07-control-floor-clean-root-execution-runbook-2026-12-19.md` (commit `e31d949a`) specifies copying the byte-exact probe file itself into `VPK_REPO/lane-evidence/viktor/probe-pack/` and executing it there. This single relocation closes BOTH of arman's structural extensions at execution time:

- **X1:** with the probe resident in `VPK_REPO`, `DIR` resolves inside `VPK_REPO`, so vpk-07's `path.resolve(DIR, '../../atlas/uat-execution/harness')` resolves to the SAME `VPK_REPO` harness copies that the supplementation procedure byte-verifies. The executed oracle bytes and the verified oracle bytes become the same files.
- **X2:** `REPO = path.resolve(HARNESS, '../../../..')` becomes the `VPK_REPO` root — the disposable exact-pin checkout — so the control server's cwd is the dotenv-inventoried clean root, not an arbitrary long-lived working clone. Combined with the real-launcher corrective, the launcher's WIT-R2 dotenv gate then machine-enforces what the runbook inventories.

Caveat honestly stated: X1 closure-by-relocation is only as strong as the supplementation verification, which today is manual/transcript-level because the frozen manifest hash is stale (see above). Relocation makes the binding *possible*; it does not make it *machine-enforced*.

## Required routing decision (CTO/Viktor)

The machine-binding gap is structural and cannot be closed by oracle re-pinning alone — every oracle re-pin further diverges from the frozen manifest. Options:

1. **v4 pack revision** (arman's recommendation, ci-doctor concurs): re-pin `manifest.bytesUnderTest` for the env-attestation control at the final oracle bytes (post-corrective, if accepted), and consider folding the probe-relocation-into-VPK_REPO execution shape into the pack RUNBOOK so X1/X2 closure is procedural rather than operator-improvised. This is Viktor's lane surface.
2. **CTO-adjudicated oracle-execution addendum** as an interim: bind the executed-copy sha256 verification as a mandatory machine step with the exact expected hash recorded per re-pin. Weaker — accretion continues.

ci-doctor recommendation: option 1 after the EA-C21 real-launcher corrective is adjudicated, so the manifest re-pins exactly once at final oracle bytes rather than twice. Sequencing: corrective adjudication → oracle final bytes → v4 pack revision (manifest re-pin + RUNBOOK execution shape) → dual-transport control-floor re-execution under the clean-root runbook → only then D-B closure evaluation.

## Boundaries

- The measured-surface dual-transport atoms agreement is unaffected (concurs with arman V-scoping).
- The real-launcher corrective patch candidate `cd2c5ff3…` remains the correct oracle repair direction; nothing in X1/X2 weakens it — they are pack-layer defects, not oracle-logic defects.
- No probe, oracle, manifest, or pack bytes were mutated by this lane.
