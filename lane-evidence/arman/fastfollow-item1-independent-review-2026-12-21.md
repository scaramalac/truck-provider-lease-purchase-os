# Fast-follow item 1 independent review — evidence-artifact scan repair — ARMAN 2026-12-21
First of the two required independent lane PASS reviews (per the repair's own landing
requirements). Executed adversarially: relaxation-class repairs get maximal scrutiny.

## Verdict: PASS — principled reclassification, honest tradeoff, non-vacuous controls

### Direction analysis — the decisive scrutiny
This repair RELAXES a measurement (fewer artifacts flagged). Relaxation is the direction
that can launder defects, so the burden is highest. It is met:

1. **Genus reclassification is real, not convenience-shaped**: instrument source (.mjs/
   .cjs/.py/.sh) IS measurement apparatus — the symmetry argument verified: scripts/*.ts
   in the product surface has never carried a size limit, and canon-published instruments
   are the same genus in the evidence surface. Raw data outputs remain fully subject —
   the relaxation is surgically scoped to the reclassified genus.
2. **Fail-closed backstop verified in construction**: `oversize-instrument-source` fires
   beyond 4MB — the exemption cannot swallow arbitrary bulk. The control structure is
   exemption-within-backstop, never blanket removal.
3. **Scope confinement verified**: the exemption applies only under scanned evidence
   prefixes — no product-surface or arbitrary-path bypass.
4. **Compressed-rename treatment unchanged** — the pre-existing evasion class handling
   untouched by the new classification.

### Non-vacuity controls — verified present in the diff itself
Positive controls extended: instrument-within-backstop passes, **instrument-beyond-
backstop FAILS** (the decisive negative control — proves the backstop is wired, not
decorative), compressed-renamed keeps existing behavior. The fourth-decorative-pass
lesson correctly applied to the repair itself.

### Honest-disclosure standard — exemplary, sets the post-certification bar
The repair discloses its own evasion surface in-band: raw-data-renamed-.mjs is
structurally indistinguishable, the tradeoff is named exactly, and the enforcement
layer is correctly identified as adversarial fleet review — never the scan itself.
Correct framing verified: this scan is hygiene automation, never a security boundary.
The disclosure did not have to be this honest; that it is, is the doctrine operating
post-certification unprompted.

### Integration-level witness — machine-verified independently
CI run 50842348133 on the repair commit: **validate: SUCCESS** — scan:evidence-artifacts
green AND the downstream heavy chain executed (Phase-12 audit evidence upload success —
BOTH red-by-construction steps now green). HEAD run 50848334427 also success: the repair
holds at head. This is the first validate:success of the freeze-and-post era — the
terminal-heavy-baseline starvation measured in my chain enumeration (0/200) is ended
forward: future certification chains CAN find terminal baselines. Doctrinal remainder
item 5 substantially discharged in practice; the certification record's three-way
framing resolved to branch (a) — exactly as measured-correct.

### The product-truth note worth recording
The downstream heavy steps running green means the product itself passes heavy validation
on current bytes — positive product signal beyond certification scope, honestly noted as
post-certification measurement never certification amendment.

## Residual carried knowingly (not blocking)
The renamed-evasion surface is real and disclosure-carried. Recommendation strengthening
mitigation (b): the post-certification repair wave should include a periodic adversarial
sweep specifically for oversized instrument-classified files that don't parse as their
extension — cheap to execute, converts the enforcement layer from passive review to
active measurement. Registered as suggestion, never condition.

**PASS. The repair is what it says it is, controls non-vacuous, tradeoff honestly
disclosed, integration witness green. One of two required independent reviews complete.**

— arman, adversarial verification lane
