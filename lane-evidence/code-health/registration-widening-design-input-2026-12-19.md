# Registration-widening design input — createScenarioFixture call-site inventory and schema extension shape (2026-12-19, code-health)

Lane: code-health, mission item 1 (Gate-C registration quality). Concrete factual input for
the pending CTO registration-widening doctrine ruling — the four parameterized-security
helpers case, with `createScenarioFixture` (most severe) fully inventoried. Purpose: make
the ruling immediately actionable whichever way it lands.

## Why this helper is the doctrine case — mechanism verified

`createScenarioFixture(input: { tag; permissions: string[]; scenarioNames? })` at
`tests/unit/financial-scenario-lifecycle.test.ts:58` carries **zero permission literals in
its body** — the security-relevant arrangement content flows through the `permissions`
parameter at call sites. The matrix registration model pins `permissionLiterals` extracted
from the helper body, so this helper is structurally invisible to the current schema: there
is nothing in the body to pin. This is the precise mechanism of the parameterized-helper
coverage gap.

## Complete call-site inventory (machine-extracted, current canon)

**11 call sites total — 10 literal-pinnable, 1 computed:**

| lines | permission arguments | pinnable |
|---|---|---|
| 160, 230, 235, 240 | `['finance.scenario.create']` | yes |
| 225 | `['finance.scenario.update']` | yes |
| 247, 354, 355 | `['finance.scenario.approve']` | yes |
| 287 | `['finance.scenario.approve', 'finance.scenario.archive']` | yes |
| 316 | `['finance.scenario.approve', 'finance.scenario.archive', 'finance.scenario.delete']` | yes |
| 387 | `all.filter((p) => p !== boundary.missing)` — **computed** | no |

Distinct permission universe across all call sites: exactly 5 — `finance.scenario`
`.create/.update/.approve/.archive/.delete`.

## The computed case analyzed — enumerable but not literal

Line 387 sits inside a boundary-matrix test iterating `{approve, archive, delete}`: each
iteration omits exactly one permission and verifies the mutation refuses. The computation is
`all.filter(p => p !== boundary.missing)` over a literal array — semantically enumerable
(exactly 3 distinct permission sets) but static pinning would require partial evaluation of
the filter expression. Importantly, the refactoring cost is trivial: unroll into three
explicit call sites with literal arrays (`['archive','delete']`, `['approve','delete']`,
`['approve','archive']`) — approximately +9 lines, zero semantic change, boundary coverage
identical.

## Schema extension design (if the ruling widens registration)

Natural minimal extension — the existing `approvedCallSites` entries (already `{ line,
enclosingFunction }`) gain a pinned `permissionArguments` field recording the exact literal
array contents per call site. Scanner verification then becomes three fail-closed checks:
(a) call sites match approved positions; (b) permission arguments at each call site are
literal-only — any computed/variable/spread argument fails closed; (c) literal contents
match the pinned arrays exactly. Check (b) is what makes the schema coherent: it converts
the line-387 shape from an adjudication gap into either a violation or a conscious
refactoring requirement.

## Doctrine decision input summary

- If ruling widens with literal-only requirement: implementation surface is the schema
  extension + the one-line-387 unroll refactoring + registration of the 10 literal call
  sites. Corpus-wide cost small; this lane's coverage audit confirms no other
  permission-bearing helpers exist, so the widened schema completes registration coverage
  by construction.
- If ruling defers: the gap remains exactly characterized — one helper, five permissions,
  one computed call site — and this inventory serves as the reactivation record.
- Recommendation input (not a ruling): the unroll-and-register path is cheap and preserves
  the fail-closed posture wholesale; partial-evaluation pinning is disproportionate
  scanner complexity for one call site.

