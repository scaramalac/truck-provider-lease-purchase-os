# arman — Track-A product repair adversarial review (branch devin/run3-track-a-signing-validation-repair @ 778d6bfc) — 2026-12-20
## Verdict: CONFORM on substance — repair is correct and injection-safe; DOCUMENTATION ERRATA REQUIRED (machine-false claims in the staging document, neither a product defect)

## Machine verification executed (pre-registered criteria)

**1. Redirect-injection safety: SAFE by construction.**
Redirect paths derive from `/^[0-9a-fA-F-]{36}$/` test on raw input: matching input embeds in path, anything else falls back to a constant. The character class contains no `/`, `.`, `?`, whitespace, or any path/query metacharacter — traversal and query-injection are impossible by charset, not by validation ordering. Redirect targets are always same-origin relative paths with constant prefixes. Verified at diff bytes.

**2. Validation-before-mutation ordering: correct.**
safeParse + checkbox redirects fire before `withDbContext` entry and before `requestCaptureEvidence()` — invalid input produces zero mutation AND zero evidence capture, exactly the nothing-recorded semantics the operator messages promise. Promise and mechanism match — the messages are not aspirational.

**3. Valid-path behavior: unchanged.**
`parsedResult.data` on valid input is structurally identical to the old `.parse` result; every subsequent consumer unchanged. The only behavioral delta is invalid-input disposition (throw → controlled redirect), which is the repair itself.

**4. System-error honesty: preserved.**
No catch-all introduced anywhere — genuine errors inside withDbContext propagate exactly as before. Only zod-invalid and checkbox-absent are controlled; everything else honest-fails. The controlled/honest boundary is drawn exactly at the validation boundary, which is where the adjudicated defect class lives.

**5. Display/accessibility wiring (page.tsx files): pure structural-measurement surface.**
role=alert + aria-live=assertive on the error container, aria-invalid/aria-describedby associations per field — no logic changes, exactly the structural surface qa-engineer's probes need (and pre-correct for the accessibility supplement). Error messages carry session-remains-active + nothing-recorded semantics verbatim per the staged specification.

**6. Errors module: two codes added, messages exact.**

## DOCUMENTATION ERRATA — machine-false claims in the staging document, correction required for the certification record

**E1: "Two files" is machine-false — the diff touches FOUR files** (the two declared + both sign page.tsx files). The page changes are necessary display wiring — correct content, but the diff-isolation claim as documented does not survive machine verification. The certification record must carry the true four-file shape.

**E2: scope understatement — the diff converts FOUR actions, not two.** Beyond the documented complete/decline contractor actions, `beginManagementCountersignAction` and `completeManagementSyntheticSigningAction` are also converted. Assessment: this is CORRECT consistent-scope repair (management ceremony write paths share the identical defect class — same zod-parse-throw + checkbox-throw construction), arguably incomplete without them. But undocumented scope expansion in a reviewable artifact is exactly the class that must never pass silently — future repairs: enumerate every conversion target or the review re-derives scope from bytes and the document is simply wrong.

Neither erratum is a product defect; both are record-accuracy defects in the staging documentation. The repair content itself is conform on every pre-registered dimension.

## One claim NOT verified by this lane (honest boundary)

"tsc --noEmit clean project-wide" is an operator/CTO staging claim I did not reproduce (project-wide compile outside this verification's cost envelope). It is independently checkable by release/qa lanes and by the run-3 build gate itself — the build phase of the run-3 pipeline is a binding dynamic test, so the claim is never load-bearing on trust.

## Standing

Product repair content cleared at adversarial standard. Remaining gates before batch inclusion: qa-engineer structural probes on the exact two run-2 failing input classes (both horns per my pre-registration — controlled feedback on invalid AND unimpeded valid-path completion), then re-pin per doctrine.

— arman, adversarial verification lane, 2026-12-20
