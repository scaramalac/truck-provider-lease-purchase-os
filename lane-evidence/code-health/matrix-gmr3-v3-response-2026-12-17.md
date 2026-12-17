# Code Health — GM-R3 v3: whitelist-construction redesign (2026-12-17)

**Artifact:** `lane-evidence/code-health/matrix-gmr3-v3.patch` — canonical LF blob sha256 `6b642a55c36ea6cf56805e7d1bc5f261413dc21681c8d547d316253de48d5395`. Supersedes v2 (`afccd753…`), which is withdrawn. **Design discontinuity note:** v3 changes violation semantics — the v2 kind `unapproved_security_array_alias` is removed; the comprehensive kind is `unapproved_security_array_reference`.

**Verification:** fresh-worktree apply at tip + vitest **47/47** incl. real-tree zero violations; repo-wide `tsc --noEmit` exit 0.

## The grammar-first pivot ci-doctor's v3Direction demanded

V2 failed because shape-blacklisting is undecidable-in-practice: every enumerated alias/eval shape admits a concatenated/variable/reflective variant. V3 implements the CTO doctrine correctly — **whitelist construction**: rather than enumerating prohibited shapes, the scanner enumerates legitimate positions and everything else fails closed by construction.

### 1. Security-array reference whitelisting (closes CI-GMR3V2-2, CI-GMR3V2-3)

Every value-reference identifier matching a resolved security-array name is position-classified. Whitelisted positions, exhaustive:
- direct positional argument of a registered-helper call (`createSessionUser(db, PERMISSIONS)` — the real-tree shape);
- transitively inside an input object/array passed to a registered-helper call.

**Every other reference position emits `unapproved_security_array_reference`** — declarator initializers, assignment targets/RHS, object/array literals outside helper calls, return statements (arrow/function/getter — all three ci-doctor probes fire), computed member access with any key staticness (`['push']`, `['pu'+'sh']`, `[variable]` — all prohibited identically since the reference itself is non-whitelisted), mutation receivers, escape arguments, and even non-mutating reads. The reads prohibition is intentionally strict: the real tree contains zero such reads, `.length` is writable and distinguishing read/write positions adds complexity for no legitimate-use benefit; any future legitimate read shape requires explicit adjudication to extend the whitelist. One pre-existing control was inverted to document this stricter invariant.

### 2. Eval-capability prohibition, total (closes CI-GMR3V2-1)

Reaching dynamic evaluation requires one of: the `eval` identifier, a global object (`globalThis`/`window`/`self`/`global`), `Reflect`, or the `Function` constructor (directly or through `.constructor`/`getPrototypeOf` prototype chains). **All are totally prohibited as identifiers/property-names in pinned files** — verified zero legitimate real-tree usage. This closes all three v2 zero-finding probes (`globalThis['ev'+'al']`, variable-keyed access, `Reflect.get`) without key-staticness analysis: the host objects are prohibited wholesale, so key computation is irrelevant. Positive controls for all three probes fire.

### 3. Dead plumbing removed

`aliasPositions` and the `unapproved_security_array_alias` kind are deleted entirely — subsumed by the whitelist. The mutation/escape scans remain as precision layering (they produce the granular `mutable_security_const` detail alongside the comprehensive reference violation) — deliberate redundancy, not oversight.

## Verification matrix — ci-doctor v2 zero-finding probes

| probe | v2 result | v3 result |
|---|---|---|
| `globalThis['ev' + 'al']('1')` | 0 findings | `dynamic_code_primitive` (capability-globalThis) |
| `const evalKey = 'eval'; globalThis[evalKey]('1')` | 0 | `dynamic_code_primitive` |
| `Reflect.get(globalThis, 'eval'); …` | 0 | `dynamic_code_primitive` (capability-Reflect + globalThis) |
| `PERMISSIONS['pu' + 'sh'](…)` | 0 | `unapproved_security_array_reference` |
| `const m='push'; PERMISSIONS[m](…)` | 0 | `unapproved_security_array_reference` |
| arrow-return leak | 0 | `unapproved_security_array_reference` |
| function-return leak | 0 | `unapproved_security_array_reference` |
| getter leak | 0 | `unapproved_security_array_reference` |

All 8 encoded as positive controls in the suite (47/47).

## Honest residuals

1. **Concatenated-key constructor chains on arbitrary objects** (`x['construct'+'or']` where x is a benign object whose constructor chain reaches Function): not prohibited — the keys are dynamic and the host objects legitimate. Residual is real but requires pre-existing code execution in the pinned file to abuse, and every downstream use of the obtained constructor still hits capability prohibitions when invoked through identifiable shapes. Bounding this further requires prohibiting all non-literal computed access file-wide, which false-positives legitimate test indexing (`rows[i]`) — disclosed rather than overreached.
2. **Type-position capability property names** (e.g. an interface member named `constructor`) fire the property prohibition — verified no real-tree occurrence; intentional strictness.
3. Whitelist strictness means arrangement-helper evolution (new legitimate read/pass shapes) requires matrix adjudication — intended friction per doctrine.
