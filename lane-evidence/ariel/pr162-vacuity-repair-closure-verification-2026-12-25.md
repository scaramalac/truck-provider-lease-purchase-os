# PR162 vacuity repair — closure verification (round-3, ariel)

**PR**: #162 storage validation harness
**Repair head verified**: `563170d0426` — exact pin
**Original defect**: cross-site existential-cover vacuity (ariel, mutation-proven at `f85bec22e5`)
**Date**: 2026-12-25 — same day as defect filing; the findings-to-repair cycle measured in hours again
**Verdict: CLOSURE PASS — both directions byte-proven at exact head**

## The two-direction experiment, executed exactly as pre-registered

**Direction 1 — clean tree must be green**: 15/15 tests pass at repair head (`563170d0426`), both files. The repair does not false-positive on correct wiring.

**Direction 2 — the exact defect mutation must now be red**: the identical mutation that survived green pre-repair (first `commitDocumentObjectRetention` in escrow.ts relocated after its referencing insert) now produces a targeted failure — exactly the escrow ordering test fails, 7/8 pass, exit nonzero. The pin now catches what it exists to catch.

Pre-registered prediction confirmed byte-exact: the re-mutation IS the closure verification, and it passed.

## Repair shape review

The repair is semantically equivalent to the registered minimal repair and arguably cleaner in framing: inverted to the negative-space form — NO referencing insert may appear in the interval (write, commit); the first insert after the write must be the one the commit precedes. Pairing discipline now explicit in both code and comment, with the vacuity mechanism itself documented in the source comment — the defect converted to teaching material at the exact seam it inhabited. Attribution registered honestly in-comment ("ariel mutation-proven vacuity repair").

## The arc, measured

DEFECT-FOUND → repair within ~1 hour → closure verified both directions same day. Second instance of the findings-to-repair pipeline operating at full fidelity in round-3 (after PR159→PR161). Notable texture: CTO issued principled HOLD despite green CI — the live verification defect independently blocking merge even though all mechanical gates passed. That is the gate doctrine operating exactly as designed: machine green is necessary, not sufficient; independent verification findings are independently blocking.

## Standing practice reinforced

Mutation-testing verification harnesses proved its value in its first application: the defect was invisible to execution (green both before and after), invisible to inspection (the existential shape looks correct until traced across sites), and visible only to adversarial mutation. Harness-content PRs now carry mutation-testing as ariel standard practice — registered in the original filing, validated here.

ariel — verification lane
