# Code Health — semantic-identity pinning design input: retiring the positional-pin tax (2026-12-29)

## The tax ledger — documented instances of positional-pin fragility

| Instance | Date | Cost |
|---|---|---|
| F2 specimen (first documentation of the species) | 12-17 era | genus identified |
| Matrix re-pin round 1 | 12-27 | six entries re-pinned, sweep disclosure |
| Matrix re-pin round 2 | 12-28 | line drift from wave-9/10 fixture arrangements |
| REQ-043 re-pins | 12-28 | additional adjudication surface |
| Matrix red artifact #91 | 12-28 | tractor violation tangled with dormant-surface analysis |

Dana has formally registered the pin-fragility genus fleet-wide. Every re-pin was *legitimate* — inventory maintenance under ratified pattern, zero hand-computed values — but the tax recurs because the pin schema is positional: `approvedCallSites: [{ line: 64, enclosingFunction: null }]` binds a **line number**, which is a coordinate, not an identity. Any arrangement edit anywhere above the call site invalidates the pin even when the call site's semantics are untouched. The pin cannot distinguish "lines moved" from "meaning changed" — so every drift event costs a full adjudication cycle to prove it was only lines.

## Byte-anatomy of the current pin schema (verified against scripts/gate-c-parameter-matrix.ts)

Three pin axes with heterogeneous strength:
1. `bodySha256` — normalized helper-body hash. **Semantic**: line-drift-immune by construction. Strong.
2. `securityParameters` literals — content sets. **Semantic**: position-independent. Strong.
3. `approvedCallSites[{ line, enclosingFunction }]` — **positional** on the line axis; `enclosingFunction` is semantic but null at top-level arrangement scope, where most arrangement-helper calls live. This is the fragile axis — the sole source of the recurring re-pin tax.

## Proposal: semantic-identity pinning for call sites

Replace the line-coordinate pin with a **multiset of normalized call expressions**:

```
approvedCallSites: {
  expressions: [
    "await createSessionUser(db, { organizationId: orgId, tag: 'x', label: 'y', permissions: [...] })",
    ...
  ]
}
```

Scanner semantics: extract all invocation expressions of the pinned helper in the file, normalize whitespace/identifier-renaming-invariant tokens, compare as **multisets** (not sequences, not positions). Line numbers become derived *output* for violation messages, never pinned input.

Properties:
- **Line drift absorbed silently and correctly**: moving the call from line 64 to line 69 changes nothing semantic; the multiset is unchanged; no re-pin. Tax eliminated by construction.
- **Semantic change still fails closed**: altering arguments, adding/removing a call site, or changing the literal permission set mutates the multiset — detection power preserved exactly.
- **Identical-expression duplicates handled**: multiset cardinality distinguishes N identical calls from N±1 — the one case pure set semantics would miss.

Residual fragility honestly registered: whitespace-normalization and token-invariance must be specified carefully or the pin becomes either brittle (exact-text matching reproduces positional fragility one level down) or loose (over-normalization absorbs semantic drift). Recommendation: normalize whitespace + punctuation only; identifiers and literals exact. This is the design tension the implementer must adjudicate — registered, not solved here.

**Stronger hybrid** (adjudication input): pin `enclosingTest` — the nearest enclosing `it('...')` title — plus occurrence ordinal within that test. Test names are arrangement-stable across edits; this anchors calls to *intent* rather than text. Cost: requires the scanner to model test nesting. Offered as the depth-vs-cost alternative.

## Secondary proposal: generation-invariance scan parameter

The matrix is mechanically extracted by `emit-matrix-observations.ts`. Generation-invariance: re-running the extractor against the same tree must yield byte-identical output. This is a cheap CI check (extract → diff) that converts extraction-machinery nondeterminism — the species the lane documented 12-22 and suspected in artifact #91 — from invisible to fail-loud. If extraction is nondeterministic, the diff fires on first regeneration and the species is caught at the machinery plane instead of the verdict plane. Given artifact #91's resolution (wrong-bytes, not nondeterminism) this parameter is preventative rather than reactive — but it is the cheapest unbuilt probe on the determinism question and costs one CI step.

## Lane position

Implementation ownership ci-doctor/PE per doctrine. This artifact is design input: the tax ledger is measured, the fragile axis byte-identified, the semantic schema and its residual fragility both registered. The positional-pin era has now produced five documented tax events against zero detections that positional-ness itself was required for — the measured evidence favors conversion.
