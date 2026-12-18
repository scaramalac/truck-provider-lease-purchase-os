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
