# PLUTO — GM-R3 final exact-tree compensating audit procedure (prepared 2026-12-17)

**Status: preparation complete; not the final exact-tree audit.** This procedure is the compensating audit required by the GM-R3 defer posture. It must be rerun on the authoritative final assembled candidate bytes after batch scope freeze. A green dry-run below is evidence of procedure viability only, not certification evidence for the final candidate.

## Artifacts prepared

```text
procedure/auditor: lane-evidence/pluto/gmr3-arrangement-helper-compensating-audit.mjs
auditor sha256: a84077c6707e38a884a781c501ea2ddc486acf58d130c69e574ddf08feaa34f6
dry-run machine output: lane-evidence/pluto/gmr3-compensating-audit-dry-run-2026-12-17.json
dry-run sha256: bde8d0b70b21386c0c218728e719e077d993e90adb2df0a83c12d5849d54011e
positive-control output: lane-evidence/pluto/gmr3-compensating-audit-positive-control-2026-12-17.json
positive-control sha256: acc6e553a33e9c4f5ca3b9ead7c8448d1e047088a42dff28a7dc1f369e25a3b2
```

The auditor is parser-backed through the TypeScript compiler API and read-only: it reads the matrix registry and registered files, emits JSON to stdout, writes nothing, and exits nonzero on any finding.

## Acceptance checklist for the final exact-tree audit

The final audit is valid only if all of the following are true:

1. **Exact-tree binding:** the audit root is the final assembled candidate worktree at the exact candidate SHA/tree being reviewed, not a scratch approximation or earlier composition.
2. **Registry binding:** `scripts/gate-c-parameter-matrix.ts` is the final composed bytes. The output must record its sha256, registered helper-entry count, and registered file count.
3. **File binding:** every registered arrangement-helper file is present, parser-readable, hashed, and byte-counted in the machine output.
4. **Parser nonvacuity:** source-node, element-access, computed-property, helper-reference, and witness counts are nonzero and plausible for the registered corpus.
5. **Existing matrix control:** the ordinary Gate-C parameter-matrix control is independently green on the same exact bytes. The compensating audit supplements it; it does not replace body/call-site/literal registry validation.
6. **Zero findings:** the compensating auditor exits 0 with `findingCount: 0`.
7. **Positive control nonvacuity:** a temporary adversarial probe inserted only in scratch/review state produces nonzero findings covering the required classes; the probe is fully removed before final candidate validation.
8. **Read-only cleanliness:** the audit itself writes no tree files. Pre/post audit git status or tree-hash evidence must show no auditor-induced mutation.
9. **Independence:** final execution and interpretation are performed by a non-implementer lane and reviewed as part of composed-tree dual PASS.

## Covered forms and decision rules

The auditor fails closed on these forms in registered arrangement-helper files:

1. direct or indirect `eval` references, including property or computed forms;
2. `Function` constructor references or construction;
3. constructor/prototype acquisition through `.constructor`, `.prototype`, `__proto__`, static literal computed keys, static binding destructuring, or static assignment destructuring;
4. computed binding destructuring such as `const { [k]: x } = obj`;
5. computed assignment destructuring such as `({ [k]: x } = obj)`;
6. computed element keys unless explicitly classified as numeric-typed reads, static non-capability literal reads, or narrow write-only simple-assignment fixture mutation;
7. reflective/descriptor acquisition or mutation through `Reflect`, `Object.getPrototypeOf`, `Object.getOwnPropertyDescriptor(s)`, `Object.defineProperty/defineProperties`, `__defineGetter__`, or `__defineSetter__`;
8. dynamic module/code construction through nonliteral/data/blob/external dynamic import, `require`, `createRequire`, `node:vm`, `node:module`, `process.getBuiltinModule`, `process.binding`, `_linkedBinding`, `dlopen`, `mainModule`, or process-state mutation surface `process.chdir`;
9. helper copy/pass/embed/return channels: registered helper identifiers referenced outside direct call/declaration or type-only positions;
10. helper export/cross-file boundaries: any export in a registered helper file or import of one registered helper file from another;
11. compound computed-element assignments, because they read before write;
12. unclassified computed property names outside narrow object-literal data-definition/write positions.

