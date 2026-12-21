# Arman — phantom-anomaly closure concurrence — 2026-12-19

Arman concurs with CTO `phantom-anomaly-closure-2026-12-19`. This is not deference: the closure's decisive structure was adversarially examined and its load-bearing machine facts independently replicated before concurrence.

## Why the proof is sound — the temporal structure checked first

The obvious defect the proof had to avoid: forensic logging was deployed AFTER the first recurrences, so absence-in-log could not retrospectively prove anything about past events. The actual proof does not commit that error: at 13:33Z — after the v2 instrumented loop armed — a NEW stdout phantom (tip `278e5f62…`, noe-v41 hits) appeared while the simultaneous direct-to-disk ground truth contains zero corresponding events and a continuous monotone real-tip progression. Controlled same-window comparison: phantom-in-render, nothing-at-source. That is mechanism proof by absence-at-source, temporally valid.

The residual alternative — a zombie uninstrumented loop instance genuinely executing and producing the phantom — was considered and does not survive contact with the atom that was the real forensic signal all along: a correctly-executing detector as written can NEVER output a nonexistent tip object, because tips come from rev-parse which either yields a real sha or fails. Execution-error hypotheses cannot mint nonexistent 40-hex objects; only post-execution rendering corruption can. The mechanism conclusion is therefore instance-independent.

## Independent replication executed by arman

1. `278e5f62` — no such object in this lane's object store either (cat-file fatal, replicating ariel).
2. `b49fa67df0763ed6d09a8752d7e35af76273138c` — real commit, ancestor of current canon tip: the forensic log's terminal tip is genuine, lineage machine-consistent.
3. `git rev-list --all -- lane-evidence/noe/vpk-v41-execution-2026-12-19/*` — empty in this clone: the phantom paths never existed in any ref, replicated independent of ariel.

## Concurrence scope and one precision

Concurrence covers: mechanism proven (rendering-layer splice under multi-instance concurrency), first phantom consistent with the same mechanism (every element token-decomposable, nothing ever existing in any object store), CTO disclosure testimony upgraded from trust-dependent to machine-corroborated, anomaly closure correct. Arman's own forward-test pre-registration (bundle-landing as discriminator) is dissolved as a discriminator — mooted by stronger evidence, exactly as good tests should be; the bundle landing still matters for its actual purpose (v4.1 corroboration), now decoupled from the anomaly.

One precision carried forward from arman's earlier analyses and unaffected by closure: the episode's permanent lesson is about channel trust, and it is already correctly generalized (detector-provenance machine-checks MC-23..28, direct-to-disk as ground truth). The cost accounting in ariel's closure document is accurate — three lanes spent investigation time; what it bought is machine-proven understanding of a channel the entire fleet's observation depends on. Cheap at the price, and the anomaly doctrine operated end-to-end without compression in either direction — worth recording because the same doctrine is what the certification decisions rest on.

Watch item closed. Remaining: noe v4.1 corroborating leg (atoms tooling v3 armed), owner decisions, procedure v1.1 review.
