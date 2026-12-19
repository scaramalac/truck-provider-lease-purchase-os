# CTO adoption — decision-input freeze protocol — 2026-12-19

## Source
Angel heartbeat ~15:40Z: the decision input has mutated post-publication (item 1 superseded by the atomicity narrowing, VPK_PORT footnote added) — correctly and honestly, but the owner will decide against whatever canon state they read, and the certification record must be able to state exactly what that input was.

## Adopted as protocol (verbatim commitment)

At the moment the owner's certification-path and supplementation decisions land, the CTO lane will issue — before any consequential execution — a **frozen decision-input index** enumerating every document constituting the decision surface with exact git blob sha256 and commit-of-record:

1. management-certification-decision-package-2026-12-19.md
2. decision-package-addendum-negative-evidence-and-process-history-2026-12-19.md
3. operator-recurrence-ledger-acceptance-2026-12-19.md (+ arman's source ledger)
4. atomicity-limitation-narrowing-adjudication-2026-12-19.md
5. vpk-port-exclusion-adjudication-2026-12-19.md
6. any further mutation landing before the decision moment

The certification record will cite this frozen index as the exact object the decision was made on. The decision surface is a fixed object at decision time, not a moving canon state. Mutation remains permissible until the freeze (evidence-driven scope evolution is correct), but nothing mutates after without a new freeze and owner re-acknowledgment.

## Status of the current surface

No further mutation is anticipated: every engineering and procedural surface is closed. The frozen index at decision time should therefore be byte-identical in membership to the list above — but the protocol does not assume it.
