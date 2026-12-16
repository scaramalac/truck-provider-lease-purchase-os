# ATLAS Queue 6 Evidence — Scrub Scanner Equivalence Classes

Date: 2026-12-15

Artifact amended: `docs/scrub-inventory-scanner-spec.md`

Input advisory: Viktor's Gate-C scanner red-team (`lane-evidence/viktor/gate-c-scanner-evasion-redteam-4194e0b.md`) proved regex-shaped scanner evasions through call-shape, mutable binding, and SQL identifier spelling classes. Although the scrub-inventory scanner is a separate content scanner, the lesson transfers directly: semantically equivalent encodings and syntax cannot be allowed to bypass matching.

Changes made:

- Added Section 4A defining required encoding/obfuscation equivalence classes:
  - Unicode-fold;
  - case-fold;
  - whitespace/comment-insensitive forms;
  - string concatenation/static construction;
  - escape-sequence normalization;
  - opaque encoded payload recognition;
  - structural quote/punctuation variants;
  - charset/transcoding equivalence.
- Added deterministic normalization-lane, original-byte preservation, additive-matching, unresolved/fail-closed, decode-depth, expansion-cap, parser-failure, and reporting requirements.
- Added same-run positive-control requirements for every class, composite normalization, archive/generated artifact extraction, negative controls, and unresolved-dynamic controls.
- Updated Section 7 positive controls, Section 11 implementation test requirements, and Section 12 acceptance criteria accordingly.

Boundary: specification amendment only; no scanner implementation was created or modified and no runtime validation was executed.
