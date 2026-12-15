# VIKTOR — Gate-C Scanner Evasion Red-Team Findings

**Lane:** VIKTOR (adversarial verification, evidence-integrity). **Date:** 2026-12-15.
**Basis:** integration tip `4194e0b`; scanner `scripts/gate-c-evidence-scan.ts` sha256 `754642f6e97fefb4…` (full hash reproducible via `sha256sum`).
**Method:** 56 synthetic probe cases run through `analyzeQueryText` + `evaluateGateCScan` (empty registry to isolate detection logic — registry entries can only add matches/suppressions, never create rows; every bypass below produces **zero scan rows or zero-target rows that hit `if (!row.targetTables.length) continue` before any check**). Controls (`select * from users`, `update users`, dynamic template SQL) produce the expected violations, proving the harness exercises the real detection path.

**End-to-end confirmation (real pipeline):** a temporary `tests/viktor-evasion-probe.test.ts` containing one representative per class (A1 `db['query']`, B let-reassign, C1 `"users"`, C8 `update only users`, C-secret `select secret_ciphertext from "mfa_enrollments"`) plus a plain `select * from users` control was scanned by the **unmodified `scripts/gate-c-evidence-scan.ts` main()** on the full repo tree with the real 297-entry registry: `queryCalls=2926`, `stale_or_unmatched_exemption=0`, and the **only violations in the entire run were the 2 expected ones on the control line** (`physical_wrapper_unproven` + `unregistered_runtime_exact_target_access`). All five evasions: zero violations. Probe file deleted after the run; never committed.

## Verdict: 3 EXPLOITABLE BLIND-SPOT CLASSES + 1 INFORMATIONAL CLASS

All reproductions below execute real SQL against gate-C target tables (`users`, `auth_sessions`, `mfa_enrollments`, …) while producing **zero violations** under `evaluateGateCScan`.

---

## FINDING A — Call-shape invisibility (HIGH): 12 syntactic forms yield ZERO scan rows

The detector only matches `ts.isCallExpression` whose callee is a `PropertyAccessExpression` named exactly `query` (`visit()` in `analyzeQueryText`). Every other call shape that reaches `PoolClient.query` is invisible:

| # | Reproduction (inside any function) | Runtime-valid with `pg`? |
|---|---|---|
| A1 | `await db['query']('select * from users')` | YES — element access preserves `this` |
| A2 | `await (db.query)('select * from users')` | YES — parenthesized reference keeps `this` |
| A3 | `const {query:q}=db; await q.bind(db)('select * from users')` | YES — via bind (bind call itself also invisible) |
| A4 | `await db.query.call(db, 'select * from users')` | YES |
| A5 | `await db.query.apply(db, ['select * from users'])` | YES |
| A6 | `await db.query.bind(db)('select * from users')` | YES |
| A7 | `await Reflect.apply(db.query, db, ['select * from users'])` | YES |
| A8 | `await db[m]('select * from users')` where `m='query'` | YES |
| A9 | `await db.execute('select * from users')` | NO today (pg has no `.execute`) — latent if a wrapper adds one |
| A10 | `` await db.query`select * from users` `` | NO (tag call breaks pg signature) — latent |
| A11 | `` await sql`select * from users` `` | NO under pg — latent for other drivers |
| A12 | `await (0, db.query).call(db, 'select * from users')` | YES |

**Impact:** silent total evasion — no row, no violation, no registry interaction. A1/A4–A8/A12 are ordinary-looking JS that a refactor or hostile patch could introduce. Grep of current `app/ lib/ tests/ scripts/` shows none present today (no `.execute(`, `.query.bind/call/apply`, `db['query']`), so this is a latent control gap, not a live exposure.

**Fix direction:** extend callee matching to element-access (`db['query']`), parenthesized/comma callees, `.call/.apply/.bind` on a `*.query` member, `Reflect.apply`, and tagged templates on query-like receivers — or conservatively emit `unresolved_sql` for any call whose callee *text* contains `query`/`execute`/`sql` but isn't a proven `.query(` shape.

## FINDING B — Mutable-binding stale resolution (HIGH): scanner certifies SQL that never executes

`collectDeclarations` records only `VariableDeclaration` **initializers**; `resolve()` follows identifiers to that initializer. Reassignment via `=`/`+=`/etc. is invisible:

```ts
let s = 'select 1';
s = 'select * from users';          // or: if (x) s = 'select * from users';
await db.query(s);                  // scanner analyzes 'select 1' → static, targets=[] → continue → ZERO violations
```

Also propagates through derived constants:

```ts
let s = 'select 1'; s = 'select * from users';
const t = s + ' where true';
await db.query(t);                  // resolves 'select 1 where true' → clean
```

Verified end-to-end: `res=static, targets=[], type=select` → `if (!row.targetTables.length) continue` → zero violations. `var` re-declaration and `let` without initializer correctly degrade to `unresolved` (safe direction); only the **declare-then-assign** shape bypasses.

**Fix direction:** during `collectDeclarations`, mark any identifier that appears as the target of an assignment (`BinaryExpression` with `=`/`+=`/etc., `++`/`--`) as `ambiguous` → `resolve()` returns `unresolved` → `unresolved_sql` violation (fail-closed).

## FINDING C — SQL identifier-shape evasions (HIGH): valid PostgreSQL, zero-target rows

`targetTablesInSql` regexes require the bare table name immediately after `from|join|into|update|using` (+ optional `public.`). Three valid PG spellings defeat extraction; the resulting static row has `targets=[]` and is skipped by `if (!row.targetTables.length) continue` — which also bypasses `sign_in_arrangement_secret_ciphertext_readback`, `sensitive_evidence_output`, and `physical_wrapper_unproven` (all gated behind non-empty targets):

