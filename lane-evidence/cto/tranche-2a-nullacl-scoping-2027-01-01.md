# Tranche-2a null-ACL scoping measurement (CTO, 2027-01-01)

Census oracle: `proacl is null` ⇒ default PUBLIC execute. Measured on the
fresh2 migration-chain scratch (canon 0301 + 0302).

## Measurement

- 391 null-ACL functions total; ~351 after excluding extension noise
  (citext/pgcrypto/btree_gist operator machinery, which is correct-by-design
  PUBLIC).
- **Zero null-ACL functions are security definer.** The entire application
  surface in the stratum is security invoker.

## Composition analysis

Three correct-by-design exclusions:

1. `enforce_*` trigger helpers (~40): plpgsql trigger functions cannot be
   invoked outside trigger context — non-exploitable by construction.
2. `app_*` GUC readers (`app_actor_type`, `app_current_user_id`, ...): bare
   reads of caller-settable GUCs — the caller learns nothing it did not
   itself assert. Zero informational content.
3. Security-invoker data oracles (`ancillary_*_current`,
   `ancillary_reversal_journal_exact`, `contractor_visible`, ...):
   anonymous execution still carries the anonymous role's table privileges —
   and the estate's grant narrowing means that role holds no privileges on
   the underlying evidence tables. Reads fail closed with permission denied.
   This is exactly why the org-consuming definer census never surfaced them:
   the exploitability was always definer-mediated.

## Surviving residual (injection-depth only, per angel self-correction #7)

- `approval_required_permission` — permission-oracle reconnaissance primitive
  (delta-746 genus): anonymous caller can probe the permission lattice
  itself. Informational content is lattice shape, not data. Severity bounded:
  the lattice shape is static configuration, and exploitation requires
  injection depth where the caller already executes as an authenticated role.
- `assert_privileged_step_up`, `assert_settlement_*_posting_integrity` —
  enforcement-chain validation helpers: direct invocation raises or does not;
  no writes, no reads beyond parameters. Null residual.
- `ensure_synthetic_signature_provider_configuration` — arrangement helper;
  writes bounded to synthetic provider configuration rows. Review in sweep.

## Sequencing consequence

Tranche-2a de-scopes from a sweep to a **small revocation migration** covering
`approval_required_permission` plus `ensure_synthetic_signature_provider_configuration`
(defense-in-depth completeness), honest-narrated as injection-depth-only.

The weight of the wave-2B remainder shifts to **tranche-2c: auth_sessions
visibility narrowing** — session token hashes are lane-readable today, which
is the standing honest residual across all five conversion tranches
(0298–0302): a stolen hash can be asserted at injection depth. Tranche-2c is
therefore the highest-value remaining structural security work.

The 0233 evidence-submission resolver anonymous instance is verified closed
pre-measurement (angel self-correction #7 confirmed in the migration bytes).
