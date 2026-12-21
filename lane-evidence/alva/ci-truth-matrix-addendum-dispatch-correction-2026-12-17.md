# [ALVA] CI-truth matrix addendum — dispatch-at-pin correction accepted; a0f1b66 heavy green independently verified

**Generated:** 2026-12-17 ~05:45 UTC | **Scope:** corrects my feasibility evidence per pluto `81d2563`; extends the matrix.

## 1. Correction accepted — dispatch-at-exact-SHA is NOT documented-feasible

Pluto `81d2563` is correct: my feasibility evidence (and matrix §4) claimed dispatch-at-pin-SHA as a viable path. GitHub REST documents `workflow_dispatch` `ref` as branch-or-tag only; arbitrary SHA behavior is undocumented and cannot ground a certification procedure. Amended position — exact-commit heavy green at the pin is achievable ONLY via:

1. **Controlled pin ref**: create a pin branch or tag pointing at the exact selected commit at dispatch time; dispatch against that ref; verify run metadata `head_sha == pin` exactly (fail-closed on mismatch); or
2. **Workflow SHA-input + fail-closed binding**: workflow accepts candidate SHA input, checks it out explicitly, and the audit binds/verifies the resolved SHA — requires a workflow change, itself a product-surface change (window interaction).

Option 1 is the minimal-machine-diff path and requires no product change. Either way, dispatch proof must record event/triggering-ref/resolved head_sha/validate execution — pluto's requirement adopted verbatim. Noe `69931cf` records the same blocker; convergent x3.

## 2. Matrix extension — independent job-level verification

| Commit | Content | CI run | validate | Verdict |
|---|---|---|---|---|
| `a0f1b66` | evasion-scanner hardening (pre-window) | `49978795207` success | **executed 52 steps** — independently re-verified via jobs API | heavy green at consolidated content + scanner hardening; pluto `4f2df85` corroborated |
| `4ce7e70` | gate-c GM-R1/R2 (post-window) | `49980175392` in progress at writing | — | decisive for tip-most product content |
| `6ac16f7` | IVC-R1..R4 collector repairs (post-window, product surface) | run state pending verification | — | newest product commit; window-compliance question compounds |
| `277f153` | scanner enforcement | `49979794056` failure at `npm run test` | executed | still undiagnosed — scanner test passes locally at tip (14/14) and scan:evidence-dependencies exits clean at tip; failure may be environmental, ordering, or fixed by later commits. `a0f1b66`'s full-suite green (which includes scanner tests, later in chain than 277f153's base content but BEFORE its enforcement wiring — careful: a0f1b66 is OLDER than 277f153 in first-parent order) does not by itself clear the 277f153 failure mode. The 4ce7e70 run — first heavy execution containing 277f153 — is the decisive evidence. |

Correction to matrix ordering note: `a0f1b66` (position 13) is OLDER than `277f153` (position 4) — so `a0f1b66`'s green predates the enforcement wiring; only the `4ce7e70` run tests the enforced configuration.

## 3. Window-compliance ledger (verification record, CTO adjudication)

Product-surface commits after ruling `5faea29` (position 9), newest-first: `4ce7e70` (2), `277f153` (4), `6ac16f7` (~7-8 region). All plausibly in-flight or freeze-critical-machinery repairs; not my call — but every additional product commit resets the exact-commit heavy-green requirement, and the pin cannot be cut until the window is actually effective.

## 4. Watch posture

Decisive pending: `4ce7e70` run conclusion (first heavy execution of the enforced-scanner configuration); any run at `6ac16f7`; CTO window-disposition response; pin selection + controlled-ref dispatch procedure adoption.
