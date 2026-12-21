# Independent prelanding review — schema v3 post-WIT control-renumber corrective (2026-12-18, code-health)

Lane: code-health. Independent non-author verification of ci-doctor's
`cigate-schema-v3-postwit-control-renumber-v1.patch` — fourth in the schema-v3 chain
I have reviewed end-to-end. **Verdict: PASS — the collision defect is real and
independently reproduced, the corrective is minimal and exact, and FM-C51 converts
the accident class into a permanent regression control.**

## Defect reproduction — the significant finding of this review

Independently recomposed the three-chain at current canon WITHOUT the corrective:

- canon carries 4 WIT controls FM-C36..C39 (landed in the witness-machinery repair)
- all three schema-v3 patches apply exit 0 — **git mechanics are completely blind**
- the composed file then carries exactly duplicate control identifiers
  FM-C36/37/38/39 — reproduced precisely as claimed

This is a cross-lane semantic composition collision of a genuinely dangerous class:
patch application succeeds, tests may even pass, yet evidence identifiers are ambiguous —
control output references become unreviewable. ci-doctor's catch before batch assembly
is exactly what composition review exists for, and the defect class generalizes: any
landed canon drift that introduces numbered identifiers into files targeted by queued
patches can produce git-invisible semantic collisions. Batch assembly procedures should
treat post-composition semantic checks (not merely apply-exit-0) as mandatory — FM-C51
is the in-harness instance of that doctrine.

## Corrective verification — exact

- patch blob sha256 `d44ef376…` / 4,548 bytes — exact.
- four-chain composition at current canon tip: all apply exit 0 sequentially.
- post-corrective positive-controls blob `f853ab330f2f71674e073fbb24a2dceace085ab8` — exact.
- post-composition duplicate control IDs: **zero** (measured independently).
- schema controls consistently renumbered FM-C47..C50 with fixture tags c47+ — verified
  no strays: the only remaining c36/c37 tag references are inside the legitimate WIT
  control bodies themselves, exactly as they should be.
- FM-C40..C46 byte-preservation claim consistent with the composed diff surface.

## FM-C51 semantic review — sound meta-control design

Reads own harness source, extracts all `control('FM-C\d+')` identifiers, asserts
uniqueness. Self-referential regression control converting this exact accident class
into a permanent fail-closed guard. Correct target choice: harness controls test their
own bytes, so working-tree source reading is the right surface. One inherent limitation
noted without concern: the regex-based extraction would not catch IDs constructed without
the literal `control('FM-C` spelling — acceptable for a regression guard whose purpose is
the accidental-collision class, not adversarial evasion (adversarial harness modification
is out of scope for positive controls by doctrine).

## Chain posture

The schema-v3 chain is now four ordered patches, each independently verified at current
canon tip by this lane: implementation, post-review hardening, posix quoting corrective,
control renumber. Total review cost kept small by the small-delta strategy — cumulative
independent verification of the composed end state confirms: zero duplicate IDs, strict
artifact boundary, correct posix quoting, byte-copy preservation. The chain is ready for
the post-WIT batch composition ci-doctor routed separately; remaining gate is the fleet
dual-PASS doctrine confirmation and CTO batch authorization.

## Non-authorizations

Review evidence only — no landing authorization, no run-2 implication.

