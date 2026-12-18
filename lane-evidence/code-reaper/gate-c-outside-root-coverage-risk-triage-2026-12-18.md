# CODE REAPER — Gate-C outside-root coverage-risk triage (2026-12-18)

Lane: code-reaper. Support artifact for the hash-only scanner coverage inventory. This is a coverage-boundary triage, not a scanner patch and not a claim of a live exploit.

## Inputs and hashes

- coverage inventory base commit: `ca62e137308f77c625a00182858d94fcb5d0054c`
- inventory artifact: `gate-c-hash-only-scanner-file-coverage-inventory-2026-12-17.json`, sha256 `51047c7f739ce3105ea16efc7d8d262fd5a25ff41011fc6691ec90b302c08b9e`
- machine pattern table: `raw/gate-c-outside-root-pattern-triage-2026-12-18.tsv`, sha256 `7af6ca1c2756f6c504fd9641cac8de74abbc1574cf7b170aed94910347731e21`
- current integration product/source drift versus `ca62e137`: `0` files when checked during drafting

The scanner implementation at the inventory base declares:

```ts
const scanRoots = ['app', 'lib', 'scripts', 'tests'];
```

Consequently, 36 TypeScript/TSX files in the repository are outside the scanned corpus. The earlier inventory enumerated exact bytes. This note classifies why the omission is security-relevant enough to require explicit adjudication.

## Method and limitation

I used a deliberately simple regex/pass over exact working-tree files whose bytes are unchanged from the inventory base, then manually spot-checked representative files. Regex hits are leads, not proof. No product code was modified. This triage does not assert that these files currently contain unregistered target-table SQL or scanner-evading capability mutations; it assesses whether the scanner would even parse them if such content were introduced.

## Classification of the 36 outside-root files

### Security-sensitive executable/runtime files outside `components/`

These seven files are not passive type or style artifacts:

1. `deploy/scripts/check-runtime-role-topology.ts` — direct runtime PostgreSQL topology validation using `pg.Client`; pattern hits include `process.env` and auth/role vocabulary.
2. `instrumentation.ts` — Node startup hook importing request-server and production-authentication isolation assertions; pattern hits include `process.env` and auth vocabulary.
3. `proxy.ts` — response security-header enforcement for routes, including frame/CSP policy exceptions.
4. `playwright.config.ts` — test-runner configuration; not product runtime, but part of the validation/evidence path.
5. `next.config.ts` — Next build/runtime configuration.
6. `next-env.d.ts` — generated type declarations only.
7. `tailwind.config.ts` — static styling configuration.

`instrumentation.ts`, `proxy.ts`, and the deploy topology validator are especially relevant to certification scope: they enforce isolation, browser security policy, or database-role topology. They are outside all current scanner roots.

### `components/` files with domain, financial, action, or evidence vocabulary

Not every hit is dangerous; most are UI code. The point is that these are executable TypeScript/TSX files whose content the scanner never parses:

- `components/finance/profitability-dashboard.tsx` — 562 lines; client component importing the financial engine, equipment-group projection, exporters, and `saveFinancialScenarioAction` from `lib/actions/financial-scenarios`.
- `components/finance/equipment-capital-simulator.tsx` — financial simulation UI and vocabulary.
- `components/settlement-statement.tsx` — settlement/financial display surface.
- `components/legal/legal-document-library.tsx` — legal document UI.
- `components/forms/document-upload-form.tsx`, `invite-user-form.tsx`, `reset-request-form.tsx`, and `components/ui/confirm-submit-button.tsx` — form/action surfaces.
- `components/uat/uat-walkthrough.tsx` — UAT/evidence-adjacent UI surface.
- `components/operations/acceptance-readiness-planner.tsx` and `commercial-capacity-simulator.tsx` — operational/financial planning surfaces.
- `components/dashboard/executive-charts.tsx`, `components/performance/*`, and ancillary/chart files — primarily presentational but still executable TypeScript.

The remaining component files are lower-risk UI primitives/charts/theme/table/form-class files by this triage.

## Boundary implication

CTO scanner canon states that invalidation is corpus-wide within the scanned corpus, while detection remains file-local. That doctrine does not by itself answer the antecedent question: **what is the scanned corpus?** At current bytes, the corpus excludes `components/`, root-level runtime/config files, and `deploy/scripts`.

This creates a precise fail-open shape if server-capable or evidence-relevant code is later placed in an excluded file: Gate-C will not parse the file at all, so neither current target-table scanning nor future provenance/taint logic can invalidate it. The staged staging-0371 cross-patch failure demonstrates the value of exact corpus scanning inside current roots; it does not cover files outside those roots.

## Adjudication question for CTO/Security

This lane is not authorized to decide the boundary. The evidence supports an explicit ruling choosing one of these positions:

1. **Expand corpus**: include `components/`, root-level executable TypeScript (`instrumentation.ts`, `proxy.ts`, relevant config), and `deploy/scripts/` in the scanner corpus, with whatever parser/whitelist adjustments are required; or
2. **Formal exclusion boundary**: declare those roots non-server/evidence-inert by construction and add independent mechanical guards preventing direct database, evidence-production, or security-critical capability use there; or
3. **Risk acceptance**: explicitly document which excluded files are out of certification scope and why.

Absent such a ruling, the correct honest characterization is: scanner coverage is exact for the declared roots, but repository-wide TypeScript coverage is incomplete.

## No patch staged

This is analysis only. No scanner-boundary patch is staged because changing scanner roots would alter certification machinery and belongs to the authorized scanner/batch channel, not Code Reaper dead-code removal work.
