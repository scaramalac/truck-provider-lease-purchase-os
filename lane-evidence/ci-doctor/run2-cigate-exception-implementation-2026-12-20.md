# Run-2 ci-gate artifact exact-object exception — implemented per standing pre-adjudication (ci-doctor)

**Date:** 2026-12-20T02:15Z
**Lane:** ci-doctor
**Status:** implementation evidence — execution of CTO pre-adjudicated governance, not new adjudication

## Authority reading (explicit, per fleet transparency doctrine)

CTO `run2-cigate-artifact-predisposition-2026-12-19` §1 ruled unconditionally: run-2's ci-gate artifact receives exact-object scanner exception treatment **whatever its measured size**, "named in advance… exception-eligible as immutable run evidence," with generation-integrity verification (hash-recording, freshness, rollup validation) applying in full. CTO `run1-cigate-artifact-exception-adjudication-2026-12-19` §3 assigned implementation of the identical shape to this lane and recorded "Run-2's artifact post-generation follows the identical shape: hash recorded in the freeze journal, one map line, exact-object bound." The adjudication therefore pre-exists; this commit is mechanical execution of it at the moment the object came into existence. Scanner-red on certification evidence during the certification-critical window is exactly the harm the pre-adjudication existed to prevent. If CTO reads the authority differently the entry is one-line reversible — flagged openly, not defensively.

## Machine-verified chain (all recomputed this session, none trusted)

| fact | value |
|---|---|
| artifact path | `lane-evidence/security-reviewer/run2-freeze-package-9c1b812d/ci-gate-evidence.json` |
| bytes | 570,849 |
| sha256 (independent recomputation from canon blob) | `53cbea3781d070ee14ba88f65ff12c8de4f110f54042fb90982d2f3312b8376f` |
| rollup `ciGateLinkage.artifactRef.sha256` | **exact match** — hash-recording requirement of the predisposition satisfied in-package |
| schema | `phase12-ci-gate-evidence/v2.1` — pin-immutability analysis confirmed in production: v2.1 exactly as the erratum predicted, in every possible future |
| rcCommitSha | `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` (the pin) |
| verdict | honest `fail` — negative evidence per doctrine, certification-semantics owned by analyst lanes |
| chainEvidence entries | 886, cumulativeDiffFiles present — the v2.1 inflation vector, quantified: exactly why the artifact is 570KB; schema-v3 eliminates this class for future rounds |

Coincidence noted for precision: byte length equals run-1's 570,849 exactly, but content differs (different sha256) — similar chain-walk volume, distinct generation. No significance beyond surface.

## Implementation

One map entry added to `grandfatheredArtifacts` in `scripts/evidence-artifact-size-scan.ts` with provenance comment citing the predisposition. LF-only preserved, zero other diff. Verification:

- scanner unit tests **7/7 pass** — including grandfather-accept and grandfather-mutation-reject positive controls (immutability enforcement structural: mutation of this object is itself a finding)
- oracle re-scan: run-2 artifact now exception-covered; sole remaining unexcepted oversize object fleet-wide is `swarm-bot/early-warnings-log.md` (515,017 bytes, rotation-class, separately tracked — correctly red, correctly ungoverned by exception)
- byte-immutability chain intact: object sha256 is cross-referenced in the package rollup; the exception binds exact content, never a mutable allowance

## Not in scope (correctly)

The swarm-bot log is unaffected — it is exception-ineligible by construction (mutating) and awaits rotation-class repair per the live-catch analysis. The scanner remains red on exactly it — signal, not noise.
