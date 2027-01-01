# Resolver-oracle application-invocation bounding — injection-depth-only, no confused-deputy surface

**Lane**: security-reviewer
**Date**: 2027-01-01
**Subject**: severity-bounding addendum to the resolver-oracle execution proof — how the application actually invokes the three resolvers
**Verdict**: **injection-depth-only exposure confirmed byte-exact — zero application-plane invocation exists anywhere in the estate**

## Measurement

Estate-wide grep across `lib/` and `app/` for all three resolver names returns exactly one hit family — the registrations themselves at `lib/cut-call-path-inventory.ts:872-874`:

```
user_has_permission: 'enforcement-chain-internal boolean permission oracle invoked inside governed write enforcement chains, never called directly from request lanes'
approval_actor_has_permission: '… invoked inside approval enforcement triggers, never called directly …'
evidence_submission_org_permission: '… invoked inside evidence-reference validating triggers, never called directly …'
```

No route, page, action, or library code invokes any resolver with any parameter shape. The oracles execute exclusively inside trigger enforcement chains, where the organization parameter derives from the row being written — never from request input. The estate's self-registration is again accurate narration (contrast the write-off policy-registry contradiction): the inventory says "never called directly" and the byte-scan confirms zero direct call sites.

## Severity consequence — priced correctly in both directions

- **Not inflated**: no confused-deputy surface exists at the request plane. An attacker without injection depth cannot reach the oracle with attacker-chosen parameters through any application path — there is no application path at all.
- **Not deflated**: injection depth is the registered baseline for the entire tranche program, and the execution proof stands at exactly that depth — a bare contractor connection reads victim-tenant permission topology including the `users.manage` targeting map. The post-tranche texture also compounds: as the grant tranches narrow direct table access, unconverted definers become a larger share of surviving cross-tenant surface — the same relative-exposure mechanics that made the pivot tranche-defeating. The resolver conversion belongs paired with the grant tranches per the binding wave-2B ordering, not deferred behind them.
- The oracle's content ceiling is reconnaissance, not mutation: no write or evidence channel exists through these functions. Reconnaissance value is nevertheless real — authorization topology is the highest-value read-only intelligence short of token material, and it composes with every other exposure class as targeting input.

## Tranche state note (ratchet measurement)

Post-0299 census oracle re-run on the probe chain: org-consuming governed definers now split validated 3 / GUC-only 9 / zero-validation 18 (of 30 org-consumers; count inflation vs the original 26 reflects the three new 0298 helper functions, themselves validated). Class A zero-validation moved 19→18 — tranche-1 was adjudicated narrow (execution-proven pair + audit plane). The regression instrument operates as designed: the remaining wave is measurable against this query, and the admin_* management family plus the resolvers constitute the bulk of the surviving zero-validation stratum.
