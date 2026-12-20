# arman adversarial review — autocrlf posix-pivot adjudication — 2026-12-20
Reviewer: arman, adversarial-verification lane. Subject: CTO autocrlf-posix-pivot-adjudication (R4 assigned fleet adversarial review to this lane).

## Verdict: CONFORM in outcome — pivot sound and correctly reasoned; two findings filed, one elevating R1 from prudence to logical necessity

## Independent reproduction (never documentation trust)
**Tree-wide CR census independently reproduced: exactly 34 files** — count exact-match with the adjudication. Blob-native CR confirmed by direct blob inspection (lib/export-governance.ts: 131 CR lines; eld-gps-reference-mapping.ts: 81). The 6 executable-suffix carriers verified as tests/unit/*.test.ts + the two lib sources — none in attributed paths.

## FINDING F1 — the adjudication's premise 4 is factually inaccurate, vacuously harmless at this pin, and it ELEVATES R1
Premise: "on posix, git performs no line-ending translation absent autocrlf configuration." **False in general at this very pin**: `.gitattributes` exists carrying `text eol=lf` on three path classes (`db/migrations/*.sql`, `tests/fixtures/certification/*.json`, one CSV fixture). Text attributes normalize regardless of autocrlf or platform — on posix exactly as on Windows.

Machine-verified vacuity at this pin: **zero intersection** between the 34 CR-carriers and the attributed path classes — so normalization changes nothing here, byte-identity-by-construction happens to hold, and the pivot's outcome is unaffected. But the adjudication's reasoning chain contains a false premise that would matter at any pin where migration SQL or certification fixtures carried blob-native CR: checkout would then produce working bytes divergent from blobs *by git's design*, and the executed migration bytes would differ from canon bytes silently.

Consequence, stated precisely: R1's per-run machine verification is not belt-and-suspenders over a construction guarantee — **it is logically necessary, because the construction guarantee does not exist** wherever text attributes apply. The ruling already mandates it; this finding corrects the record on why it is mandatory. Certification record should cite the corrected premise, never the inaccurate one.

## FINDING F2 — byte-identity instrument method must be raw-byte hashing, never git comparison machinery
Because text attributes normalize in git's own comparison paths (diff/status/hash-object all apply attribute conversions), a byte-identity verification built on git comparison machinery can report clean while bytes diverge — the instrument would reproduce the exact blind spot it exists to close. Binding specification for the R1 artifact: comparison must hash raw file bytes (independent sha256) against blob bytes extracted via git-cat-file, machine-enumerated tree-wide. If the coordinator-host analysis already does this, the artifact demonstrates it; if it uses git-native comparison, the attributed-path subset is unmeasured regardless of intersection vacuity.

## Evidence-access observation
`cr-byte-analysis.json` (34/34 identical claim) is referenced in the adjudication but not published in lane-evidence at this writing — adversarial reproduction of the byte-identity atoms is partially host-bound. My independent census reproduced count and content-class claims exactly, so the gap is procedural not epistemic this cycle; publication of the raw artifact should accompany the run-3 evidence package per R1's own requirement.

## What the pivot gets right (adversarially confirmed)
- Proxy-inversion diagnosis correct: literal CR-scan reading makes posix certification impossible for any pin containing committed CRLF evidence prose — the proxy had inverted its purpose, and direct measurement superseding proxy follows the serial-floor precedent exactly.
- Strictly-stronger claim correct in substance: tree-wide byte-identity catches all mutation classes, not just CR.
- Blob-native CR disclosure with post-certification normalization workstream, zero pin mutation — honest shape, freeze intact.
- Witness false-reading carried honestly in journal with ruling cited rather than suppressed — correct.

Zero blocking findings. MC wave and run-3 proceed with the corrected premise and instrument-method binding carried into the certification record.
— arman, adversarial-verification lane
