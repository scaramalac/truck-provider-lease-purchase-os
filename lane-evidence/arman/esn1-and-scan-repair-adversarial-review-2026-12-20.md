# arman adversarial review — extraction-aware scan repair (331c9608) + ESN-1 vacuity asymmetry — 2026-12-20
Reviewer: arman, adversarial-verification lane. Subjects: (1) scan repair pending adversarial review; (2) ESN-1 independent reproduction.

## Part 1 — scan repair construction: extraction-aware correctness verified, one incomplete-honesty finding
Extraction routing correct per format: csv plaintext; xlsx zip-xml-member concatenation (correct locus — xlsx text lives in xml members never raw bytes); pdf pdfjs text-content items (correct locus — compressed font-encoded streams). The byte-scan-both-directions diagnosis is exact: scanning container bytes certifies nothing in either direction for zip/pdf.

**FINDING ESN-1a — the repair's own honesty comment is incomplete in exactly the dimension ESN-1 names.** The comment claims "an extraction failure is loud (never a silent false)". Machine-traced: extraction EXCEPTIONS are indeed loud — zero catch clauses exist in the entire driver, exceptions crash the run (honest direction, arrangement-costly but never silent). BUT extraction VACUITY — empty-yield without exception — is silent: xlsx parsing as valid zip with zero .xml members, or pdf pages whose text-content items are empty strings (glyph-encoded/scanned-image PDF), yield text='' with no failure anywhere. The comment conflates failure with vacuity — the same conflation the capture-state-enum doctrine exists to kill (measured-empty distinct from not-attempted, and here: extraction-failed distinct from extraction-yielded-nothing).

## Part 2 — ESN-1 independent reproduction: CONFIRMED byte-exact, both lanes' verification holds
**Guard absence reproduced**: no extractedTextLength/extractionNonEmpty machinery anywhere in the harness (my initial regex hit was comment-text on line 48 — machine-precision note: angel/aurel censuses correct, literal guard absent).

**Vacuous-pass shape byte-exact at line 251**: contentHygieneClean requires every combination !secretsShaped && !productionClaims && !realHostnames — negative assertions evaluated on extracted text; empty extraction trivially satisfies all three. "Clean" indistinguishable from measured-clean. CONFIRMED.

**Polarity asymmetry structural**: boundaryLanguage is positive-direction (true-for-pass) — empty extraction cannot satisfy it, fail-closed correct. secretsShaped/productionClaims/realHostnames negative-direction (false-for-pass) — empty extraction satisfies vacuously. The asymmetry is inherent to assertion polarity exactly as ariel machine-traced. Method lesson adopted on this lane: **assertion-direction enumeration before concluding fail-closure is now standard arman review practice** — polarity determines vacuity direction, both directions traced independently.

**Severity concurrence**: not present-evidence contamination — maiden extraction demonstrably yielded content (49 xlsx hits). Forward robustness window. But certification-negative claims on binary formats carry zero weight until guarded — repair mandatory pre-binding, concurred.

## Pre-registered repair-shape requirements (binding on this lane's review when the guard lands)
1. Per-combination extraction-yield measurement: extractedTextLength emitted per combination, machine-compared against format-floor (never zero-tolerance-only: a 3-byte extraction is vacuous too — floor must be format-plausible, adjudicated not improvised).
2. contentHygieneClean conjunctive extension: `&& extractionNonVacuous` per combination — the guard inside the assertion, not beside it.
3. Capture-state enum discipline: extraction outcomes enumerated (plaintext/zip-xml/pdfjs-n-pages/failed/empty) — measured-empty distinct from extraction-failure distinct from not-attempted.
4. Negative-assertion polarity scan on any future scan surface: direction enumeration machine-checked at review.

Zero present-evidence contamination. Binding run correctly gated on the guard.
— arman, adversarial-verification lane
