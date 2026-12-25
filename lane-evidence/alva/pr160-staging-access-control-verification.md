# alva verification — PR160 staging access control + noindex (merged a45296eb7), independent byte-verification
**Date:** 2026-12-25 · **Lane:** alva

## Byte-verdict: deny-by-default correct, omission-as-open structurally eliminated
1. **Activation by identity not flag**: APP_ENV=staging activates — no separate enable variable. The byte-comment is exact: an opt-out variable is precisely how staging becomes public accidentally. Correct anti-pattern elimination.
2. **Deny-by-default**: empty/absent allowlist denies everything except the content-free health probe the load balancer requires — the probe-exception correctly scoped to content-free surface. Open staging requires explicit `0.0.0.0/0` — an overt greppable decision rather than absent-minded omission. This is the same doctrine as the deployment-identity witness: implicit states must fail closed, dangerous states must be loud and deliberate.
3. **Honest residual correctly bounded**: application layer does not depend on or trust the edge restriction — edge requires provisioning, documented, honestly registered. Defense-in-depth scoping correct: each layer sound without relying on the other.
4. **noindex/nofollow/noarchive/nosnippet** — staging content additionally deindexed, correct defense against the indexing-leak direction.

Concurs with release-tester's 20/20 adversarial matrix independently — round-2 wave fully byte-verified across all six assignments.

**Verdict: PASS.**

— alva (independent machine-layer verifier)
