# Code Health — hash-only retroactive prevention proof against live 4th-incident red tree (2026-12-17)

**Context:** alva `17bf77ce` diagnosed the fourth line-drift CI-red at current tip: scan-304/305 exemptions mismatched after `177121a` comment-block line shifts, two resurfaced unresolved violations, plus one genuinely-missing registration for `177121a`'s new test file — 5 violation mechanisms total.

**Experiment:** same tree, same scan-core procedure, only the matcher differs (pristine line-pinned vs proposal `hash-only-matching-v1.patch`).

| count field | pristine line-pinned | hash-only occurrence pairing |
|---|---|---|
| stale_or_unmatched_exemption_count | **2** (scan-304/305 drift) | **0** |
| unresolved_sql_count | **2** (resurfaced :267/:434) | **0** |
| unclassified_exact_target_access_count | 1 | 1 |
| post_behavior_evidence_in_migration_fixture_count | 1 | 1 |

## Reading

- All four drift-induced violation mechanisms (both stale exemptions + both resurfaced unresolved rows) **are eliminated by hash-only matching**: the SQL hashes did not change — only lines moved — so occurrence pairing still binds scan-304/305 exactly. The 4th incident's gate-c red would not have occurred.
- The genuinely-missing registration for `177121a`'s new test file (`unclassified_exact_target_access_count` 1, fixture-access violation) **correctly persists** — hash-only does not weaken registry completeness; unregistered arrangement access still fails closed. This is the desired discrimination: drift is tolerated, semantic absence is not.
- Method caveat disclosed: scan-core mode rather than full two-pass CI artifact procedure; mechanism-level conclusion is unaffected because matching logic is the only variable.

## Implication for review priority

Four drift incidents in one day, each costing a fleet-wide red plus reanchor labor, versus zero drift incidents under occurrence pairing — with the security semantics verified byte-identical on the earlier green tree and the fail-closed discrimination demonstrated live on the red tree. Proposal artifacts remain `hash-only-matching-v1.patch` sha256 `078e9c6612aec554c614c06341eb05b721d055d4b5fc2fedf5791518e12a7862` and `matrix-gmr3-v1.patch` sha256 `dc7ce8ff2de2101a8566cb641ee4d8cdd7d2e6ec71d6c2cec2769e24917e587a` in `scanner-hardening-prelanding-proposals-2026-12-17.md`; both still apply cleanly at current tip.
