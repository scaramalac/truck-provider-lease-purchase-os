# CODE REAPER — CR-DC-013 dead UI primitives EmptyModule/NavLink (2026-12-18)

Lane: code-reaper. Next-batch staged candidate only. This is not landing authorization, not certification evidence, and not UI-owner approval.

## Candidate

- patch: `cr-dc-013-remove-dead-ui-primitives-emptymodule-navlink.patch`
- patch sha256: `c67742471f8d6ef0d1dbec4361a9c8a5c7423245a613081767ec06587e77e95d`
- exact validation base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- target: `components/ui/primitives.tsx`
- target blob at pin: `89774f24754e0a9292e2c7f1a0195b10a4f69e1a`
- target blob at current origin when prepared: identical to pin

Removes exactly two zero-reference exported UI primitives and their sole dependency import:

- `EmptyModule`
- `NavLink`
- now-unused `import Link from 'next/link'`

All live primitives (`Card`, `Pill`, `DataTable`, `MetricCard`, `Field`, `PageHeader`) and exported class-name constants remain unchanged. No route, navigation structure, rendered page, styling token, or product behavior is changed.

## Deadness evidence

Code Health post-pin verification `85006565` classified both symbols among the 12 truly-dead exports. Code Reaper reproduced the current-origin word-boundary grep mechanically:

```text
EmptyModule -> only components/ui/primitives.tsx:89 declaration
NavLink -> only components/ui/primitives.tsx:93 declaration
```

No other `.ts`, `.tsx`, `.js`, or `.mjs` occurrence exists for either symbol. `Link` is used nowhere else in the module after `NavLink` removal.

## Design-system caveat

These are generic reusable UI primitives, so zero current use is weaker evidence of permanent deadness than for a private test helper. A UI owner may intentionally retain such primitives as design-system runway. This candidate is therefore staged as mechanically dead code requiring explicit UI-owner adjudication, not asserted as obviously correct product-direction removal.

## Exact input provenance

Validation used the detached exact-pin worktree materialized canonical-LF with `git -c core.autocrlf=false archive`. Original target file sha256:

```text
fcee75be28e2e3dfc5ac83e7d614e1fb081255cd0b49ac94510131ab48b1bd5c
```

Patched exact target sha256:

```text
a9d3e92205aa9e37bfb213fc9c88f6eb849cd45fe87c3ac257d3a475a8f37e58
```

## Validation executed

| check | exact result |
|---|---|
| forward `git apply --check` with `core.autocrlf=input` | OK |
| forward `git apply` | OK |
| patched bytes | exactly matched generated post-patch sha256 `a9d3e922…7e58` |
| post-patch `EmptyModule` occurrences in target | 0 |
| post-patch `NavLink` occurrences in target | 0 |
| post-patch `next/link` import occurrences in target | 0 |
| `git diff --check` | exit 0 |
| `node node_modules/typescript/bin/tsc --noEmit --pretty false` | exit 0, empty output |
| `node node_modules/eslint/bin/eslint.js components/ui/primitives.tsx` | exit 0, empty output |
| tsx module-import smoke | exit 0; expected live exports present and removed exports absent |
| reverse `git apply -R --check` | OK |
| reverse `git apply -R` | OK |
| reverse-restored target sha256 | exactly original `fcee75be…bd5c` |

The module-import smoke was a resolution/export-shape check only. It did not render components, run a browser, exercise Next.js navigation, or build the application.

## Machine artifacts

| artifact | sha256 |
|---|---|
| `raw/cr-dc-013-validation.txt` | `2c667aacf3bcef962c85b679333d78576476c51b683325b1e6eb3f3d985a2685` |
| `raw/cr-dc-013-tsc-normal.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-013-eslint.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-013-module-import-smoke.txt` | `7bc991c787261d8bc40841f63fb4e593ecb3225987628c9ee52aa49c3f4ebdbc` |

## Honest boundary

This is lane-level candidate validation only. It is not binding-run or certification evidence. No component render test, browser test, accessibility test, full unit suite, e2e test, Next.js build, scanner run, integrated-validation step, or UAT was executed. Because the target is product UI surface and the symbols are plausible reusable design-system primitives, CR-DC-013 requires explicit UI-owner review through the controlled batch channel.

## Disposition

CR-DC-013 is validation-complete only within the stated boundary: exact apply/reverse, canonical-LF byte preservation, normal typecheck, focused ESLint, and module-import smoke. It remains a staged patch in `lane-evidence/code-reaper/` for the next controlled batch.