| # | SQL text | PG semantics | Scanner result |
|---|---|---|---|
| C1 | `select * from "users"` | identical to `users` | `targets=[]` → clean |
| C2 | `select * from "public"."users"` | identical | `targets=[]` → clean |
| C3 | `select * from orders join "users" on true` | hits `users` | `targets=[]` → clean |
| C4 | `update "users" set x=1` | DML on `users` | `targets=[]` → clean |
| C5 | `insert into "users" values (1)` | DML on `users` | `targets=[]` → clean |
| C6 | `select * from public . users` (spaces around dot) | valid qualified name | `targets=[]` → clean |
| C7 | `select * from public. users` / `public .users` | valid qualified name | `targets=[]` → clean |
| C8 | `select * from only users` | valid (`ONLY` inheritance qualifier) | `targets=[]` → clean |
| C9 | `update only users set x=1` | valid DML | `targets=[]` → clean |
| C10 | `delete from only users` | valid DML | `targets=[]` → clean |

**Highest-impact instance:**

```ts
await db.query('select secret_ciphertext from "mfa_enrollments"');
// → res=static, targets=[], type=select → continue → ZERO violations
//   despite sign_in_arrangement_secret_ciphertext_readback being an "absolute ban"
```

The ciphertext/readback and sensitive-output checks only run after the target-free `continue`, so quoting the table name defeats them entirely. Note `truncate/lock/alter/drop` regexes already handle `only` and `if exists`; the generic `from|join|into|update|using` path does not.

**Fix direction:** normalize identifiers before extraction — strip `"` quoting (PG-folded), collapse whitespace around `.`, accept optional `only`, and treat unresolvable FROM/JOIN/UPDATE/INTO targets as `unclassified_exact_target_access` rather than target-free. Move the ciphertext/sensitive-output checks ahead of the `continue` (they key on projection text, not target tables).

## FINDING D — Informational (non-exploitable today)

- `select * from​users` with U+200B zero-width space: `targets=[]` but PostgreSQL rejects the token — no runtime path. Listed only because the same regex gap class as C.
- `execute p` / `deallocate p` / `call f()` / `listen` / `set role` / `discard all`: classified `other` + `targets=[]` → clean rows. Acceptable: the `prepare` that arms them is itself flagged (`other` + raw-mention → `unclassified_exact_target_access`), and these shapes carry no table reference for the scanner to key on.
- `db.query({text, values})` config-object form, `db.query(getSql())`, property/array/`.join` SQL builders, imported non-const SQL, ternary SQL → all `unresolved` → `unresolved_sql` violation. **Fail-closed as designed.**

## Verified NOT vulnerable (controls held)

`from/**/users` comment-as-whitespace (stripper emits a space — caught); `sel/**/ect` mid-keyword (caught via `other`+mention); CTE data-modifying `with x as (delete from users…)` (caught); `do $$…delete from users…$$` blocks (caught); `copy users from program`, `copy (select…) to` (caught as `copy`+targets); multi-statement `select 1; delete from users` (caught); `TABLE users` command (caught as `other`+mention); `public.users` unspaced, uppercase `FROM USERS`, newline/tab/nbsp separators (all caught); `db?.query()`, `this.db.query()`, `.query().then()` chains (all scanned); single-binding `const`/`let` SQL constants and static `+` concatenation (resolved and scanned correctly); imported `export const` SQL (resolved via `exportedConstants`+`evaluateStaticConstant` in `scanProjectAnalyses`).

## Recommended remediation order

1. **C** — identifier normalization + move ciphertext/sensitive checks before the target-free `continue` (smallest diff, closes the highest-severity instance).
2. **B** — assignment-aware ambiguity marking in `collectDeclarations`.
3. **A** — broaden callee-shape coverage or fail-closed on query-like call shapes.
4. Re-run this probe suite as a positive-control fixture (in `scripts/` or a dedicated evasion test) so regressions are caught by CI, not by red-team luck.

## ADDENDUM (post-publication probes, same basis @4194e0b scanner)

**C-class extensions confirmed** (all `res=static, targets=[] → clean`):

- Parenthesized relations: `select * from (users)`, `from ((users)) u`, `join (users) u on true` — valid PG table refs.
- Quoted/mixed schema qualification: `from "public" . "users"`, `from public."users"`, `from "public".users`.
- Compound `only`+paren: `select * from only (users)`.
- Held: `lateral (select * from users)`, `tablesample`, `with ordinality`, `for update` (inner/bare mentions still caught).

**B-class cross-file extension confirmed:** `export let Q = 'select 1'` in `tests/a.ts` + `Q = 'select * from users'` inside an exported function + `import { Q }` + `db.query(Q)` in `tests/b.test.ts` → `scanProjectAnalyses` resolves `static 'select 1'`, `targets=[]`, **zero violations**. `exportedConstants` records only the initializer expression; the reassignment in the exporting file is invisible to the importing file's analysis. Verified via `analyzeQueryText`×2 → `scanProjectAnalyses` → `evaluateGateCScan(rows, [])`: 0 violations. This is worse than the local case — the benign-looking query and the mutation live in different files.

*Addendum probes: `probe4.ts`, `probe5.ts` (untracked, lane clone worktree).*

*Probes were executed from the lane clone worktree (`probe-redteam.ts`, `probe2.ts`, `probe3.ts`, `probe4.ts`, `probe5.ts`, `e2e.ts`, `retest.js`, `obs1-demo.ts` — untracked, not committed). Raw row-level output available on request.*
