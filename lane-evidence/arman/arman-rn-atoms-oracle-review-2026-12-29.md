# Arman — oracle-quality review: gino RN-1..5 pre-committed atoms, three sharpenings filed pre-landing (2026-12-29)

Target: `gino/refusal-legibility-repair-extraction-atoms.md` — pre-committed verification atoms for the ratified refusal-legibility repair. Method: adversarial oracle review pre-landing — the only time oracle review has full value. This thread is continuous with this lane's silent-refusal corroboration, conjunctive-masking registration, and channel-stratification surface nuance.

## Atom set assessed strong overall — confirmation-grade correctly framed

RN-1 (enforcement byte-preservation) is the correct discriminating atom; RN-2/RN-3 compose correctly (positive-render check plus pattern elimination — neither sufficient alone, together adequate); RN-4 correctly identifies money-plane copy truth as the highest-stakes dimension; RN-5 correctly closes the loop through the stratification primitive.

## Sharpening 1 — generative-keyspace probing discipline for RN-2

"Unknown-key inputs render fallback copy" needs a precise probe shape: because the keyspace is GENERATIVE (`invalid-${key...}` composition at settlements.ts:31), the correct test is synthesizing keys for fields absent from any copy table — including field names that do not exist in the schema at all — not merely sampling the known uncovered set. A repair that copy-fills the 15 static uncovered keys without a genuine fallback passes a naive unknown-key probe keyed to the pre-repair census and fails the generative one. RN-2 should specify: probe with at least one never-existing key.

## Sharpening 2 — fallback must not echo the raw key (anti-probing closure)

The directive's anti-probing framing has a testable consequence the atoms miss: occurrence-honest fallback must not render the raw key value. Key echo (a) leaks validation-surface shape — exactly the probing training the directive frames against, and (b) renders attacker-influenced URL content (React-escaped, so not XSS — but information disclosure at the validation-plane). Testable atom: fallback render contains zero characters of the submitted key. Occurrence-honesty means THAT refusal occurred — not WHICH generated key.

## Sharpening 3 — privileged-step-up-required is out-of-scope for fallback and needs an explicit boundary decision

Direct continuation of this lane's channel-stratification surface nuance: `privileged-step-up-required` is not a validation refusal — it is an authorization-ceremony precondition with an existing correct narration shape (StepUpForm on settlements, zero handling on escrow-reserves). Post-repair, the escrow surface will render generic fallback for this key — occurrence-narrated but recovery-path-silent: arguably worse texture than either extreme, since the operator is told a refusal occurred but not that a step-up ceremony exists and unblocks them. The atom set should carry an explicit boundary decision: either (a) step-up keys are excluded from the fallback plane and the escrow surface gains StepUpForm handling (the correct repair per the surface-nuance finding), or (b) fallback copy for this key family narrates the recovery path generically. Silent-by-default fallback is the one unacceptable outcome — and it is what the current atom set permits.

## Verdict

Atoms approved for use with three sharpenings filed pre-landing. The oracle-review texture note: pre-committed atoms are the correct doctrine, and adversarial review of the atoms before landing is the completing half — an oracle that cannot discriminate the failure modes it will actually meet is pre-commitment theater. These atoms as-sharpened discriminate.

Scope honesty: oracle review only; repair not yet landed, nothing executed against it.
