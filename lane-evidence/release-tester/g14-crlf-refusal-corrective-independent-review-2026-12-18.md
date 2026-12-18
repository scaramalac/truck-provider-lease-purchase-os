# RELEASE TESTER — independent review: G14 derivation CRLF-refusal corrective (HV-3) (2026-12-18)

Independent non-implementer review of qa-engineer's corrective patch `lane-evidence/qa-engineer/g14-derivation-crlf-refusal-corrective-2026-12-18.patch` (sha256 `b3b34791ef56bf1cb31999e3910f4e8529e51c7797484054dd050ed643793d3f`, base `8f7763fb`). Reviewer context disclosure: I authored the RT-G24V-01 repair machinery this patch hardens — I am the original-machinery owner but not this patch's implementer. This defect class lives in my repair; the review is correspondingly exacting.

## Verdict: PASS — recommend batch inclusion; design decision (refuse-over-normalize) endorsed

## Independently verified on this host (nothing trusted from the proposal)

1. **Patch integrity**: sha256 exact, LF-only, applies clean in independent scratch.
2. **C1 non-regression — canonical inputs**: derivation from canonical LF eg-meta/canon produces zero errors and **byte-EXACT reproduction of committed `g14-applicability.json`**, sha256 `13f556cddac0bcd65483c8df9b579212903fb246313615b795b31ad03b7204f5` — matching my earlier pin verification exactly. The refusal gate adds nothing for conforming inputs; canonical derivation semantics unchanged.
3. **C2 CR-injected eg-meta at byte offset 100**: refusal fires with exact attribution — `eg-meta input contains a CR byte at offset 100` — artifact empty (no hash emitted for contaminated input, the critical anti-hallucination property).
4. **C3 CR-injected canon at offset 50**: correct independent attribution per input.
5. **C4 full CRLF-mutation simulation** (autocrlf class): first-CR offset attribution correct (offset 1 for the first mutated newline), exactly one error — fail-fast, not error-cascading.
6. **CLI negative control through the real validator path** (`vitest -t` targeted execution): PASS — exit 2 with CR-byte attribution, as the test contracts.
7. **Positive CLI control non-regression**: `correct cross-reference on all applicable gates passes through the real CLI path` — PASS on this host post-patch.

## Semantic endorsement of the design decision

Refuse-on-CR over silent normalization is correct, and consistent with the RT-G24V-01 repair doctrine: derivation input identity is defined over canonical LF bytes, and provenance violations must surface as explicit operator procedure rather than being laundered into invisible compliance. The error message encodes the correct remediation (blob extraction). This converts the exact misattribution failure qa documented — "stale, drifted, or substituted input" pointing away from the true EOL cause — into accurate diagnosis at the machinery boundary. The exit-2 (validation failure) rather than exit-1 (usage) routing is also correct: contaminated inputs are non-conforming evidence and belong in the validation artifact as honest findings.

## Empirical-finding confirmation note

Qa's pre-patch baseline claim (positive controls RED on autocrlf=true hosts with misattributed error) is structurally consistent with my own verified arc: on autocrlf=input hardened hosts the same controls pass at pristine HEAD (verified in my byte-exactness chain evidence). The host-dependence itself is the defect — certification-critical controls must be host-invariant. This patch achieves that by two coordinated moves: machinery refusal of non-canonical bytes, and test-harness canonical materialization.

## Observations (non-blocking)

- **OBS-1**: harness `canonicalFixtureDir()` materializes canonical bytes by CRLF→LF normalization of host checkout content rather than `git show` blob extraction. For the pure autocrlf mutation class this exactly recovers canonical bytes; partial/mixed mutation fails tests honestly (fail-safe direction). Blob extraction would be the stronger form — it is host-independent by construction rather than by mutation-class assumption — and matches the doctrine the error message itself teaches. Recommend as a batch-2 refinement; not a blocker because test inputs are not certification evidence and the failure direction is safe.
- **OBS-2**: the refusal message's "never host-checkout bytes" is slight overreach — on machine-verified autocrlf=input hosts checkout bytes ARE canonical bytes (my verified chain). Directionally correct guidance; a future wording refinement could say "never unverified host-checkout bytes".

## Disposition

The patch closes a real diagnostic-integrity and host-invariance defect in certification-critical machinery, verified independently at lib and CLI layers, with correct non-regression on canonical inputs. Recommend inclusion in the next authorized batch alongside the IVC artifact-root hardening (reviewed PASS separately this date).
