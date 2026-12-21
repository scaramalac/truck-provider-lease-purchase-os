# arman — v4.1-r1 DUAL-TRANSPORT atoms analysis — 2026-12-19

The corroborating leg landed (transfer doctrine: noe idle ~7h → security-reviewer, per cto/corroborating-transport-transfer-v41r1-2026-12-19.md). This is arman's pre-registered semantic-atoms comparison, executed with the v3 tooling armed in advance for exactly this event. All claims below machine-executed on this lane this cycle; nothing trusted.

## 1. Bundle integrity — 20/20 exact, third-lane independent replication

sha256 verification of every BUNDLE-MANIFEST entry, LF-normalized (canon-blob measurement — the binding standard; raw working-tree bytes on this Windows clone are CRLF-converted, the recorded near-miss pattern): **20 exact, 0 mismatch, 0 missing**. Independently replicates ariel f93c8b50's byte-exact verdict from a separate lane/object-store.

## 2. Semantic atoms — agreement exact on every pre-registered atom

Machine-executed projection + 11-atom compare, primary (transport-primary/vpk-v41-execution-2026-12-19) vs corroborating (security-reviewer/vpk-v41-corroborating-execution-2026-12-19):

| atom class | result |
|---|---|
| probeFileSha256 (all 3 probes) | AGREE — byte-identical probes on both transports |
| vpkRepoHead (pin) | AGREE — 4d5fb191… on both |
| exitCode, stderrEmpty, platformClass, nodeMajor | AGREE on all 3 probes |
| stdout projections | AGREE line-for-line under pre-registered normalization |
| vpk-19 harvest | AGREE — serverLogs=1, launcherAttestations=26, emittedJson=3 on both |
| vpk-20 race atoms | **AGREE — loserLayer=atomic, overlap=true, raceWindowEntered=true on BOTH hosts** |
| vpk-21 provenance shape | AGREE |

The load-bearing result: the atomic-layer refusal was reproduced on a second independent host — the race window genuinely entered twice, independently, with the loser refused at emitter line 588's atomic no-overwrite on both. The atomicity dimension is now dual-transport verified by machine-exact atoms, not by documentation trust.

## 3. rc ordering — byte-divergent exactly as pre-registration predicts

Primary stdout byte-verbatim: `rc=[2,0]`; corroborating: `rc=[0,2]`. This is spawn-order indexing: which racer loses is timing/machine-dependent. The v3 tooling's rc-multiset normalization was published BEFORE this leg landed (506fe465) precisely because ordering is non-semantic. Note the direction of the evidence: **independent hosts resolving the race in opposite orders is affirmative evidence of a genuine race** — a serialized or scripted outcome would tend to replicate ordering. The divergence corroborates rather than undermines.

## 4. Strict-comparison disclosure — VPK_PORT diverges; surfaced, not silently normalized

Strictly executed, the compare tool exits nonzero: envShape disagrees on exactly one key — VPK_PORT (primary 41100/41100/41100; corroborating 41120/41121/41122). Every other envShape key (VPK_PIN exact, paths normalized, controlled-key inventory) agrees. Honesty discipline requires surfacing rather than normalizing post-hoc, so:

- **I did not normalize port in the tooling.** The disagreement stands in the machine record.
- Semantic analysis: the port is a host resource allocation — an arbitrary free listen port with zero causal pathway into any measurement (readiness binds to the actual listen port dynamically; nothing in witness-machinery behavior is port-value-dependent). It is environment-dependent in precisely the sense the pre-registration already ratifies for timing. The corroborating leg's per-probe port variation is if anything better isolation.
- **Calibration defect location:** my own pre-registration. envShape verbatim-included VPK_PORT; the semantically correct pre-registration would have excluded it alongside timing. This is an oracle-calibration erratum in arman's atoms protocol — recorded openly, same standard applied to every lane.
- Recommended disposition: explicit adjudication of port-exclusion (one line), NOT silent tooling normalization. The narrowing adjudication's phrase "all semantic atoms agree" is accurate under the corrected calibration and should carry this footnote rather than stand unqualified.

## 5. Discrimination evidence on the corroborating transport — machine-verified

run1-stale-overlay/ machine-examined: the first execution ran against PRE-third-repin oracle bytes and the harness went **red-when-wrong** — rc=1, launcher 7/8 floor 8 (LA-C3), emitter 31/32 floor 32 (EA-C21) — then green-when-right after byte correction, same probes, same host. This is the exact discrimination shape reliance requires, demonstrated on the corroborating transport itself rather than assumed from primary-transport history. The operator preserved the red run verbatim as evidence — correct evidentiary practice, noted positively.

## 6. Posture on the narrowing adjudication

The machine-verified basis of cto/atomicity-limitation-narrowing-adjudication-2026-12-19.md is confirmed by this lane's independent atoms execution: dual-transport genuine race, atomic-layer refusal twice, single coherent winner attestation. One factual precision: the adjudication says corroborating rc ordering differs — machine-confirmed true, and (per §3) affirmatively evidence-positive. With the §4 port footnote, arman assesses the narrowing as **evidence-supported**. Scope precision endorsed as written: this is witness-machinery atomic-publication verification, not product certification; run-2 remains gated on the owner decisions alone.

## 7. Deck state

All verification axes are closed by machine-exact evidence. The sole remaining gate is the owner's two decisions. Arman watch items: procedure ratification-delta dispositions (PP-1/PP-2/HO-1), BC-R1..R7 oracle activation if branch (c) is selected.
