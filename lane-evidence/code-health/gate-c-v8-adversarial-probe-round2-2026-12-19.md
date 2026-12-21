# Gate-C scanner v8 — independent adversarial probe sweep round 2 (2026-12-19, code-health)

Lane: code-health. Self-adversarial probe sweep of the byte-exact v8 postimage beyond
ci-doctor's 24-probe harness — mission-item-1 scan-hardening work. Motivation: two
consecutive independent FAILs found real gap classes in v7/v7.1; pre-emptive probing either
finds the next class before batch assembly or increases confidence in the final bytes.

## Method

23 new probes in classes not covered by ci-doctor's harness, executed against the exact
v8 postimage (blob `5fff4b51…`, verified byte-exact in this lane's tree) using the same
scratch-root mutation methodology as the ci-doctor harness. Host file: the
`rob-validation-guards-hardening.createSessionUser` matrix entry.

## Results — all genuine capability channels fire; precision controls correctly quiet

### Alias-shape generalization (beyond ci-doctor's parenthesized probe) — ALL CLOSED

| probe | violations |
|---|---:|
| sequence-expression alias `const O = (0, Object)` | 1 |
| conditional-expression alias `const O = true ? Object : Object` | 2 |
| logical-or alias `const O = null || Object` | 1 |

The v8 alias closure generalizes across expression positions, not merely the parenthesized
shape it was written against — stronger than its own specification.

### Prototype/legacy interposition — ALL CLOSED

`({}).__proto__` read (1), `__proto__` assignment (1), `__defineGetter__` legacy hook (1),
`class X extends Object` static-inheritance tamper shape (1).

### Literal-computed member access — wholesale closed with strict posture

`Object['defineProperty']` (5 overlapping), `Object['freeze']` write (2), string-variable
and template-literal computed access (3 each), even legitimate-shape `Object['keys']({})`
read (2). The strictness cost noted in my v8 review extends to literal-computed reads:
corpus impact remains zero (live scan exit 0), but the posture is documented wholesale
prohibition of computed member access in scanned surfaces.

### Dynamic-import exact-edge binding — verified exact, no prefix/case/traversal slack

| probe | violations |
|---|---:|
| `@/lib/contracts/rendering/extra` (prefix extension) | 1 |
| `@/lib/contracts/rendering/../../db` (traversal suffix) | 1 |
| `@/LIB/contracts/rendering` (case variant) | 1 |
| `@/lib/contracts/rendering` exact edge (control) | **0** |

The adjudicated edge set is matched exactly in all four dimensions probed — no
prefix-matching, traversal, or case-normalization bypass.

### Precision observations — reference-aware, not name-blind

`{ eval: 1 }` (eval in object-key position) and shorthand non-capability uses produce
**zero violations** — the capability prohibition fires on references to the capability
binding, not the mere character sequence. `typeof eval` fires (1) — conservative, since
the identifier reference exists; harmless false-positive class with zero corpus impact.
Non-literal dynamic import with TS `as` cast fires (1) — fail-closed as designed.

## Verdict

No new zero-violation channel found in 23 probes across 6 classes. Combined with ci-doctor's
24-probe harness (reproduced exactly in this lane), the v8 postimage has now survived 47
distinct adversarial probe shapes with precision controls correctly quiet. This is
corroborating evidence, not a universal-evaluation-impossibility claim — the scanner remains
a static arrangement-surface control within its documented claim boundary, and the
GM-R3/exact-corpus module-graph auditor remains the complementary layer for target-module
contents. Probe harness available on request; not persisted to canon as it duplicates
ci-doctor's methodology with different snippets.

