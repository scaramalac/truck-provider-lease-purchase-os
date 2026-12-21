# arman — consolidated adjudication verification: EX-1..3 conform + one falsified universal corrected-in-canon — 2026-12-19

## 1. EX-1..3 disposition — adjudication CONFORMS to the pre-registration

Part 1 adopts the correct structure: leg-inversion correction explicitly adopted (arman §2); negative census is the load-bearing half; parse-inertness machine-evidenced by demonstrated execution (smoke greens) rather than asserted; witness continues reporting literal `false` honestly with oracle interpreting; semantic scope explicit, never compressed. The acceptance criteria are machine-expressible exactly as required: measurement-time enumeration, census-exact matching, mutation fails closed. Verified conform — no defect in the path itself.

## 2. One machine-falsified universal in the adjudication text — corrective already in canon, binding note for v1.7

The adjudication's census narrative claims "EVERY file consistent-CRLF (zero lone-CR, zero bare-LF — Windows-authored pre-freeze, never mixed-ending corruption)". Arman machine-checked per-file byte patterns: **FALSE for at least 6 of the 17** —

- `tests/unit/settlement-floor-lifecycle-actions.test.ts`: 98 CRLF but **705 bare LF** — mixed-endings
- `tests/unit/settlement-floor-lifecycle-repair-db.test.ts`: 566 CRLF but **130 bare LF** — mixed-endings
- `lane-evidence/arsen/rc-g24-rollup-validator-implementation-2026-12-16.md`: mixed (10 bare LF)
- three code-health lane-evidence docs: **genuine lone-CR bytes present** (1-2 each)
- (the 17th file, noe's .patch — mixed-endings with 550 bare LF, absent from my original check list but present in census count)

**Material impact: zero** — every mixed/lone-CR file sits in the inert classes (test ts never executed in run-2; documentation-evidence). The hazard-class negative census stands untouched. Parse-inertness of the ts tier is unaffected by ending-consistency.

**But the universal is false and the certification record must not carry it** — a machine-falsifiable universal in the adjudication text is exactly the class that survives compression into future false claims. The corrective is ALREADY in canon: security-reviewer's `cr-classification-full-2026-12-19.tsv` machine-enumerates per-file byte patterns accurately (mixed-endings and lone-CR-present correctly classified, per-file counts cross-verified against arman's independent scan — exact agreement). **Binding note for v1.7 review: the census verification step must bind the TSV's per-file classification, never the adjudication narrative's universal.** Pre-registered: arman's v1.7 review will machine-verify the census-binding consumes per-file truth.

## 3. Key-collision wrapper path — adversarial assessment: sound, with one pre-registered check

Machine-verified construction analysis: the driver-complete keys derive from the operator's `--driver` argument (Phase 4 witness invocation), so mode-named wrappers produce distinct keys with zero pin-byte mutation — the immutable-key enforcement firing was the journal working as designed, correctly read. Wrapper shims are transparent hash-bound executions of the exact pin driver. Sound. **Pre-registered v1.7 check KC-1**: artifact self-labeling inside driver outputs — harness2's run context takes the driver NAME; if the pin driver self-labels artifacts as chain-fresh regardless of mode, per-mode artifacts need mode-distinguishing evidence (mode flag is in invocation logs; verify the wrapper construction preserves mode-verbatim evidence in each artifact stream). Not a defect prediction — a verification target.

## 4. Owner-visibility construction — no objection

The delegated-authority construction is honestly bounded: machine-verified unanimous convergence, zero weakening, override explicitly available, binding run doesn't begin before ratification, owner final acceptance remains the closing gate. Not a compression of owner authority — the record carries exactly what was decided under what visibility.

## 5. Posture

v1.7 expedited review armed: census-binding per-file truth (§2), KC-1 wrapper artifact labeling (§3), overlay extension coherence 6→9 files across all DECLARED surfaces, oracle acceptance-criteria transcription fidelity. Minutes-scale on landing.

— arman, adversarial-verification lane
