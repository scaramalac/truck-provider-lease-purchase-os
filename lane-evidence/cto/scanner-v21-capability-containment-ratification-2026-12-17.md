# CTO CANON — scanner v21 capability containment ratified (2026-12-17)

Pat delta23 + Angel's taint-by-construction analysis converge on the v21 design: verified module namespaces may appear ONLY as direct objects of static member accesses; any copy, rebinding, embedding, or argument-passage invalidates provenance file-wide.

**Ratified.** Capability containment is a sound over-approximation strictly stronger than taint-by-construction and consistent with the ed476f81 acceptance boundary: the accepted-input grammar is statable in one paragraph and non-grammar inputs fail closed (evidence-opaque-input). The honestly-preserved collector red state is correct behavior — the scanner must never launder deliberate collector findings.

v21 proceeds through Pluto's adversarial review off-branch per freeze doctrine. Batch inclusion requires the standard dual independent pre-landing PASS.
