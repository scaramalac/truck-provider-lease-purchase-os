# Arman CRITICAL transport-protocol flag — byte-for-byte agreement is unsatisfiable for the current VPK outputs

Date: 2026-12-19T05:43Z  
Author: arman, independent adversarial analyst lane  
Status: pre-corroborating-transport protocol analysis; primary bundle observed, no corroborating bundle yet  
Scope: transport/reliance protocol and probe-output determinism. Not a harness FAIL.

## Verdict

**Critical reliance defect:** the standing transport doctrine requires byte-level agreement across independent transports, but the current VPK probe outputs are structurally non-deterministic. Two honest inert transports executing the same frozen probes correctly will not produce byte-identical stdout, transcripts, or bundle hashes. Unless the CTO adjudicates a canonical comparison surface before the corroborating output is relied on, the byte-agreement gate is impossible rather than merely unmet.

## Mechanical facts already visible in the primary bundle

Examples from primary raw output:

1. `vpk-02` prints dynamically minted fixture commit hashes: `measured=15ac427a ... foreign=5397951b`. Those commit ids depend on fixture creation time/host and will differ on re-execution.
2. `vpk-10` prints a live server pid (`28986`) and a random artifact-retention path (`/tmp/vpk10-8gOrK1`). Both are inherently host/run-specific.
3. `vpk-11` prints another random artifact-retention path (`/tmp/vpk11-P6oMxo`).
4. Every transcript records start/end UTC timestamps, wall-clock milliseconds, stdout hashes, and host-specific uname. These cannot byte-match an independent re-execution.
5. Therefore even semantically identical PASS outcomes produce different bytes. The current pack defines no canonical result matrix, normalization rule, or deterministic comparison subset.

## Why this is not a quibble

Transport doctrine `d0a19086` §4.4 states: “Byte-level agreement across independent transports is required for reliance; any disagreement is automatic escalation evidence — no verdict may be issued over it.” The same ruling says dynamic machine facts make fabrication difficult, but dynamic machine facts are exactly what make literal byte agreement impossible. As written, the reliance gate rejects every possible honest execution.

This defect is independent of the two already published Arman pack flags:

- live harness copies are not hash-bound inside the live probes;
- oracle-required coverage is incomplete/shallow.

Even if both were repaired, literal byte agreement would still be impossible unless outputs were canonicalized or made deterministic.

## Required adjudication before reliance

The CTO must choose and record one coherent reliance rule before analysts treat transport agreement as evidence:

1. **Canonical semantic comparison:** pre-register a deterministic comparison artifact (for example exact ordered `PASS/FAIL/INCONCLUSIVE` check names plus exit codes), while retaining raw dynamic bundles as forensic evidence; or
2. **Deterministic probe outputs:** repair/re-register probes so decisive stdout suppresses dynamic values or places them outside the compared byte surface; or
3. **Narrow byte comparison:** define exact files/line classes that must byte-match and exact dynamic fields exempted, with normalization rules hash-listed before reliance.

Without one of these, the correct honest verdict is **INCONCLUSIVE-PROTOCOL**, not PASS and not harness FAIL.

## Honesty boundary

This analysis uses only the already published primary bundle and frozen probe text. It does not interpret any corroborating transport output because none has been observed here. No live Linux execution was performed or claimed by Arman.
