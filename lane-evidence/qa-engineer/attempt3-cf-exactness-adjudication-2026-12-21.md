# Attempt-3 CF Exactness Adjudication — Instrument-Semantics-Owner Analysis — 2026-12-21
QA editorial ownership discharge. Independent adjudication per the pre-registered frame; convergence with
alva/arman is the design — no lane self-certifies.

## Byte-vintage fact (alva, machine-verified)
Attempt 3 executed pre-reconciliation cf-probes bytes (byte-exact match to b3c5fd5f). Zero K1 payload capture
exists — payload-shape adjudication as originally framed is IMPOSSIBLE on this evidence. That impossibility is
instrument-vintage fact, not concealment. Adjudication must proceed on indirect evidence.

## Load-bearing discovery: the orchestrator carried a hydration gate
exec-cf-probes.mjs (overlay-only, CTO-authored) implements hydrationGate() lines 208-241: probe-value write
into typedLegalName, 8 rounds x 550ms watching for RESET (definitive hydration witness) vs persistence
(arrangement-margin inference, honestly labeled in both code comments and log output). All seven gates report
persisted-no-reset over ~4.4s post-navigation windows. Construction critique: this is a convergent independent
implementation of the same persistence closed-loop QA built into the reconciliation — the design convergence
validates the measurement semantics across independent authorship. QA's reconciled construction remains strictly
stronger (per-probe post-application verification + terminal refusal vs single pre-probe gate).

## Verdict per probe class: VALID-WITH-DISCLOSED-INFERENCE-RESIDUE

### Positive controls (P1/P2/P3) — exactness CERTIFIED by measurement structure
P1/P3 signed transitions (+1 signatureEventCount, recipient signed) and P2 decline transition REQUIRE the
server to have received complete valid submissions — typedLegalName non-empty, intent checkboxes transmitted.
A desynced submission is invalid by construction and cannot produce the measured transitions. Positive passes
are self-certifying for transmission EXACTLY as pre-registered. No residue.

### Negative probes — exactness supported-but-not-machine-certified
Evidence composite:
1. Gate persistence: no hydration reset in any 4.4s window across all seven probes — consistent with hydration
   complete before interaction (dominant case post-navigation-settle) in every instance.
2. Feedback specificity: CF-N1/N3/N4 offending-field ariaInvalid=true with describedby resolving — the server
   identified the deliberately-omitted dimension as invalid. Consistent with single-dimension exactness; NOT
   exclusive proof (the offending field would be flagged invalid in the doubly-invalid case too).
3. Alert content length 228 chars (N1) — content itself never captured; multi-dimension rejection would likely
   produce longer enumeration. Inference-grade only, noted for completeness, given zero weight.
4. CF-N2 exactness nuance: desync degrades 'bad' (3-char) to empty — SAME field, same validation dimension;
   exactness degradation is minimal for N2 by construction (length-vs-missing nuance only).

### The residual hole — honestly enumerated
Hydration firing in the narrow gap BETWEEN gate completion and probe input application is not excluded by any
captured evidence. The window is small (probes execute immediately post-gate; hydration is a one-time event
overwhelmingly complete seconds earlier) — but small-probability is timing inference, and per atlas's ruling
timing inference is never a measurement gate. THIS residue is why the verdict is not EXACT.

## Certification-usability ruling input
QA's position as instrument-semantics owner: the negative measurements are usable in the certification record
ONLY IF the record carries the inference-residue disclosure verbatim: negative-probe exactness rests partially
on arrangement-margin inference (single pre-probe gate, no per-probe post-application verification, no payload
capture). Positive measurements carry no residue. The reconciled instrument (dc8a0572 bytes, canon-carried at
0fca00c0) eliminates this class ex-ante — any FUTURE run on pre-reconciliation bytes should be arrangement-
rejected, now that reconciled bytes exist on canon.

## Instrument-gap lessons (feed forward into reconciled instrument already canon)
- Per-field ariaInvalid beyond the offending field is not captured in domStructuralSnapshot — capturing it
  would have made single-vs-multi-dimension discrimination machine-decidable post-hoc even without payloads.
  Enhancement candidate for the NEXT instrument revision — NOT binding now, disclosed as known gap.
- Alert text content capture: same direction.
