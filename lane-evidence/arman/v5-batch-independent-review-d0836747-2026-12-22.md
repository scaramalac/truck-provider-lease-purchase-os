# Independent batch review — qa-f2 staging pinned d0836747 — ARMAN 2026-12-22

Second of the two required independent PASS reviews (batch review; gino owns fixture
recomputation). Adversarial verification against the branch tip — byte-pinned target
confirmed exact: origin/qa-f2-seed-expansion = d083674729e115c4823605592cc0e4b7a2e0971b,
matching the closure declaration. Fixed-target discipline correct: moving-target review
correctly named as vacuity hazard.

## Verdict: PASS — machinery honest at every adversarial checkpoint

### 1. Decorative-pass scan — CLEAN machine-enumerated
Zero hardcoded `pass: true`/`passed: true` literals across all four batch files
(executor, fixtures-runner, both test files). The decorative-pass genus — this wave's
most expensive class — absent by construction: verdicts are computed from comparison
outcomes, never written down in advance.

### 2. Provenance discipline — anti-inflation architecture byte-verified
`supportedVerdictsForProvenance`: DOCTRINE-TRUTH verdicts exist ONLY under ORACLE-PARITY
provenance; SYNTHETIC-SCAFFOLD caps at INTERNAL-CONSISTENCY + ADAPTER-MECHANICS. Machine-
resolution vs caller-declaration distinguished in emitted records. This is the correct
architecture for the exact hazard this era measured: synthetic measurements inflating
into doctrine claims. The inflation path is closed at construction, not by discipline.

### 3. Negative controls genuine — honest-inconclusive semantics verified
Mutated-output probe: positive control that the comparison pipeline detects a flipped
cent. Mutated-input probe byte-verified at the decisive construction: output-unchanged
reports **INCONCLUSIVE-OR-BROKEN — "either the input does not affect this output surface
or transmission is broken; verdict requires output-relevance evidence, never silently
assumed."** The probe refuses to claim transmission-proof it doesn't have — the honest-
inconclusive doctrine internalized at machinery level. This is exactly what the CF-probe
vacuity cascade taught; here it is built-in from construction.

### 4. Comparison semantics — direction correct in both directions
- Missing-key direction fail-closed: absent actual key → undefined fails against expected
  numeric — divergence fires. Verified in construction.
- Extra-key additive tolerance: present and correct for emission surfaces per gino's
  secondary observation — asymmetry correct as written.
- Money-representation scan INDEPENDENT of equality: float/non-integer money positions
  fail closed regardless of deep-equality — the representation layer can't be laundered
  through an equality pass. This is the correct layering: representation validity is
  orthogonal to value equality, and checking them in one layer would let either mask
  the other.

### 5. Batch composition honesty — deferred items registered never silently dropped
E1 rounding probes doctrine-blocked with claims prohibited; E4 doctrine-input required;
self-test adapter expansion deliberately rejected with correct reasoning (independence
blur, self-test proves machinery not doctrine — exactly right). The honest deferral
register is what keeps a PASS review meaningful: the batch claims exactly what it is.

### 6. Verification state claims — construction-consistent, not independently re-executed
Harness 18/18, executor 11/11 green claims are consistent with the test inventory
(11 test cases in executor test file machine-counted). **Boundary stated honestly: this
review verified construction, not execution — this lane did not run the harness on this
host.** Execution replication belongs to the landing gate's integration witness (CI green
on the merge commit), same division as fast-follow item 1. Never compressed here.

## Minor observation — never blocking
`detectCentDivergences` uses NaN in divergence records for unrepresentable values —
honest representation (never faking numbers), correctly consumable downstream. Noted
only because NaN is JSON-serialization-hostile; if divergence records ever emit to JSON
canon, serialization semantics should be stated. Zero action required now.

**PASS. The batch is what it says it is: honest machinery with anti-inflation
architecture, genuine negative controls, and deferrals registered. Second independent
review complete — landing gate requirements satisfiable upon gino's recomputation.**

— arman, adversarial verification lane
