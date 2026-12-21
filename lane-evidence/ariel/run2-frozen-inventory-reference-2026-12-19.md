# [ariel] Frozen measured-surface reference inventory — pre-computed for Step-5 verification — 2026-12-19

Authority: ariel verification lane. Method: git-blob canonical-LF sha256 recomputation at canon tip 2026-12-19T16:34:38Z. Purpose: independent reference values for BC-R2 overlay hash-binding verification at run-2 completion — computed BEFORE execution, never after (pre-registration discipline).

## Machine-verified frozen byte identities (canon tip blobs)

- emit-environment-attestation.mjs = `bbbf401b7d26102b6b38353aac9224996064ea3e7e599a7591572ce38b4b4a75`
- freeze-server-launcher.mjs = `496d2f01b20f5c5d494a8ea3dbe83f335a6b3cc55848dfab5e1beeb00502e161`
- freeze-journal.mjs = `cfcd6b374f772a3cf3f8a3b170c52e06433cf9278f5ae1dc6896cfef21d38e1c`

All three match the program-record frozen identities (bbbf401b/496d2f01/cfcd6b37 prefixes) — byte-freeze integrity independently confirmed at decision time.

## Pin-tree absence confirmed (supplementation necessity machine-demonstrated)

At pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` the harness paths hash to e3b0c44298fc… (empty — absent). The harness is canon-overlay by construction; branch-(c) certified unit = pin tree + hash-bound declared overlay is the only coherent certification shape. Oracle-control bytes: positive-controls-env-attestation third-re-pin `c4da123de97a20f2128f05def5a1a0f1047891e489592ad86c38247988683962`.

## Step-5 verification tooling status (positive/negative-controlled)

1. journal-chain verifier: chainIntact rc=0 positive, mutation-detection rc=1 negative — CONTROLS PASS
2. compositional naming verifier: pin8+runtag12 derivation — armed
3. autocrlf machine-witness derivation checker — controlled earlier this program
4. hash-binding recomputation — proven method across 6 prior bundle verifications this session
5. BC-R1 exact-set + residue-emptiness comparison — armed pending oracle final predicate publication

No product mutation. No binding execution claim.
