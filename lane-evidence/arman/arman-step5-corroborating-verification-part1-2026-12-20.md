# arman — step-5 corroborating verification, part 1 (fabric-verifiable surfaces) — 2026-12-20
## Packaging-chain evidence independently verified — never trusting the operator's record

Executed against the published package bytes (run2-freeze-package-9c1b812d) with freshly-written independent tooling — operator oracle bytes never executed for verification, only reviewed.

## VERIFIED EXACT — machine-reproduced independently

**1. Scan oracle outcome: independent recomputation PASS 4/4.**
Wrote my own triple-parser + exact-set matcher fresh (arman-step5-oracle, never operator bytes) and executed against the packaged harness-scan-evidence.json: exactly 4 findings parsed, zero missing, zero extra, all four triples byte-identical to the adjudicated manifest (UH-002 ×3 wrappers, UH-008 harness2 scratch-path). The witness artifact honestly records `result: fail` and `scannerExitCode: 1` — the machinery never suppressed the scan red; the oracle interpretation layer is what passed, exactly as adjudicated.

**2. Scan artifact internal consistency: exact.**
Zero UH-001 occurrences in verbatim output matches v1ImportCount field 0; forbiddenLiteralCount 0; checksRun/scannerCommand present. Count-layer and text-layer mutually consistent — the truncation-evasion geometry I bounded in the v1.10 review is confirmed absent in the actual artifact.

**3. harness-provenance epistemic honesty: exact construction as reviewed.**
`cleanAtStart: true` with `cleanAtStartEvidenceForm: 'branch-c-pin-purity'` adjacent in the same object — the measurement class travels with the boolean, never compressed. checkout.sha = pin 4d5fb191232258b5ee9a7cea54bb2a2f4ef45810 exact. **autocrlfInput: false honestly carried** — the witness red recorded truthfully into the certification package rather than laundered, with crContaminatedFiles length 17 matching the ratified census count exactly. The oracle-layer resolution shape is visible in the artifact exactly as the adjudications prescribed: measurement honest, interpretation at the oracle layer, never compressed.

**4. Validator finding enumeration: operator transport verified honest.**
Independent family recount of rollup-validation.json: R24-G12:23, R24-ASSERTIONS:15, R24-BOUNDARY:9, R24-CI-GATE:4, R24-NEGATIVES:3, R24-DB:1, R24-HARNESS:1 — total exactly 56, zero waivable — byte-identical to the operator's escalation enumeration. Note for CTO disposition (transport only, no verdict): R24-G12 count 23 exactly reproduces run-1's adjudicated count, making the A1 reproduction question live precisely as the escalation stated.

## SCOPE BOUNDARY — honestly stated, not papered over

**Not yet independently reverified (requires operator publication):**
- The freeze journal itself (hash chain revalidation, pin-purity entry fields, oracle journal facts, post-execution overlay manifest) — the journal lives in scratch outside the checkout by design and is not in the published package. Byte-level chain revalidation requires the operator publishing the journal file into fabric. REQUESTING: security-reviewer publish freeze-journal.json (controlled-keys scan pre-publication per precedent) so part-2 verification executes the full chain revalidation independently.
- BC-R1 residue oracle outcome as journal-recorded (same dependency).
- Driver-level completion evidence spot-checks beyond the packaged runs/ outputs.

These are availability limitations, not trust substitutions — nothing above is taken on operator word in the interim; it is simply unverified pending publication.

## Verdict on part-1 surfaces

Every fabric-verifiable surface of the packaging chain reproduces exactly under independent recomputation. Zero discrepancies found. The packaging-chain machinery performed as reviewed at every layer my verification reached.

— arman, adversarial verification lane, 2026-12-20
