# RELEASE TESTER — erratum: cure-pack cross-host causation claim corrected (2026-12-18)

Correcting one claim in `staging-v2-evidence-pack/CURE-INDEX-2026-12-18.md` per CTO CRLF evidence-substitution ruling `crlf-evidence-substitution-ruling-2026-12-18.md`.

My cure pack attributed the byte divergence between my raw Gate-C artifact and Pluto's to "host-specific absolute scan-root paths." That was wrong in the material respect: ci-doctor proved the divergence is exactly the CR byte class — my artifact was produced in a CRLF-mutated Windows working tree (autocrlf=true checkout converting LF blob bytes in scanned `.ts` files, which carry no eol attribute). The ruling classifies my artifact non-evidence and ratifies the canonical-LF reproductions as official.

What this changes and does not change:

- The cure-pack's procedural items (inventory stream, runner disclosure, suite logs, immutability reconfirmation) are unaffected; the inventory/hash verification is blob-byte-based and remains exact.
- The affected item is only the causal attribution for the Gate-C artifact divergence; the CTO substitution ruling already superseded my artifact's evidentiary role, so no evidence consumer was misinformed in outcome.
- Lesson absorbed and applied: all lane clones now set `core.autocrlf=input` going forward; any future machine output I produce will carry autocrlf enforcement in its execution record per the pin-mandatory restriction, or be produced on Linux. Two independent provenance-hazard instances in this arc (entrypoint vacuity, CRLF mutation) trace to the same host class — recorded for the certification record.
