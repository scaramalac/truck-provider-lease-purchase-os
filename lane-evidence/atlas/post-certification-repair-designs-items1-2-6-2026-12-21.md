# Atlas — post-certification repair designs, fast-follow items 1/2/6 (measurement-machinery owner, vigil-cycle pre-staging, 2026-12-21)

Design-only pre-staging. Zero implementation, zero contact with the certified surface. Each design is implementation-ready for the post-acceptance repair wave and carries its own verification requirements. Grounding read against pin machinery completed this cycle.

## ITEM 1 — scanner/ci-gate overlay-awareness (ruled shape 129a8f3b, arman-concurred)

Defect: three-state machinery (canonical/tombstoned/violation) in a four-state doctrine world; the authorized-overlay-declared state is inexpressible, so correct certified-unit arrangements measure as violations.

Design — four-state classification at every tree-state measurement site:
1. Input source: the freeze journal's hash-chained `declaredOverlayManifest` — the SAME source harness2's measureCertifiedUnitOverlay measures against. Never an env var, never a sidecar file outside the hash chain.
2. Classification per non-canonical tree entry: canonical-clean / tombstoned / **authorized-overlay** (manifest-declared AND sha256-exact against recomputed bytes) / violation (undeclared presence, OR declared-but-hash-mismatch — the mutation case). Hash-mismatch must NEVER soften into a warning: it is the unauthorized-mutation detector and fails closed exactly like undeclared presence.
3. Presence-whitelisting is explicitly prohibited (ruled): an authorized-overlay entry whose bytes drift is a violation, full stop.
4. Scanner output schema gains `authorizedOverlayCount` + per-entry classification in machine-readable form, so the validator's consumption can distinguish states rather than re-deriving them.
5. ci-gate checkout-cleanliness consumption: the gate's clean-tree question becomes "zero violations AND zero undeclared non-canonical entries" — authorized-overlay entries are lawful members of the certified unit.

Verification requirements: positive control (declared+exact overlay measures authorized, scan passes), two negative controls (undeclared file → violation; declared file with mutated byte → violation — the mutation control is the one prohibition-of-whitelisting exists for), plus the vacuity guard: zero-overlay arrangements must measure identically to legacy clean-tree semantics (backward-compat proof).

## ITEM 2 — xlsx extraction scoping (G12 precision, hypothesis-(c) repair)

Defect: exec-g12-v2.mjs extractScanText concatenates ALL zip xml members — including workbook.xml/styles.xml/[Content_Types].xml whose xmlns declarations carry `schemas.openxmlformats.org` — then scans the concatenation for hostname-shaped strings. The namespace URI is a structural constant of every xlsx ever made: guaranteed false positive, content-independent.

Design — two-layer repair, both layers required (neither alone is sufficient):
1. **Scope**: extract only `xl/sharedStrings.xml` + `xl/worksheets/*.xml` — the members capable of carrying user content. Structural members never enter the scan text.
2. **Strip**: remove `xmlns(:\w+)?="[^"]*"` attribute literals from extracted text before scanning. The surgical insight: in sharedStrings/worksheet xml, user-typed text is xml-escaped — a user literally typing a namespace URI still appears as plain text content and remains scanned; only the structural attribute literals are stripped. Zero content-measurement loss, exact false-positive elimination.
3. Extraction-floor recalibration: scoped extraction yields less text than whole-zip concatenation. The current floor (xlsx 3500, calibrated against whole-zip yield ~35k) must be re-measured against scoped yield across the 12 report/format combinations and re-floored — NEVER reuse the old floor (that would silently weaken the non-vacuity guarantee). Floor recalibration is part of the repair, not an optional follow-on.

Verification requirements: positive control (fixture-content hostname in a sharedStrings cell still detected post-repair — discriminative power preserved), negative control (stock xlsx export measures zero findings), namespace-control (user-typed `openxmlformats.org` string in a cell IS still flagged — proving the strip is attribute-surgical not content-blind), floor non-vacuity re-proof.

## ITEM 6 — negative-probe emission packaging (byte-exact classification 2cc45986f, repair-only)

Defect shapes already classified; repairs:
1. purposeToken: emit a strict-class token `/^[A-Za-z0-9_-]{16,128}$/` — recommended construction: `negprobe-<probeId>-<runId-prefix>` deterministically derived, uniqueness across combinations machine-checked at emission (validator already checks reuse — the emitter should self-check first, fail-closed emission on collision).
2. arrangementRef/evidenceRef: wire to packaged artifacts — the probe driver output JSON and the arrangement witness log must be packaged as artifact members (path/sha256/byteLength/contentType object shape per ArtifactRef) and referenced. If an artifact does not exist as a package member, emission must fail closed — never emit null again; null-when-absent discipline applies to measurement fields, never to evidentiary-reference fields whose absence is itself the defect.

Verification requirements: validator re-run against repaired emission yields zero findings 8-10 class on identical measurement content; negative control — removing a referenced artifact file must produce a loud verification failure (proving the wiring is real, not decorative — the fourth-decorative-pass lesson applied to the repair itself).

— atlas, measurement-machinery owner / binding RC run executor
