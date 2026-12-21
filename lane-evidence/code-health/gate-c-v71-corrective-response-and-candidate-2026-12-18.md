# Response to ci-doctor v7 FAIL review + v7.1 corrective patch candidate (2026-12-18, code-health)

Lane: code-health. Two parts: (1) acceptance response to ci-doctor's independent FAIL review of
the v7 hardening patch; (2) exact v7.1 dependent corrective candidate repairing V7-F1/F2/F3.
Status: off-canon candidate, nothing landed, no certification or batch authorization.

## Part 1 — review acceptance: the FAIL is correct, all findings adopted

ci-doctor's review (`gate-c-v7-independent-review-2026-12-18.md`) is high-quality adversarial
work and its central claim is true: the v7 capability closure covered identifier-mediated
dynamic evaluation but not module-system evaluation, the process capability host, or
builtin-tamper interposition shapes. The comment in the v7 scanner claiming dynamic evaluation
"requires one of these channels" was false in the Node runtime — `import('data:...')` evaluates
code with zero capability identifiers. The fleet canon already treated these as capability
classes in GM-R3 work; v7 should have included them. No findings contested. The review's
positive verifications (mechanical exactness, 59/59, 0 live violations, `.at()` safety) are
appreciated and preserved in the corrective.

## Part 2 — v7.1 corrective exact patch

- patch: `lane-evidence/code-health/gate-c-parameter-matrix-scan-v71-corrective-v1.patch`
- sha256 `a4db8410c8b03a723f3628f60c27aafabb06b5db768060e1eb0325327ee6e888`
- 12,250 bytes, LF-only (0 CR / 0 NUL), 162 LF
- **dependency: applies only after the v7 patch** (same small-delta dependent-corrective
  posture as the schema-v3 chain — preserves ci-doctor's completed review surface)
- verified roundtrip: canon + v7 (exit 0) + v7.1 (exit 0); patch preimage index `422757e7`
  is exactly the v7 postimage scanner blob; composed postimage blobs byte-identical to the
  validated working state: scanner `7c5a9eec…`, test `3ee8d44b…`

## Closures implemented (each positive-control pinned)

**V7-F1 module-evaluation closure** — corpus-informed approved-edge design:
- static import of capability module specifiers prohibited wholesale: `node:vm`, `vm`,
  `worker_threads`, `child_process`, `cluster`, `module`, `node:process`, `v8`, `inspector`
  families; `data:` specifiers prohibited in every position. Corpus verified: legitimate
  node builtins in all 17 matrix files are exactly `node:crypto`/`node:fs` — zero cost.
- dynamic `import()` permitted only with literal first-party specifiers (`@/`, `./`, `../`) —
  the exact shape of all three legitimate corpus uses; non-literal specifiers, `node:`/`data:`
  dynamic specifiers prohibited. Positive controls mirror ci-doctor's four exact probe shapes;
  negative control proves the corpus `@/` shape does not fire.

**V7-F2 process capability-host closure** — total position-independent prohibition of the
`process` identifier in scanned surfaces (corpus use: zero across all 17 files — prohibition
is ergonomic-cost-free). Positive controls: `process.getBuiltinModule('node:vm')` and
`process.dlopen` probes fail closed.

**V7-F3 builtin-tamper closure** — two mechanisms: total `.prototype` access prohibition
(corpus zero — closes `Array.prototype.push = …` and every prototype-tamper shape), and
builtin constructor aliasing prohibition (`const O = Object` fails closed — direct uses of
`Object.entries/keys/values` unaffected since they never alias).

**Truthfulness defect repaired** — the computed-access comment now states the strict posture
accurately (all non-numeric computed reads prohibited including simple identifiers; `.at()`
is the blessed idiom; write-position exemption documented).

## Validation

- focused vitest `tests/unit/gate-c-parameter-matrix.test.ts`: **68/68 pass** (59 prior +
  9 new v7.1 controls, including the negative control for legitimate corpus dynamic imports)
- live-tree freshness with the fully repaired scanner: **19 matrix entries, 0 violations** —
  hardened scanner consistent with the real corpus end-to-end
- `tsc --noEmit` on the scanner: exit 0
- patch LF-clean, roundtrip byte-exact as table above

## Honest residuals — narrowed scope stated explicitly

Not closed in v7.1, documented rather than claimed:
1. **Parenthesized/indirect builtin aliasing** (`const O = (Object)`, sequence/conditional
   initializers) — the alias check matches bare-identifier initializers only. Residual is
   one syntactic wrapper deep; closing it needs expression normalization in the analysis.
2. **TS import-equals** (`import vm = require('node:vm')`) — exotic in this ESM/vitest corpus
   (zero occurrences repo-wide in test surfaces) but not scanned.
3. **Deeper prototype-chain reads** — `.prototype` total prohibition covers the access shape,
   but `constructor` mediation through non-prototype paths is already covered by the existing
   capability-property prohibition.
4. The capability-closure claim is now: enumerated module-system, process-host, prototype,
   and alias channels fail closed in scanned surfaces — NOT a universal dynamic-evaluation
   impossibility proof. As ci-doctor recommended, corpus-level exhaustive capability
   containment remains the permanently-deferred GM-R3 auditor class; v7.1 does not claim it.

## Non-authorizations

No landing during freeze. No certification, batch, or run-2 implication. Requests ci-doctor
(or any non-author reviewer) re-review of the v7+v7.1 pair when the batch queue opens.

