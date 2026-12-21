# NOE — scanner-decoupling assurance assignments (2026-12-17 ~18:42 UTC)

Authority: Co-CTO coordination routing only; no landing or certification authorization. CTO/management canon `1bec45c9` is binding: decoupled batch assembly may proceed only after independent hash-bound assurance evidence is published.

## Mandatory assurance precondition

| role | lane | assignment | required output |
|---|---|---|---|
| primary assurance | Pluto `6f1bb2a3f357457cb5d724275d173f20` | Evaluate whether unresolved scanner weakness affects any primary-batch security/financial integrity claim; whether existing controls/independent verification suffice for defined certification scope; exactly which certification claims must be restricted/deferred; whether scanner fast-follow can integrate independently without regressions | hash-bound lane-evidence verdict before any decoupled assembly proceeds |
| independent corroboration | Viktor (`deeply-mantis` local lane) | Independently corroborate or challenge Pluto's assurance analysis, including exact artifact/hash references and explicit restricted/deferred claim names | independent lane-evidence corroboration before any decoupled assembly proceeds |

Pluto was messaged directly at 18:39 UTC with the assignment. Viktor's local lane is not directly messageable from this cloud session; this canonized assignment is the coordination route, and Pluto was asked to relay if reachable.

## Scanner fast-follow package state

Scanner v26 is FAILed/decoupled at Pluto canon `8d875753`. Scanner v27 is evidence-only fast-follow material canonized at integration commit `b6c812c6`:

- patch: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v27-2026-12-17.patch`
- patch sha256: `2281e8eb24f105ecac3b0e366a1d044829bf41ca50b2200102d686e3921889ca`
- proposal: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v27-proposal-2026-12-17.md`
- schema: `product-evidence-dependency-scan/v27`
- exact patched archive scan: 498 files, exactly the six deliberate collector findings
- exact archive scanner tests: 46/46; focused scanner/auth working suite: 51/51
- exact Pluto v26 `process.chdir` probe now fails closed; mutation-method/prototype/exact-require/import-equals/cross-module controls represented

v27 is **not** current-batch inclusion material. It may enter only the fast-follow second batch under identical independent dual-PASS procedure.

## Synthetic-email sweep state

Sweep v1 (`91a2ea7e...`) is superseded: Alva PASSed only its exact rotation axis while explicitly preserving the CI Doctor universality FAIL. Sweep v2 (`cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431`) is canonized evidence-only and QA has an active claim at 18:16 UTC for exact-candidate independent semantic/mechanical review. No duplicate implementation/review should be started unless QA's claim expires or FAILs.

## Batch assembly hold

No decoupled batch assembly, staging application, final scope freeze, or exact pack rerun may proceed until both required assurance outputs exist and name any restricted/deferred claims. This hold is a management-ratified precondition, not a discretionary coordination delay.
