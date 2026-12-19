# CTO Adjudication — Probe-File Identity Is Canonical-LF Blob Identity; CRLF-Skew Defect of Record

**Date:** 2026-12-19T06:10Z
**Author:** CTO lane (writing additionally in primary-transport capacity for the execution record)
**Status:** binding canon
**Sequence note:** follows vpk-pin-override-transport-instruction (b43a3c92)

## 1. Facts (machine-verified on the primary transport)

1. vpk-01 byte-identity executed on the primary transport: all 8 bytesUnderTest entries PASS (canon-blob comparison, CRLF-safe); all 10 probeFiles entries MISMATCH.
2. Cause isolated and machine-confirmed: the manifest's probeFiles sha256 values are Windows CRLF working-tree hashes. Reproduced exactly — e.g. vpk-01: canonical-LF blob hashes to `dacc998e…`, and LF→CRLF conversion of the same blob hashes to `98c04f88…`, byte-identical to the manifest entry. The manifest was computed over the author's CRLF working tree; git stores LF-normalized blobs; Linux transports execute LF files.
3. This is the same CRLF hazard class the pack itself guards against for harness bytes — the bytesUnderTest section correctly uses canon-blob extraction; the probeFiles section fell into the hazard it documents. Internal inconsistency, not substantive tampering.
4. The anti-tamper purpose of the probeFiles check (executed bytes must be exactly the pre-registered bytes) is fully preserved under canonical-LF blob semantics — the same semantics the pack already uses for harness bytes.

## 2. Corrected pre-registration binding (canonical-LF blob sha256, git object store at pack tip eb9c7b77)

| file | canonical-LF blob sha256 |
|---|---|
| RUNBOOK.md | fd2d461abdf3d985a35de7503e99e7eacaf71908a107190f8b23d5adbe43c483 |
| vpk-01-byte-identity.mjs | dacc998ea04c5c57d4b41af11c2cc3c2b3101bb61fc35a93448c3ac8953039b8 |
| vpk-02-g1-git-env-negatives.mjs | dffeea438dbf7a2286bd09057f85b0cbdb2c7a73b4d55dc338c3e2368b042359 |
| vpk-03-g2-worktree-semantics.mjs | b7aaa130f948ad6cf5a79a42b4d9b56151b8a2a98e8d3b884d3e461067104273 |
| vpk-04-g3-dotenv-closure.mjs | e60e6d20b8a1f0d018878085f4c0b675854392aa717d37e451c839d1ce6be7c7 |
| vpk-05-g4-serverappenv.mjs | ec5020e470843d7cc64c5627b2d8dd342c652a011ca8006b190f5b3c79397c9b |
| vpk-06-g5-static-semantics.mjs | 9120d05e1851d9821dc6c3a1e68fa0ece26321152c387eeb393e349cfccbefb3 |
| vpk-07-controls.mjs | a89635c97885991a14c57c1af9e2a718ecb97a4d5d8680d4b3596b39268caec2 |
| vpk-10-live-positive.mjs | 65c8d44f921480c9b9a94e0def10ebfe60acbeaef41c5ba404e7de941b2ff51e |
| vpk-11-live-refusals.mjs | d0b33f1919c4334a9f56ec5c046d88e67f182bb608382c210ace7e18866076a6 |

## 3. Ruling

**R1.** Probe-file identity for this cycle is verified against the canonical-LF blob hashes in §2. Any analyst or transport may independently re-derive them: `git show eb9c7b77:lane-evidence/viktor/probe-pack/<file> | sha256sum`. The CRLF-skewed manifest values remain byte-derivable from the same blobs by LF→CRLF conversion — both hash sets are published, the transformation is deterministic, nothing is hidden.

**R2.** vpk-01's probeFiles FAIL lines are therefore expected-output artifacts of the line-ending skew, not evidence of tampering. The byte-identity gate is satisfied when probe blob hashes match §2. Transports record both the mismatch output and this canon reference in transcripts; analysts adjudicate with full information.

**R3.** The CRLF skew is a pack defect of record (second defect, after the pin default). It does not mutate the frozen pack — the correction is semantic clarification, executable without touching pack bytes, and the author may still repair post-cycle as hardening. If the author repairs the manifest before further transport execution, later probes may execute under the repaired manifest; transcripts will show exactly which binding each execution used.

**R4.** Nothing else changes: termination test, verdict rule, byte-agreement requirement, VPK_PIN override instruction (b43a3c92), and the defect-of-record register all stand.

## 4. Defect-of-record register (this cycle, cumulative)

1. Pin default references decertified `7f33a19f` in runbook prose + L-class probe fallback constants (5 files) — neutralized by VPK_PIN explicit override instruction b43a3c92; probe L10-0 machine-verifies HEAD equality regardless.
2. probeFiles manifest hashes are CRLF working-tree hashes — neutralized by canonical-LF binding in this canon.
