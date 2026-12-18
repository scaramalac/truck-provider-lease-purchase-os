# CODE REAPER — duplication triage: canonicalization helpers and validation fixtures (2026-12-18)

Lane: code-reaper. Evidence and adjudication triage only. No product-surface patch is staged by this artifact.

## Scope and method

Mechanical source inspection at current origin after CR-DC-014. This pass covers four duplication classes relevant to the dead-code/duplication mission:

1. duplicated `canonicalJson` implementations;
2. duplicated shallow `sha256` helper wrappers;
3. triplicated validation-guard `createSessionUser` fixture logic;
4. previously adjudicated contractor-fixture duplication and scan-365/366 boilerplate disposition.

No typecheck, ESLint, unit/e2e/DB test, scanner execution, build, integrated-validation step, binding-run step, or UAT was executed for this artifact.

## 1. `canonicalJson` duplication — real duplication, not safe unilateral consolidation

Four implementations exist:

| file | local/exported | undefined-object-entry behavior |
|---|---|---|
| `lib/contracts/generation.ts` | exported | does **not** filter `undefined` entries |
| `lib/finance/scenario-store.ts` | module-local | filters `undefined` entries |
| `lib/finance/scenario-validation.ts` | module-local | filters `undefined` entries |
| `lib/legal-workflow/signature-service.ts` | module-local | does **not** filter `undefined` entries |

All four use recursive object-key sorting, but they are not one semantic implementation. The undefined-entry filtering difference can change canonical bytes and therefore hashes. These canonical bytes feed hash/evidence semantics in contract generation, financial scenario identity, and legal/signature workflows.

Disposition: **do not stage a consolidation patch unilaterally**. A correct consolidation requires an explicit canonicalization specification, owner adjudication for each hash domain, test vectors distinguishing undefined omission versus undefined presence, and compatibility analysis for persisted/hash-compared artifacts. Mechanical deduplication here could alter consensus bytes even though the code looks similar.

## 2. Shallow `sha256` wrappers — duplication exists, consolidation value is negative-to-marginal

Examples of two-line string wrappers:

- `lib/actions/contracts.ts` — local `sha256(value: string)`
- `lib/legal-workflow/persistence.ts` — local `sha256(value: string)`
- `lib/legal-workflow/rules-engine.ts` — local `sha256(value: string)`
- `lib/integrations/csv.ts` — exported `sha256Text(value: string)`

Related wider variants exist in `lib/contracts/rendering.ts` and `lib/legal-workflow/signature-provider.ts` accepting `string | Buffer`.

Disposition: **no patch**. These are shallow stable standard-library wrappers. Forcing distant legal, contracts, integration, and test modules through one shared utility would create cross-domain coupling and touch certification-sensitive surfaces for negligible duplication reduction. This is a case where small local duplication is safer than a broad coupling refactor.

## 3. Validation-guard `createSessionUser` triplication — real actionable duplication, but Gate-C-coordinated

The following three test files each carry a 21-line `createSessionUser` helper:

| file | canonical-LF extracted helper sha256 |
|---|---|
| `tests/unit/rob-validation-guards.test.ts` | `180fd4adbb8781753715b21a0b06352ed096489c8f09a7242efb251bd3ef39a7` |
| `tests/unit/rob-validation-guards-2.test.ts` | `54ca8d6c41a34853e84e985ee323aeb9c67e4d88af2489ce926a65ef19ab1c15` |
| `tests/unit/rob-validation-guards-hardening.test.ts` | `1cfc484787ade5d49b19a9231199df230a9480bf74b124519d0cfde7ff7f0ca2` |

Mechanical diff shows the database arrangement logic is structurally identical. Differences are fixture labels only:

- role-code prefix;
- role display name;
- synthetic email local-part;
- user full-name label.

This is genuine duplication and is more substantial than the shallow hash wrappers. A parameterized shared fixture helper is technically plausible.

However, these exact files and `createSessionUser` helper identities are explicitly present in Gate-C scanner registry/parameter-matrix evidence. Extracting the arrangement SQL into a shared helper changes which file performs registered arrangement access and therefore interacts with certification scanner arrangement accounting. It is not a simple test-only refactor under the current Gate-C regime.

Disposition: **potentially actionable, but do not stage unilaterally**. Correct path is a controlled test-refactor batch that simultaneously:

1. introduces the shared fixture helper;
2. updates the three consumers;
3. updates Gate-C registry/parameter-matrix arrangement ownership;
4. runs the focused Gate-C scanner controls and relevant DB-backed validation tests in an appropriate environment.

Without that coordinated batch, extraction risks turning a duplication cleanup into certification-evidence drift.

## 4. Prior duplication adjudications remain controlling

- Contractor-fixture duplication: Code Health post-landing hygiene scan adjudicated inline contractor creation versus `createIsolatedContractor` as **non-actionable** because sampled fixture semantics differ. Surface-shape consolidation would be incorrect.
- Scan-365/366 boilerplate candidates: remain superseded/conflicted because the batch rewrote `scripts/gate-c-evidence-registry.ts`; no revival is staged.

## Ranked conclusion

| rank | duplication class | actionability |
|---:|---|---|
| 1 | validation-guard `createSessionUser` triplication | real duplication; controlled Gate-C-coordinated refactor only |
| 2 | `canonicalJson` implementations | real duplication but semantically divergent; no patch without canonicalization spec/hash-domain owner adjudication |
| 3 | shallow `sha256` wrappers | duplication exists but consolidation value negative-to-marginal; no patch |
| 4 | contractor fixture consolidation | already adjudicated non-actionable |
| 5 | scan-365/366 leaf candidates | superseded/conflicted; no revival |

No duplication-removal `.patch` is staged from this pass. This is an honest negative/triage result rather than a fabricated low-quality refactor candidate.
