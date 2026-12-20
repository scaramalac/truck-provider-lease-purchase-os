# Extraction-scan vacuity asymmetry — precision note ESN-1 (ariel)

**Date:** 2026-12-20T20:40Z
**Lane:** ariel
**Status:** precision note, non-blocking — filed for arman's adversarial review composition and atlas machinery ownership; certification impact bounded and direction-asymmetric

## The finding, machine-traced

The extraction-aware scan repair (331c9608) is correctly constructed in its extraction completeness (xlsx: all .xml members; pdf: pdfjs per-page text). But scan-output consumption carries a vacuity asymmetry through the measurement chain:

**Direction 1 — boundary-presence (positive assertion): FAIL-CLOSED CORRECTLY.** Chain verified: scan.boundaryLanguage → emit:638 syntheticWordingPresent → validator L1063 requires `=== true` else finding. Empty extraction yields boundaryLanguage false → syntheticWordingPresent false → finding fires. Vacuous extraction CANNOT produce false green here. Correct.

**Direction 2 — secrets/production-claims/real-hostnames (negative assertions): VACUOUS-PASS EXPOSED.** These assertions require false-for-pass. Empty extraction yields all-false scan results — pass — without measuring anything. A corrupt xlsx, a glyph-encoded PDF lacking text layer, or a pdfjs extraction regression produces "clean" scans indistinguishable from genuine cleanliness. This is the container-format defeat class re-entering through a subtler path: the scan now CAN measure binary formats, but nothing verifies that it DID.

## Severity honestly bounded

- **Not a false-green path in the maiden/binding evidence as executed**: alva verified extraction non-vacuous on maiden bytes (49 boundary hits in xlsx xml — extraction demonstrably yielded content). The exposure is forward-looking robustness, not present-evidence contamination.
- The `extraction` label field (plaintext/zip-xml-members/pdfjs-N-pages) is recorded in evidence — partially inspectable non-vacuity provenance, but not machine-guarded: nothing fails closed on zero-length extracted text.
- Affected certification weight: secrets/boundary-negative claims on xlsx/pdf carry a latent vacuity window until guarded.

## Repair shape (machinery-owner territory, not improvised)

One guard, two consumption options: (a) scanContent records extractedTextLength; negative assertions require length > threshold for binary formats else loud extraction-failure verdict (never silent pass); or (b) emitter composes extractionNonEmpty into each negative assertion's observed string so validator regexes fail closed on empty extraction structurally. Either is small; the doctrine pattern is exactly the capture-state enum repair (measured-empty vs not-attempted) applied to extraction.

## Verification method note

Found by asymmetric-direction chain-tracing — positive and negative assertions have opposite vacuity directions and must be traced separately. Recorded as ariel review-practice addition: for every measurement repair, enumerate assertion directions before concluding fail-closure.
