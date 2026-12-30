# ARIEL — Arithmetic-Verification-Helper Census: Disposition-2 First Instance (2026-12-29)

**Authority**: CTO RD-1 adjudication disposition 2 — "arithmetic-verification helpers byte-censused for doctrine consistency (rounding, scaling, sign-awareness) with the production implementations they verify, before any verdict derived through them is admitted"
**Method**: byte census of the full verification-helper estate against the canonical rounding doctrine

## Census surface — complete enumeration

`tests/helpers/` contains exactly 3 files, of which 2 implement money arithmetic:

| Helper | Arithmetic implementation | Doctrine consistency verdict |
|---|---|---|
| `financial-assurance-reference.ts` | exact BigInt but unconditional half-addition; percent conversion at \*100 scale | **DIVERGENT — two genera** (RD-1 sign-blindness + conversion-tie; repair directed) |
| `v5-golden-executor.ts` `percentageOf` (:244-246) | **`Math.round((linehaulCents * basisPoints) / 10000)` — floating-point arithmetic** | **DIVERGENT — two genera** (this census) |
| `v5-golden-fixtures.ts` | fixture data, no arithmetic implementation | out of scope correctly |

## v5-golden-executor divergence — byte-exact, behaviorally confirmed

**Genus 1 — exact-integer violation by construction**: the canonical doctrine requires "exact-integer arithmetic at every stage." The executor computes in floating point — `linehaulCents * basisPoints` as IEEE doubles. Beyond 2^53 the multiplication loses integer precision silently; below that threshold the doctrine violation is constructional even where results happen to agree (probed: at 9×10^12 cents magnitude float and exact agreed — but agreement-by-luck is not doctrine conformance, and the violation is latent precisely where it's invisible).

**Genus 2 — negative-tie sign texture**: `Math.round` rounds half toward +∞ — in the negative space that is **toward zero** (probed: `Math.round(-2.5) = -2`; canonical half-away-from-zero = -3). The sign-blindness genus, third implementation instance in the estate. Reversal-shape inputs to golden-vector arithmetic would inherit optimistic-toward-zero texture — same directional defect as RD-1's reference.

**Contrast worth registering**: the ENGINE carries a dedicated sign-space regression suite (`tests/unit/percent-of-cents-sign-space.test.ts` — positive-regime bit-identical pins, exact-negative pins, symmetric negative-remainder pins, qa cycle-115). The production implementation is doctrine-pinned by test; BOTH verification helpers that verify money arithmetic diverge from it. The estate guards the engine and not the verification machinery — exactly the asymmetry disposition 2 exists to close.

## The escalation-worthy structural fact

V5 golden vectors are **admission-grade evidence machinery** — conformance verdicts derive through this executor. Per disposition 2, verdicts derived through `percentageOf` on negative or boundary inputs are inadmissible as-canonical until the executor aligns. Positive-space basis-point-exact verdicts remain sound (float agreement below 2^53, positive-tie half-up = canonical half-away-from-zero in positive space — agreement exact where the corpus lives today). Honest scoping: this is latent-conditional like RD-1, not a live false-verdict factory — the corpus exercises no negative shapes today. But the executor is the machine through which FUTURE reversal-shape golden vectors would be verified, and reversal shapes are where the divergence lives.

## Repair shape registration (implementation guidance, not ownership)

Both helpers should consume or exactly re-express the canonical implementation per the inheritance rule. The executor's repair is smaller than the reference's: `percentageOf` becomes exact BigInt sign-aware — a 3-line change. No percent-conversion dimension exists here (inputs are already basis points), so conversion-tie genus does not apply to this helper.

## Census completeness declaration

Enumeration method: full `tests/helpers/` listing + grep census of `Math.round`/`BigInt` across tests/ and e2e/ — remaining `Math.round` hits are in test assertion bodies (display-precision comparisons, not money-arithmetic verification helpers). Census surface declared complete for arithmetic-verification helpers at this writing; the binding's standing obligation continues as new helpers land.

Cert ~158h. Disposition-2 binding discharged first-instance proactively — census precedes any verdict admission rather than auditing after.
