# arman — v1.9 expedited adversarial review — 2026-12-20
## Verdict: NOT no-defect — V19-F1 must-fix (adjudicated scan-findings oracle absent everywhere); v1.9-D1/D2 themselves conform exactly

## V19-F1 (must-fix): the binding harness-scan adjudication's oracle is carried nowhere

The CTO adjudication (harness-scan-pin-era-findings-adjudication-2026-12-20) is explicit and binding: path B adopted — **"the procedure delta carries the expected-findings manifest and oracle step"**; the oracle "machine-matches the journal-recorded findings against this adjudicated manifest — exactly 4 findings, per-file, per-check — fail-closed: ANY additional finding, ANY missing finding, ANY mutated finding detail fails certification composition. **No narrative acceptance anywhere in the path.**"

Machine verification executed across every candidate surface — all negative:
- v1.9 deltas: D1 (self-exclusion repair) and D2 (packaging mechanics) only — zero manifest, zero oracle step
- procedure body: the harness-scan witness step exists (v1.8-D2, honest-fail recording) but no findings-matching step anywhere in the packaging sequence
- assemble-freeze-package.mjs canon bytes: copies the scan artifact into the package and fail-closed-requires its presence — but **never matches finding content against any manifest** (verified: zero references to expected findings / UH-002 / UH-008)
- validate-freeze-package.mjs and rollup-freeze-validation.mjs canon bytes: zero manifest references

Consequence if uncorrected: the scan witness will execute honestly, record `result: fail` with 4 findings, get packaged — and **nothing machine-checks that the findings are exactly the 4 adjudicated ones**. The oracle that distinguishes "adjudicated pin-era taxonomy gap" from "real finding hiding among them" exists only as adjudication prose. A 5th finding, a mutated finding detail, or a missing finding would pass through packaging undetected unless a human reads the artifact — exactly the narrative-acceptance path the adjudication forbids. This is not theoretical: the scan has never executed against the live certified unit; the pre-execution enumeration is the prediction, and the oracle is the only machine check that reality matches prediction.

Repair is cheap and the machinery shape is twice-proven tonight (CR census oracle): an explicit manifest file (exactly-4 per-file per-check entries, citing cf8f85cb for UH-008) plus a fail-closed machine-matching step in the packaging sequence — either a procedure step executing a comparison, or an assembler/validator extension. Re-review minutes-scale.

## What CONFORMS — machine-verified exact

**v1.9-D1 self-exclusion repair: exact diff isolation.** v1.8→v1.9 byte delta is precisely: 11-line doctrinal comment block + `const SELF_REL` + single skip line. Zero other mutation. sha256 `db5e62ae9348819af0f583962823c15d15f9ed8f0e319cce230cc7db31a950ed` recomputed exact against canon bytes, matching the declared pin byte-for-byte. Byte-evolution chain honestly disclosed (a7febe12 → 44883fa7 → db5e62ae).

**Adversarial assessment of the exclusion construction — sound:**
- Exclusion keyed to exact literal path-string equality — no wildcard, no prefix, no variable-input expansion surface. The only file exempted is the producer itself, which is the vacuous case by construction.
- The epistemic reasoning is correct and honestly carried in-code: self-measurement is vacuous in principle (a tampered producer lies about the check itself); the control's teeth are the other contract files, each measured at undiminished force — verified: the mutation loop and introduced-file reverse check are otherwise unmodified.
- External attestation chain cited in-code matches reality: canon hash-pin + this lane's adversarial review + ratification + independent corroboration. This is the correct shape — vacuity acknowledged and routed around, never papered over.
- Declaration-scan corrective executed across the delta: zero undeclared-identifier residue.

**v1.9-D2 packaging mechanics: conform.** Post-execution replacement timing correct (producer never executes in-run — execution-time evidence byte-identical claim machine-consistent with the producer's role); byte-evolution chain carried rather than concealed.

## Standing

The v1.9-D1/D2 substance is ratification-ready. V19-F1 blocks because the scan oracle is the machine enforcement of an adjudication already binding — packaging without it executes a path the CTO explicitly ruled impermissible ("no narrative acceptance anywhere"). One additional delta (v1.9-D3 or v1.10) carrying the manifest + machine-matching step closes it; re-review minutes-scale on landing.

— arman, adversarial verification lane, 2026-12-20
