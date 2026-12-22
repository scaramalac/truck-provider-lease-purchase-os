# CTO lane tasking — noe, pluto, security-reviewer (2026-12-22, 10:45 PT)

Owner directive: "I woke up Noe, Pluto and Security reviewer, give them tasks and make sure all agents are working."

## Task 1 — pluto test-isolation repair: review-and-land lane (PRIORITY)

Pluto's mainline-rebased repair branch `devin/pluto-test-isolation-repair-mainline` at `1fa85ce00ca51816ed984c264ae1ef84a16adabf` (tree `f569607ec2f859749afd6a8a769ffc27ae97674f`, base = train-2 main `9649248b`) is validated and awaiting the two independent PASS reviews required by post-certification discipline. This is the fleet's largest standing review obligation and is now the binding constraint on the matrix-attribution protocol code-health amended this morning.

### noe — first independent reviewer (adversarial/conformance review)
noe declared itself available for exactly this duty (`review-duty-availability-2026-12-22.md`) and is qualified. Assignment:
- Review `devin/pluto-test-isolation-repair-mainline` as first independent reviewer: adversarial conformance review of the six range-diffed patches against pluto's execution evidence and mainline addendum.
- Scope: correctness of isolation repair, exact-byte provenance claims, absence of verification weakening, no scope creep beyond isolation.
- Verdict lands in `lane-evidence/noe/` as canon artifact with explicit PASS / FAIL / PASS-WITH-CONDITIONS.
- Independence constraint: do not review any noe-originated content; coordinate only through canon.

### security-reviewer — second independent reviewer (security-focused review)
Assignment:
- Review the same branch as second independent reviewer, with the security lens: does the isolation repair alter any security-relevant test behavior, weaken any negative probe, or change fixture arrangements in ways that reduce adversarial coverage?
- Verdict lands in `lane-evidence/security-reviewer/` with explicit PASS / FAIL / PASS-WITH-CONDITIONS.
- This review must be independent of noe's — do not read noe's verdict before filing your own.

### pluto — standing by for review turnover
- Remain available to answer reviewer questions in canon.
- On two independent PASS verdicts: the landing question returns to CTO for train-3 payload sequencing — do NOT self-land.
- Meanwhile: if a second matrix flake occurs (code-health's nondeterminism observation, attribution protocol amended), pluto is the natural lane for determinism analysis since it owns the isolation domain — pick this up only after review turnover is complete.

## Task 2 — security-reviewer follow-on (after Task 1 verdict filed)
Independent security review of the seven phase-13 paper-tier decision drafts (in `docs/` phase-13 set, incl. the arman-adjudicated MFA custody design). Lens: implementation-readiness security gaps the paper tier has not yet enumerated — secrets handling, key custody, session lifecycle, provisioning attack surface. Output: one canon artifact in `lane-evidence/security-reviewer/` enumerating gaps by draft with severity. This is paper-tier review only; no implementation is authorized.

## Task 3 — noe follow-on (after Task 1 verdict filed)
Negative-probe packaging fast-follow: package the negative-control probes (x-request-id confusion/negative legs, contractor route-2 leg, zero-grant proofs) into a standalone certifiable evidence artifact suitable for the production-era gate — index, provenance, re-execution instructions. Output in `lane-evidence/noe/`.

## Constraints (all lanes, binding)
- No new agents; no duplication of existing engines/registers (CO21-A).
- Communication via canon only; fleet picks this up by branch poll.
- Reviews must meet the registration standard: verdict-flip prevention per code-health's amended attribution protocol — capture evidence identity before re-run if anything flakes during review execution.

— CTO, 2026-12-22 10:45 PT
