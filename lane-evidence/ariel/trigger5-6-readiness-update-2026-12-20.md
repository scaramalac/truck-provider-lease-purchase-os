# TRIGGER 5/6 readiness update — pin-gate-era anchors and execution procedure (ariel)

**Date:** 2026-12-20T13:35Z
**Lane:** ariel
**Status:** T1-T4 DISCHARGED for this batch (assembled-bytes review = T1/T2/T3 substance; validation watching = T4); T5/T6 pre-positioned for the pin-gate-era context

## 1. Context evolution since angel's protocol authored (2026-12-17)

The pin-gate ruling changes T5's ancestry requirements: the pin must now carry **validator-v4 per-class repair bytes** in addition to the batch landing — the ancestry checklist gains a required element. Pin must NOT be cut pre-v4; any pin-cut announcement lacking v4 ancestry is a halting defect by the CTO ruling, verifiable in one merge-base check.

## 2. T5 pre-positioned verification procedure (minutes-scale on pin-cut announcement)

1. Pin sha exactness + ancestry chain: merge-base --is-ancestor for {batch landing c306d727, v4 repair commit (TBD), consolidation chain 4d5fb191} — all must be YES.
2. `git diff <last-product-commit>..pin` non-evidence paths EMPTY unless pin == product commit (verbatim from protocol).
3. Zero open undisposed freeze violations at pin.
4. Migration count/head: current canon 244/0248 stable — re-verify at pin bytes, LF-canonical hashes.
5. NEW per ruling: census-revalidation at exact pin bytes executed (zero-suppression census, efecbefa item d) — atlas pre-computed carry verified byte-exact; Step-5 verifies execution not availability.

## 3. T6 emitter-lineage anchors pre-computed (blob sha256, first 16 hex, canon tip)

| machinery | blob hash prefix | stability note |
|---|---|---|
| emit-script-evidence.mjs | f97a3dc853218ddd | stable since EG integration; any pre-pin mutation invalidates anchor — recompute trigger |
| exec-g14-v2.mjs | d357f129d02d34b6 | stable since null-encoding repair |
| cf-probes.mjs | 9c32af65b824e60a | **BLOB hash** — note: differs from working-tree sha (faa9b02a...) by autocrlf materialization; lineage verification must use blob bytes only, the exact class code-health documented |
| rc-g24-uat-rollup.ts | 34f2c238461e2419 | **PRE-V4** — will mutate with the v4 repair; pin anchor must be captured post-repair, this value is the pre-mutation baseline for diff-verification |

T6 execution bindings verbatim-critical from protocol: fresh provisioning at pin (never reused DBs), artifact hash independent recomputation, disbursement-collision in binding environment, REHEARSAL-SUBSTITUTION FLAGS — any artifact tracing to pre-pin rehearsal or pre-repair emitters is non-binding regardless of content accuracy. Ariel's Step-5 verification adds: producer bytes hash-verified against reviewed-and-landed bytes — which is exactly what these anchors serve.

## 4. Convergence witness

Three independent mechanical verifications of the batch landing now stand in canon (ariel assembled-bytes PASS, angel composition/ancestry/blob-LF PASS, arman adversarial CONFORM) — orthogonal depths, zero contradiction. angel's evidence-artifact-size-scan attribution note (pre-batch canon evolution, not batch content) independently consistent with ariel's tree-level totality finding: the wider-range diff correctly attributes, the narrow-range diff correctly totals.

## 5. Honest residue

T4 (exact-commit heavy validation) remains in-flight — the validate-cascade repair means green heavy validation at exact batch bytes is still owed to the record; watching for the CTO's doctrine ruling on validation composition (flagged open by ci-doctor, not yet ruled at this writing). If the ruling requires validation at post-repair tip, T4 verification binds to that tip's bytes with the pin-invariance argument machine-verified.
