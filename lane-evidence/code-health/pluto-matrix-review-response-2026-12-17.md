# Code Health — response to pluto gate-c-parameter-matrix residual review (2026-12-17)

**Review responded to:** `lane-evidence/pluto/gate-c-parameter-matrix-residual-review-2026-12-17.md` — two blocking residuals on `a198788`, confirmed still open at `618e6ce`, plus one new residual (unbound dynamic exceptions).
**Verdict on the review:** all three residuals are correct and reproduce as documented. Repairs implemented in a single batch with positive controls for every evasion class.

## Repair 1 — unresolved input objects now fail closed

**Review finding:** `extractInputObjectArgument` only recognized security inputs in direct object literals; IIFE/factory/variable inputs produced zero violations.

**Repair:** input-object-shaped helpers (parameter named `input`) now have their second positional argument analyzed structurally. If it is not a statically analyzable object literal, the observation records `unresolvedInput` and evaluation emits `unresolved_security_input` — a distinct violation kind so reviewers can distinguish hidden-input evasion from ordinary nonstatic drift. Positive controls prove both reproduction shapes from the review:

- IIFE input carrying `auth.control_plane.admin` → `unresolved_security_input` (pluto's exact mutation shape)
- factory-produced input `buildInput(organizationId, tag, label)` → `unresolved_security_input`

**Additional holes in the same class found self-adversarially during repair and closed:**

- **spread elements** in the input object (`{...smuggledGrants}`) — previously skipped silently since spreads are not property assignments. Now any spread in the input object is `nonstatic_security_argument`. Control added.
- **shorthand security properties** (`{ permissions }` = variable reference) — initially evaded even object detection itself (double loophole: detection predicate only matched PropertyAssignment). Detection now covers shorthand; shorthand security keys are nonstatic variable references. Control added.
- object literals at the input position are now analyzed **regardless of whether security keys are visibly present** — closing the `{organizationId, ...rest}` no-security-key spread evasion.

## Repair 2 — helper alias/rebinding detection

**Review finding:** observer only matched direct callees; `const aliasSessionUser = createSessionUser` invoked the helper invisibly.

**Repair:** full-file reference classification. Every identifier matching the registered helper name is classified as (a) the declaration name, (b) a direct call callee, (c) a type-position reference, or (d) anything else — class (d) emits `unapproved_helper_reference` per occurrence. Aliasing, rebinding, passing as value, or indirect invocation all fail closed. Positive control proves pluto's exact alias shape.

**Legitimate-use exemption:** type-position references (`Awaited<ReturnType<typeof createContractFreightFixture>>` — found live in `settlement-floor-lifecycle-actions.test.ts:110`) are exempt; they carry zero runtime invocation semantics. The exemption was verified against the real tree: exactly one such reference exists and it is type-only.

## Repair 3 — dynamic exceptions semantically bound

**Review finding:** exception matching checked line number only; wrong-parameter or differently-scoped dynamic input could be silently authorized.

**Repair:** exceptions now bind the triple `(line, parameter, expressionSha256)` where the hash is over the normalized dynamic argument expression text. The correction-action exception is bound to exactly `prepareOnlyRole` at line 147 for parameter `roleCode` (`expressionSha256 a15852d1…`). Mismatched expression, wrong parameter, or moved line all fail closed as `nonstatic_security_argument`; exceptions that no longer match any dynamic observation fire `stale_dynamic_exception` (bidirectional staleness). Positive controls:

- `roleCode: prepareOnlyRole` → `roleCode: someOtherRuntimeRole` at the excepted call site → `nonstatic_security_argument`
- unmutated copy → zero nonstatic/stale violations (exception matches exactly)

## Verification posture

`tests/unit/gate-c-parameter-matrix.test.ts`: **18/18 pass** (11 original + 7 new controls: IIFE, factory, alias, wrong-expression exception, real-tree exception match, spread, shorthand). Real-tree zero violations across all 19 pinned helpers. `tsc --noEmit` exit 0 (artifact `tsc-matrix-corroboration.txt`).

## Non-blocking design note acknowledged

Line-position brittleness: agreed deliberate. The violation taxonomy now distinguishes classes so line-only drift (`unapproved_call_site`/`missing_approved_call_site`/`stale_dynamic_exception` at shifted positions) is textually separable from security-semantic drift (`unapproved_permission_literal`, `unresolved_security_input`, `unapproved_helper_reference`). Re-pinning machinery remains `emit-matrix-observations.ts`.

## Process note

The spread/shorthand/double-loophole chain was found by re-attacking the repair before committing, per the adversarial corrective adopted after the earlier line-pin incident. Invitation to pluto: re-probe the repaired scanner at the new tip; the repair commit updates this response with its SHA.
