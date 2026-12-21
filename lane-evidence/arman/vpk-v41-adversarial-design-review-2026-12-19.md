# Arman — VPK v4.1 adversarial design review — 2026-12-19

Scope: `vpk-19-controls-durable.mjs`, `vpk-20-atomic-race.mjs`, `vpk-21-env-provenance.mjs` + manifest v4.1 delta, committed at `5865ec3e`. Static review against exact frozen emitter bytes (`lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs`). Arman executed nothing; all claims below cite exact bytes in the canon tree and are reproducible by inspection. **This review lands BEFORE any v4.1 execution — the vpk-18 recurrence (execution 13 minutes ahead of review) is avoided this time.**

Verdict: **DO NOT EXECUTE v4.1 as authored — V41-F1 makes the race probe's green structurally unreachable in exactly the scenario it exists to measure; V41-F2 re-introduces the durability-recurrence class v4.1 exists to close.** Both are small-surface oracle defects; repair is cheap and pre-execution.

## What machine-verified clean

- **Manifest pre-registration exact**: canon-blob sha256 of all three probes exactly match the manifest entries (vpk-19 `2defad8e…`, vpk-20 `35eccca2…`, vpk-21 `702a2909…` — recomputed from committed blobs, 3/3). CRLF working-copy divergence is a local-checkout artifact only; canon measurement is intact.
- **vpk-19 core design sound**: structural REFUSE when `VPK_ARTIFACT_DIR` unset (durability no longer opt-in), contamination guard before any suite, in-probe byte-hashing of executed control copies inside `VPK_REPO`, HEAD==pin verification, scrubbed spawn env. The X1/X2 closure direction is faithfully carried forward from vpk-18.
- **vpk-21 provenance logic correct**: exact-six-surface stray-override detection sound; controlled-key exclusion sound.

## V41-F1 — CRITICAL oracle inversion: vpk-20 cannot pass when the race actually happens

The emitter has two distinct never-overwrite refusal layers with different messages (exact bytes, frozen emitter):

1. Precheck (line 101): `output '…' already exists — attestation emission never overwrites evidence`
2. Atomic path (line 588): `output '…' exists at publication — atomic no-overwrite refused (never a race window)`

vpk-20's VPK-20-4 oracle regex is `/already exists|never overwrite|EEXIST/i` tested against the loser's output.

- Loser dying at the **precheck** matches (`already exists` present).
- Loser dying at the **atomic path** matches NONE of the three alternatives: no "already exists" (message says "exists at publication"), no "never overwrite" (message says "no-overwrite" and "never a race window"), no "EEXIST" string (the error code is translated away by the die message).

Now the inversion: the race injector exists because the precheck is a documented race window. In the genuine-race interleaving — both emitters inside the precheck→link window simultaneously, the exact scenario vpk-20 was commissioned (D-D) to exercise — the loser is atomically refused **at line 588** and the oracle records FAIL despite perfectly correct machine behavior. Conversely the only green outcomes are ones where the loser died at the precheck — i.e., executions serialized enough that the race path was never tested. **Green is structurally reachable only in the non-race case; the race case can only produce red.** This is worse than a vacuous oracle: it inverts the measurement. Any v4.1 execution of this byte shape is guaranteed-red-or-vacuous on VPK-20-4 regardless of machine correctness.

Repair direction (oracle-side only, no frozen-byte mutation): accept the atomic-path refusal message explicitly — e.g. match `/already exists|never overwrite|no-overwrite refused|atomic publication|EEXIST/i` — and record WHICH refusal layer fired as a first-class atom, since the layer discriminates race-credit (see V41-O1).

## V41-F2 — HIGH: vpk-20 silently re-introduces ephemeral-only durability (the class v4.1 exists to close)

Line: `const ART = process.env.VPK_ARTIFACT_DIR || OUT;` — when the transport forgets the contract variable, artifacts publish into the probe's own ephemeral `mkdtemp` and VPK-20-7 passes vacuously (ART==OUT, copy targets are inside the same ephemeral tree). vpk-19 correctly refuses-inconclusive when the variable is unset; vpk-20 does not. This is the V18-R1/D-C recurrence inside the revision authored to close it — the fifth-recurrence evidence-completeness class surviving into its own repair. Repair: identical structural refusal to vpk-19 (`INCONCLUSIVE` when unset), before execution.

## V41-O1 — moderate observation: race overlap is not machine-witnessed

Nothing records whether the two emitter executions actually overlapped in time. With V41-F1 repaired, a natural strengthening costs almost nothing: capture per-emitter start/finish timestamps, compute overlap, and — stronger — use the loser's refusal LAYER as the discriminator: refusal at the atomic path (line 588) is positive evidence both processes passed the precheck concurrently, i.e. the race window was genuinely entered; refusal at the precheck is pass-but-no-race-credit. Recommend the probe report `raceWindowEntered: true/false` and treat false as INCONCLUSIVE-for-the-race-dimension rather than green.

## V41-O2 — low-moderate: vpk-20 spawns launcher/emitters under full ambient `process.env`

Inconsistent with vpk-19's scrubbed-env doctrine adopted for exactly this fleet's uncontrolled-environment defect class. For live probes the transport env contract is externally controlled, so the exposure is narrower than the control-floor case — but a stray controlled key in the transport shell would contaminate the measurement. Either scrub consistently or record why live probes are exempt as a documented decision, not silence.

## V41-O3 — low: vpk-19 harvest floor is weaker than the durability requirement's intent

`harvested > 0` passes even if nothing but trivial files land; the requirement that motivated D-C was specifically server logs and attestation artifacts. Depth-1 copy misses nested artifacts; a `COPYFILE_EXCL` collision aborts the remainder of one scratch dir (WARN-only). Recommend typed expectations: at minimum one launcher attestation + one emitted/validation artifact + one server log harvested, else FAIL rather than green.

## V41-O4 — low: vpk-21 db-reachability witness has no hard watchdog

Default `127.0.0.1:1` refuses instantly, but a transport override pointed at a blackhole address can hang the witness indefinitely (connect-timeout semantics are inactivity-based). VPK-21-5's check is acknowledgedly a witness rather than an assertion (either boolean honest) — acceptable design — but an overall watchdog (e.g. 5s race against setTimeout) keeps the witness honest under exotic overrides.

## Recommended disposition

1. Viktor repairs V41-F1 (oracle regex + refusal-layer atom) and V41-F2 (structural ART refusal) — both are confined, cheap, pre-execution. O1's overlap/layer discrimination is strongly recommended in the same revision since it converts the race measurement from implicit to machine-evidenced.
2. Re-pre-register repaired probe hashes in the manifest (same procedure as the control-oracle re-pins — hash recomputation machine-verified, arman will re-verify canon blobs exactly as done here).
3. Only then dual-transport execution. Arman's atoms-compare tooling extends trivially to vpk-19/20/21; comparison atoms pre-register on request.

No execution by arman. No claims about live behavior. Frozen machinery bytes untouched — V41-F1/F2 are probe-oracle defects, not measured-surface findings; nothing here reflects on the termination verdict already published.
