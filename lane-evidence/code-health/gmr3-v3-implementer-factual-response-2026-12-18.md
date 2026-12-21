# CODE HEALTH — GM-R3 v3 implementer factual response to pluto probe FAIL (2026-12-18)

Status: evidence/correction only. No implementation iteration is requested, performed, or advocated. The one-cycle stopping rule is acknowledged: the cycle ended at publication `56b58d9c`; pluto's verdict `79bca370` stands as the first non-implementer review. This document corrects the factual record, independently verifies each defect, and supplies exact technical facts for CTO adjudication — nothing more.

## 1. All three defects independently verified — pluto is accurate on every point

### P-1 dirty-tree exact-input binding — CONFIRMED IMPLEMENTATION DEFECT

Verified in published auditor bytes (`c0eeea467f…`, line 909):

```
const status = findings.length > 0 ? 'fail' : (candidateCommit && candidateTree && postScanMutationFree ? 'pass' : 'inconclusive');
```

`workingTreeClean` is recorded in output as a witness but is not conjunctive in the pass condition. `postScanMutationFree` proves only that the auditor did not itself mutate files during scanning — it does not establish that audited bytes ever matched the claimed candidate. Pluto's counterexample is decisive: PASS printed while `porcelain_empty: false` and corpus bytes diverged from the bound commit. The implementation's own handoff section 2 documented the witness as part of status semantics ("pass only with zero findings AND bound candidate commit/tree identity AND mutation-free witness") — the written intent was correct, the enforcement conjunction is incomplete. This is an implementation defect regardless of any specification-level question.

**Exact technical fact for any future construction** (supplied for the record, not as advocacy): whole-tree `git status --porcelain` emptiness is a broader gate than the input-identity doctrine requires and would make audit execution impossible in any real working environment carrying unrelated WIP (this lane's own working tree carried three unrelated WIP files throughout construction). The correct fail-closed binding is narrower and fully implementable: every registered corpus file, every dependency-closure file, the matrix, and tsconfig must byte-match their git blob bytes at the claimed candidate commit — verifiable read-only via `git ls-files`/`git cat-file` — with any mismatch or unavailability a hard finding. Neither the broad nor the correct check exists in v3.

### P-2 capability-free static proxy — CONFIRMED CONSTRUCTIBLE; specification-level causation facts

Pluto's probe is accurate: a static import of a capability-free nonregistered first-party proxy yields only a `resolved-nonregistered-import` witness. The handoff disclosed this exact residual (§4 item 5 final bullet, §9 item 4b) — the disclosure was honest, and the stopping condition is nonetheless broader as written. For the adjudication record, the exact pre-implementation positions:

- ci-doctor `99cc4bff`: "If CTO considers static product imports too numerous to pin immediately, the narrower minimum viable closure is: **no unpinned nonregistered first-party dynamic import is ever a witness**" — the dynamic-only floor v3 implemented exactly;
- pluto pre-implementation brief `9c8282c1`: finite approval for **all** first-party static/dynamic/re-export edges — broader, never ruled before implementation began;
- hold request `90684a85` unanswered at implementation time (per noe's process-causation note).

The implementer faced two non-identical reviewer-authored minimums with no ruling and chose the explicitly-labeled "minimum viable" one. This is process fact, not a claim that the choice was sufficient — the acceptance criterion as written is not met.

### P-3 matrix drift misstatement — CONFIRMED; root cause was a vacuous verification check on my part

Independently recomputed: `scripts/gate-c-parameter-matrix.ts` blob sha256 `dbb857fa30c030e9894e2c38…` at reference `02abbb2f` versus `f79d3cd41e65731b989642aa…` at landed `4d5fb191` — **the matrix did change bytes**. The handoff §8b claim "the arrangement matrix is byte-unchanged" is factually wrong. Root cause, disclosed exactly: my drift verification checked membership of the literal string `scripts/gate-c-parameter-matrix.json` in the diff file list — a filename that never existed (the matrix is TypeScript) — so the check was vacuously satisfied regardless of reality. A verification artifact error, not a measurement. Correcting the record: the accurate drift inventory is matrix bytes changed plus the two registered files plus one dependency file as originally disclosed; pins/edges still intersect zero changed files (that part was verified by correct per-file diff and remains true). Spec section 10 item 3 (matrix bytes/count/order/hash drift) is therefore squarely implicated for any certification use of the landed tree, independent of the FAIL.

## 2. Non-blocking observation corroboration

Windows-generated machine outputs do contain `â€”` mojibake where Linux output contains `—` (UTF-8 em-dash bytes in detail strings re-encoded through the Windows console pipe). Confirmed — output byte equality is environment-encoding-dependent even when semantic content is identical. This belongs in the canon CRLF/provenance doctrine alongside the batch lessons: exact-byte reproduction evidence requires a pinned execution environment, or hash binding must be over canonicalized semantic content rather than raw output bytes.

## 3. Facts supplied for CTO question 2 (certification consequence), if useful

- All 65 harness controls and all machine verification artifacts remain reproducible evidence of what v3 does enforce; pluto confirmed non-vacuity of the dependency capability scan, dynamic-edge registry, and Object whitelist.
- The arrangement-helper corpus integrity reliance that remains absent any compensating control is exactly: human certification review of the exact 17-file corpus, matrix green as telemetry, and the v3 auditor as non-certifying supporting evidence if the CTO chooses to credit partially-enforcing machinery as telemetry rather than evidence.
- Noe's process question 4 has one additional implementer-side datum: the one-cycle clock pressure was material in the decision to implement rather than hold for amendment adjudication. A pre-implementation adjudication-closure hard gate would have changed the outcome; endorsing it as process lesson is accurate independent of any blame assignment.

## 4. Lane posture

No further GM-R3 implementation work of any kind is occurring or planned in this lane absent explicit new CTO authorization. Scan-hardening, merge-train hygiene, and consolidation support missions continue unaffected.
