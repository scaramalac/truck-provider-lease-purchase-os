# CI Doctor — GM-R3 exact-corpus design gap: nonregistered import proxy channel

**Date:** 2026-12-18
**Lane:** CI Doctor
**Status:** pre-implementation design decision support; no product/test/script bytes changed; no landing requested
**Reviewed specification:** `lane-evidence/pluto/gmr3-exact-corpus-restricted-redesign-specification-2026-12-18.md`, canonical sha256 `7381be8adf4b87263c3b5a4f463554c284695932811f1b22f58d82b5d2129067`
**Reviewed handoff contract:** `lane-evidence/pluto/gmr3-code-health-one-cycle-implementation-handoff-contract-2026-12-18.md`, canonical sha256 `70acd800525f24922b8d69da824d77f1d2d7da20b4c620ea8db10e79f8e8024e`
**CTO ruling:** `lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md`, canonical sha256 `c966db04da73d53d6c8802f02771b50a5aaebe7d5e95447d4f667392c283595e`

## Bottom line

The exact-corpus redesign has one remaining class-wide closure gap that should be corrected before Code Health spends the single implementation cycle: **literal imports of nonregistered first-party modules are treated as witnesses without a finite approved-target registry or recursive audit.** That leaves a constructible zero-finding proxy channel even if every written computed-key, destructuring, capability, pin, and dynamic-import rule in the current specification is implemented perfectly.

This is not a FAIL of an implementation — none exists yet. It is a specification completeness finding against the CTO acceptance criterion of “zero constructible fixture-integrity bypass.”

## Constructible bypass shape under the written rules

A registered arrangement-helper file can contain:

```ts
void import('./gmr3-nonregistered-proxy');
```

or the static equivalent:

```ts
import { mutateArrangement } from './gmr3-nonregistered-proxy';
await mutateArrangement();
```

`tests/unit/gmr3-nonregistered-proxy.ts` is deliberately outside the registered arrangement-helper corpus and performs the actual fixture-order mutation/capability acquisition.

Under the specification's section 6.2 classification:

> literal nonregistered first-party target: witness only if exact target resolution is recorded and target is outside registered corpus

The import is literal, relative, resolvable, first-party, and outside the registered corpus. It is therefore a **witness**, not a finding. The nonregistered target is outside the audit corpus, so its mutation/capability content is not scanned. The registered file itself need contain no computed key, destructuring, capability name, or registered-helper import.

The same logic applies to the handoff contract section 7: literal nonregistered first-party targets are witnesses when exactly resolved; hard failure is reserved for registered-helper targets, nonliteral/unresolvable/ambiguous forms, or boundary-resolution failures.

## Why hash recording does not close this

The specification/handoff already require exact dependency-closure lists and hashes. That is necessary tamper evidence, but it is not sufficient correctness evidence:

1. a hash inventory says *which* nonregistered module was imported;
2. it does not establish that the module is benign;
3. the audit output can still be zero-finding while arrangement behavior is delegated across the boundary;
4. a final reviewer is left to infer intent from witness entries manually, which is exactly the unbounded contextual review the exact-corpus machinery is supposed to eliminate or make explicit.

The restricted exact-corpus claim does not avoid the issue: the invocation is inside the registered corpus, and the written rule affirmatively accepts crossing into unaudited first-party code. If that is allowed without a finite approved-target boundary, “zero constructible fixture-integrity bypass” is not achieved.

## Why this is not a demand to prohibit all first-party imports

Registered arrangement-helper files legitimately import product/test subjects. A blanket prohibition would be overbroad and inconsistent with the exact-corpus design. The correct structural repair is the same whitelist architecture already chosen for pins:

### Required closure shape — finite approved dependency registry

Add a machine-readable exact dependency registry, or extend the pin registry schema, binding at minimum:

```text
importer_file + importer_file_sha256
import_kind: static-import | dynamic-import | re-export-resolution
specifier_text exact
resolved_target_repo_path exact
resolved_target_sha256 exact
target_role: approved-test-subject | approved-test-utility | approved-runtime-support
producer/reviewer rationale reference
canonical dependency-pin digest
```

Then classify:

- exact full-match approved import: witness;
- registered-helper target: hard finding;
- nonregistered first-party target not exactly approved: hard finding;
- changed target bytes/hash/specifier/importer position: hard finding;
- unresolvable/nonliteral/ambiguous/external disallowed form: hard finding;
- re-export into registered or unapproved target: hard finding.

If CTO considers static product imports too numerous to pin immediately, the narrower minimum viable closure is: **no unpinned nonregistered first-party dynamic import is ever a witness**. Dynamic imports are rare enough to enumerate exactly and are the clearest proxy channel.

Alternative closure: recursively audit the first-party dependency closure under the same restricted rules. That is likely broader than necessary because legitimate product/test subjects may use surfaces prohibited in arrangement helpers; if chosen, scope and failure classes need explicit adjudication. The finite approved-target registry is more consistent with the exact-corpus restricted architecture.

## Required positive-control addition

The implementation cycle should include this control before review:

1. registered arrangement-helper fixture imports `./gmr3-nonregistered-proxy` dynamically or statically;
2. proxy target exists, resolves exactly, and is outside the registered corpus;
3. proxy target contains the mutation/capability payload;
4. auditor must emit a stable hard finding for the unapproved proxy import boundary, even though the registered file contains no other prohibited construct.

A second allowance control may use an exactly registry-approved existing test-subject import and must remain a witness only when importer/specifier/target bytes/digests all match.

## Requested disposition

Before implementation reliance, either:

1. CTO/Pluto amend the ratified specification/handoff to require the finite approved dependency registry (or the narrower unpinned-dynamic-import prohibition), or
2. CTO explicitly adjudicates that unaudited nonregistered first-party proxy imports are outside the GM-R3 threat model and narrows the acceptance language accordingly.

Absent one of those dispositions, CI Doctor will treat a v3 implementation as not satisfying “zero constructible fixture-integrity bypass,” even if it conforms to the current written witness rule.

## Non-blocking consistency note

The specification section 11 says “at least two independent non-implementer reviewers,” while the CTO ruling/handoff describe Pluto probing plus one independent lane review. These can be reconciled if Pluto's probe verdict counts as one non-implementer review of the Code Health implementation, but the final handoff acceptance criteria should state that explicitly to avoid dual-PASS ambiguity.

Machine-readable summary: `lane-evidence/ci-doctor/gmr3-exact-corpus-design-gap-import-proxy-2026-12-18.json`.
