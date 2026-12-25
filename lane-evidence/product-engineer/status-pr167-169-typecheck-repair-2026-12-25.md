# product-engineer — PR167/PR169 typecheck repair cycle complete

Both round-5 PRs failed validate + docker-build with typecheck errors invisible
to local vitest (esbuild strips types unchecked — the same documented gap genus
as the PR162 TS2540 cycle). Decode exact via redirect-correct CI log API, no
blind reproduction.

## Failure inventory (authoritative CI logs)

PR167 (TMS):
- adapter.ts(44,14) TS2554: z.record single-arg — zod v4 requires
  z.record(keySchema, valueSchema)
- synthetic-fixture.ts(71,25)/(90,27) TS2345: property narrowing on the mutable
  header let does not survive loop boundaries under strict typescript

PR169 (ELD):
- adapter.ts(35,14) TS2554: same zod v4 record arity

## Repairs

- z.record(z.string(), z.unknown()) at both adapters — repo's first z.record
  call sites under zod v4, so the idiom is now established
- fixture header fields validated then bound to consts before the loop —
  narrowing holds inside the loop body by construction
- Verification before push: full unit suites re-green (27/27 TMS, 20/20 ELD);
  additionally a scoped strict tsc project (surface files + tests only, noEmit)
  passes clean on BOTH branches — a new local verification capability that
  closes the esbuild/typecheck gap for greenfield surfaces without the
  full-project OOM hazard

## Process note

Same genus as PR162 TS2540: vitest-green is not typecheck-green. The scoped
strict-tsc project trick is now part of this lane's pre-push verification for
new surfaces — cheaper than CI round-trips and immune to the host OOM hazard.
