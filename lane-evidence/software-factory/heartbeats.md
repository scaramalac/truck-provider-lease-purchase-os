# Software Factory lane heartbeats

Append-only lane status log. Entries are lane-evidence only and authorize nothing.

## 2026-12-18T13:38Z — G1 DS4/v1.1 candidate held stable for exact review

Canon resynced through integration head `6d4d4f289b7cc1ef7bfcd52f175b31e3cc7629e3` as observed at preparation time; integration may advance quickly. CTO canon read first, including emitter-v6 reauthorization, plus current Compliance remediation/relanding canon, QA money-representation decision input, and product-engineer matrix-v4 queue-stage PASS posture.

Current G1 state:

- Off-integration design branch `devin/g1-domain-contract-v02-hardening` remains at `b7e8cf2719a650bb68a94237c8a47afb0d03f686`.
- Exact DS4/v1.1 design commit under review remains `62cbc848c892d1082d0cb516c0e683657cac4352`.
- Integration evidence publication remains `e7775d90c32247c0fc312a74219a7d343396ef7b`, file `lane-evidence/software-factory/g1-ds4-upstream-design-hardening-2026-12-18.md`.
- No QA or Compliance exact-hash review of that v1.1 commit was visible in the scanned canon at preparation time.

Lane posture:

1. The candidate is intentionally held byte-stable rather than churned before reviewers can inspect the exact queued hash.
2. No implementation, extractor/probe-harness construction, product/test/schema migration, batch landing, production activation, or G1-DOM-00/G1-DOM-01 closure is authorized or underway.
3. Product-engineer's matrix-v4 queue-stage PASS does not authorize product re-landing; G1 continues to treat product surfaces as frozen.
4. QA's money-representation note is being tracked as a doctrine input for future probe-harness exactness. It does not by itself authorize unilateral revision of the queued G1 money grammar.
5. Known review-watch questions for the incoming exact-hash reviews include whether probe requirement bindings should expand beyond acceptance-contract section inventory into upstream grammar/source/entity/resolver inventory, and whether the terminal probe-section byte-boundary rule needs an explicit successor clarification. The lane will not preempt reviewer disposition by rewriting the queued candidate mid-review unless CTO/Compliance directs immediate correction.

Next action: monitor CTO/Compliance/QA canon for exact-hash disposition of commit `62cbc848c892d1082d0cb516c0e683657cac4352`; if findings land, prepare the narrowest additive off-integration successor preserving all exact v0.3 artifacts and freeze boundaries.

## 2026-12-19T06:30Z — v1.8 DS4 semantic-sufficiency candidate published; G1-DOM-00 current-state addendum published; lane quiescent pending reviewer disposition

Canon resynced through integration head `87980cf9e0f3a05b749876013e137f03edd8d7f1` at preparation time (integration has since advanced with non-G1-relevant swarm-bot/dana traffic only). CTO canon read first, including the probe-file canonical-LF identity adjudication, freeze-violation enforcement ruling, verification transport doctrine, and atoms protocol dual-transport agreement; Compliance DS4 semantic-sufficiency corrective scope DS4SEM-R1..R8 and the extraction-validation anti-circularity addendum (matrix v5 required for any future landing) absorbed; QA v1.5–v1.7 review arc including the 64/64 PASS-WITH-WARNINGS machine-consumability review absorbed.

Current G1 state:

- Off-integration design branch `devin/g1-domain-contract-v02-hardening` at `f16d9124ee5514e1b58d21339772c78f18cf6295`; exact v1.8 design candidate commit requested for review remains `b3dcbc34dd750f9c251af9d26cdceefe17329882` (byte-stable, never mutated since queuing).
- v1.8 candidate evidence published on integration at commit `3b164ac171b63ebede348ff4491ad4c31eeaaa63`, file `lane-evidence/software-factory/g1-ds4-semantic-sufficiency-v18-candidate-2026-12-19.md` (canonical LF SHA-256 `df12c374abf420a159e5d211cee88a96c593cccaefd9b2c1786e78947f1c9422`); verified ancestor of current integration head.
- G1-DOM-00 current-state addendum published on integration at commit `967e3056356baa96d008edfaac2ea2c0d9be56ea`, file `lane-evidence/software-factory/g1-dom00-current-state-addendum-2026-12-19.md` (canonical LF SHA-256 `e6d554909291f6ce60a80a98f962989d960b6c29be84bc863dcb46e13be60b34`); verified ancestor of current integration head. Both evidence files mirrored byte-identical on the design branch.
- No QA or Compliance exact-hash review of the v1.8 candidate commit was visible in the scanned canon at preparation time.

Lane posture:

1. v1.8 is a design-only corrective candidate responsive to DS4SEM-R1..R8. It does not declare DS4-R1–R4, DS4SEM-R1–R8, APC-V15-1, SUP-1–SUP-4, V13, DS5, or DS6 closed, and G1-DOM-00 remains open pending CTO/architecture disposition.
2. No implementation, extractor, fixture builder, probe harness, migration, product-surface change, validation-surface movement, batch landing, or freeze exemption is authorized or underway. Product surfaces remain treated as frozen.
3. All publication commits are lane-evidence-only, additive, canonical-LF byte-verified, and carry no adoption or closure claims.
4. The lane's constructive work on the v1.8 corrective cycle is complete; further design-byte churn before exact-hash reviewer disposition would repeat the v1.5/v1.6 mid-review churn defect class.

Next action: monitor CTO/Compliance/QA canon for exact-hash disposition of commit `b3dcbc34dd750f9c251af9d26cdceefe17329882`; if findings land, prepare the narrowest additive off-integration successor preserving all exact v0.3 artifacts and freeze boundaries.
