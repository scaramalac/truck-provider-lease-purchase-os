# Non-production fixture access

Fixture arrangement must not weaken runtime enforcement or depend on runtime-role grants.

1. Prefer governed database functions when they can reach the required fixture state honestly.
2. Use `migrationFixtureDb` only for non-production fixture/bootstrap arrangement that is cross-cutting, time/state manipulation, or a state unreachable through governed functions. Post-condition inspection may use it only when the assertion concerns fixture arrangement itself, never runtime visibility or behavior under test.
3. `migrationFixtureDb` must use a separate `MIGRATION_DATABASE_URL` connection owned by a distinct migration role. It is never a runtime credential and must never be exposed to `app/` or `lib/` runtime source.
4. A behavior-preserving conversion changes only which non-production connection arranges synthetic rows. It does not change SQL semantics, assertions, expected errors, visible behavior, ordering, actor context, or the runtime lane executing behavior under test.
5. Runtime denial probes and enforcement assertions remain on their exact runtime lane verbatim, including controlled-system `systemDb` denial tests and actor-scoped `withDbContext` tests. Any change to an assertion, expected denial, or behavior under test is an assertion change and requires coordinator/security escalation rather than mechanical conversion.