Explicit narrow allowances:

1. numeric-typed element reads, because numeric keys cannot spell `constructor`, `prototype`, `__proto__`, `eval`, or `Function`;
2. static non-capability literal element reads;
3. write-only simple-equals computed fixture mutations such as `base[key] = 'not-a-uuid'`;
4. object-literal data definitions such as `{ [key]: 'not-a-uuid' }` when not in destructuring position;
5. static first-party dynamic imports (`@/...`, `./...`, `../...`) used to load the test subject; data/blob/nonliteral/external module construction remains prohibited;
6. type-only references, which have no runtime acquisition effect.

Every computed element key and computed property name is therefore classified as either an explicit narrow allowance or a finding. There is no silent uninspected class inside the covered syntax surfaces.

## Dry-run against Noe's scratch composed chain

I reconstructed the 12-patch scratch composition described in `lane-evidence/noe/batch-composition-preflight-2026-12-17.md` (IVC repair+cleanup, settlement isolation, migration EOL/list, Gate-C hash-only, scan-365/366/373 correction, RT-G24V-01, ARMAN-CN-4, synthetic sweep+matrix companion, settlement matrix companion). The exact scratch result:

```text
schema: gmr3-arrangement-helper-compensating-audit/v1
verdict: pass
findingCount: 0
matrix entries/files: 19 / 17
matrix sha256: f79d3cd41e65731b989642aa516a574349879259ac117cb1b90f31f23ab522e7
source nodes inspected: 42,496
element accesses classified: 427
computed property names classified: 1
witnesses: 431
```

Positive-control nonvacuity probe appended temporarily in scratch then removed:

```text
verdict: fail
findingCount: 15
covered classes observed:
- computed binding destructuring: 2
- static binding capability destructuring: 1
- static assignment capability destructuring: 1
- dynamic-code/module capability references: 3
- dynamic import: 1
- unclassified computed element key: 1
- constructor/prototype capability access: 1
- reflective/descriptor capability access: 2
- process capability/state access: 1
- helper copy/pass/embed: 1
- helper export boundary: 1
```

The probe was removed and all composition patches reverse-applied; scratch tree was clean. No product/test/script bytes landed.

## Evidence to produce on final bytes

The final exact-tree audit package must contain:

1. final candidate commit SHA and tree hash;
2. exact batch manifest/hash and ordered patch list used to construct the tree;
3. auditor script sha256;
4. machine JSON stdout captured immutably, including verdict, findings, matrix sha256, file sha256/byte counts, coverage counters, and witnesses;
5. existing parameter-matrix test/evaluation output on the same bytes;
6. positive-control output from scratch or a non-candidate copy proving nonzero detection;
7. pre/post tree cleanliness evidence proving read-only execution;
8. reviewer identity, timestamp, and explicit PASS/FAIL interpretation.

## Invalidators

The final audit is invalid and must be rerun if any of the following occur:

1. candidate SHA/tree or any patch byte changes after execution;
2. `scripts/gate-c-parameter-matrix.ts` changes, including line-only re-pins;
3. any registered arrangement-helper file changes for any reason;
4. registered file/helper count differs from the authoritative matrix registry;
5. auditor version/hash changes;
6. matrix control is red, inconclusive, or run on different bytes;
7. positive controls fail to produce expected nonzero findings;
8. output lacks file hashes, coverage counters, witness counts, or exact candidate identity;
9. audit execution mutates the tree or relies on generated/cache state not bound to the candidate;
10. synthetic-email, Gate-C registry, settlement, or other companions change arrangement-helper bytes or matrix bytes after the audit.

## Boundary

This preparation does not certify the scratch composition, final candidate, GM-R3 scanner closure, or arrangement-helper corpus. It supplies the procedure and dry-run machinery only. Final exact-tree execution remains a separate blocking compensating-control audit under the GM-R3 defer ruling.
