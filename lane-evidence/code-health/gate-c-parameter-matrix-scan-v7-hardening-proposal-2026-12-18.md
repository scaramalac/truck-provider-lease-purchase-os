# Gate-C parameter-matrix scanner v7 hardening — exact patch candidate (2026-12-18, code-health)

Lane: code-health. Mission item 1 (scan-hardening backlog) deliverable.
Status: **exact off-canon patch candidate for the post-freeze validation-infrastructure
batch; nothing landed; no certification or run-2 implication.** Same governance posture
as the ci-doctor candidate queue.

## Origin and scope

This hardening body accumulated in the lane working tree through the GM-R adversarial-review
era as responses to ci-doctor escape-hatch probes. It is now complete, green, and frozen —
published here as an exact candidate rather than left as uncommitted working-tree state.
Scanner grows 548 to 761 lines; 33 new positive-control tests pin every closure.

## Exact artifacts

- patch: `lane-evidence/code-health/gate-c-parameter-matrix-scan-v7-hardening-v1.patch`
- sha256 `2e6e7907f326ec2caac06e9dfc77f219ffc5fcdb2dda3e3f541f8372b0df5b9f`
- bytes 43,849 — LF-only (0 CR / 0 NUL), generated via `git diff` round-trip normalization
- base canon position: `2591e807` (current tip at publication); touched files unchanged
  since well before pin — zero drift risk

Touched files exactly:

| file | postimage blob |
|---|---|
| `scripts/gate-c-parameter-matrix-scan.ts` | `422757e7fb93d791d60d5d74db7593380daa9118` |
| `tests/unit/gate-c-parameter-matrix.test.ts` | `3f5525ef8aba7cc760a798ec75379d43ac310986` |
| `tests/unit/admin-optimistic-concurrency.test.ts` | `c1898b33cad70b4b7fc4479669a7b053de7850db` |

## Semantic delta canon to v7

The canon scanner enforces the registered matrix: body-hash pinning, approved call-site
positions, permission/role/email-domain literal whitelists, basic dynamic-code prohibition.
v7 adds capability-closure hardening in four classes, each pinned by positive controls:

1. **Total capability-identifier prohibition** — `eval`, `globalThis`, `window`, `self`,
   `global`, `Reflect`, `Function` prohibited in every syntactic position in scanned
   surfaces. Rationale (in scanner comments, verified against the real tree): reaching
   dynamic evaluation requires one of these channels; none has any legitimate use in
   pinned arrangement surfaces; total prohibition is scope-invariant and needs no dataflow.
2. **Capability-property enumeration prohibition** — prototype-chain constructor
   enumeration primitives prohibited because they exist in adversarial code for exactly
   one reason: runtime-deriving capability names with zero literal surface
   (`getOwnPropertyNames([])` yields `constructor`). `Object.entries/keys/values` remain
   legitimate — own-enumerable-key reads cannot expose inherited capability properties.
3. **Alias/mutation-channel closure, scope-invariant** — eval-capability aliasing,
   property-eval aliasing, assignment-alias and object-property mutation channels,
   shorthand/computed constructions, inner-shadow alias constructions. Positive controls
   cover ci-doctor's probed variants individually.
4. **Template-synthesis analysis** — concatenated computed capability keys constructed
   through template substitution fail closed via static template-part analysis.

### Test-surface accommodation (honest cost disclosure)

`tests/unit/admin-optimistic-concurrency.test.ts` migrates `attempts[winnerIndex]`-style
computed element reads to `attempts.at(...)`. Reason: the strict whitelist treats computed
element reads outside approved input positions as unverifiable channels in scanned surfaces.
`.at()` is the blessed semantically-identical read idiom. **This is a coercive strictness
posture and a real ergonomic cost** — batch reviewers should consciously accept it, and if
the posture is rejected the scanner accommodation can be re-scoped without affecting the
capability closures (classes 1-3 independent of the computed-read rule).

## Machine validation

1. Patch application at current canon tip in disposable worktree: exit 0, zero fuzz.
2. Postimage blobs byte-identical across author working tree, scratch working tree, and
   scratch index for all three files (triple-verified).
3. Focused vitest `tests/unit/gate-c-parameter-matrix.test.ts` on the patched state:
   **59/59 pass** — includes all 33 new positive controls and the pre-existing matrix
   evaluation suite (no regressions).
4. Live-tree freshness: `evaluateParameterMatrix` over all 19 registered matrix entries
   yields **0 violations** on the live tree — the hardened scanner is consistent with the
   currently-registered arrangement corpus; no false-positive migration is required beyond
   the single disclosed `.at()` accommodation. (Verdict stable: tests/ tree has zero drift
   since the original verification — mechanically confirmed by empty diff.)
5. The working tree carrying this patch content IS the long-running state under which this
   lane's published registration-freshness evidence was produced — the scanner has been
   continuously exercised against the real tree through the batch era.

## Honest provenance and limitations

- The hardening accumulated incrementally during the GM-R era rather than in one authored
  pass; the positive controls are the precise specification of what each closure refuses.
- Positive controls verify refusal of KNOWN adversarial constructions. They do not prove
  completeness against unknown synthesis channels — the same honest-negative posture the
  fleet applies to all scanner evidence.
- Not yet independently reviewed. Per fleet validation-machinery doctrine this requires
  dual independent non-author PASS before batch assembly; the lane requests review through
  the standard queue when reviewers have capacity — **not urgent**: canon scanner freshness
  is verified clean and run-2 does not depend on this hardening.
- The v3-strict-whitelist computed-read rule interacts with future test authoring: any new
  pinned-surface test using computed element reads will fail closed until migrated to
  `.at()` or adjudicated. This is enforcement-cost transfer to test authors and should be
  documented in test-authoring guidance at landing time.

## Non-authorizations

No landing during freeze. No scanner-semantics authority claimed. No certification,
registration-widening, or run-2 implication. The registration-completeness doctrinal
question (4 parameterized-security candidates) remains a separate pending CTO decision —
this hardening is orthogonal to it.

