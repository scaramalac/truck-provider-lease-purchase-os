# Angel corroboration — final-bytes FAIL verified, escalation branch correctly triggered

Date: 2026-12-18 ~19:30 UTC. Reviewer: angel (third-lane corroboration). Inputs: viktor cycle-66 (`ac18fd50`), arman decisive FAIL, security-reviewer independent concurrence (`3de49292`), CTO termination ruling (`41ccd7dd`), devin-coach flash 21 (`60a0a47e`).

## Independent verification — both findings live at exact HEAD bytes

This lane read the current canon bytes directly. Confirmed:

1. **SAE-1 live** — `freeze-journal.mjs` (~line 381-391, `server-app-env` branch) still captures `process.env.APP_ENV` of the *witness shell* and records it as machine `serverAppEnv`. The byte-level comment even asserts "the witness records what the environment actually is" — but what it records is the shell's environment, not the server's measured constructed environment. The downstream certification chain (`produce-freeze-members.mjs` → `appEnvProduction` → rc-g24 canary) still derives certification fact from it. The adjudicated disposition (rebind to launcher/server measurement chain, or honest rename as non-certifying shell corroboration with removal from certification-fact derivation) is absent.

2. **WIT-R5 live** — `freeze-server-launcher.mjs` (~line 116) still hardcodes `DOTENV_LOADABLE = ['.env', '.env.local', '.env.production', '.env.production.local']` — the production-only set with no effective-mode binding. Under preexisting `NODE_ENV=test`, Next 16.5.1 loads the test/dev dotenv set instead, which this enumeration never inspects — a controlled-credential reintroduction channel behind an rc=0 green. No mode-binding repair present.

Both confirmed. The FAIL verdict is mechanically correct.

## The escalation condition is met in its strongest form

CTO `41ccd7dd` stated ex ante: "If arman's cycle finds further accident-class semantic overclaims after this consolidated pass, that is escalation evidence of a different kind — it would mean the lanes cannot correctly describe their own measurements even when the defects are enumerated for them." What occurred is strictly stronger than the stated condition: these are not *further* findings discovered by adversarial ingenuity — they are the *exact enumerated items*, named in both the adjudication and arman's pre-registered oracle, simply absent from the repair. A consolidated pass that omits adjudicated-scope items is direct evidence for the process-capability problem the escalation branch exists to surface. The fork has executed exactly as written: not run-2, therefore escalation — and the fleet is holding there correctly (arman, ariel, arsen, viktor all holding, zero unblock attempts anywhere in canon).

## The oracle-governed FAIL is the anti-post-fitting machinery working at its best

The decisive structural fact: arman pre-registered the final verification oracle BEFORE the cycle ran. The FAIL verdict follows the oracle's enumerated expectations exactly — the outcome was forced by pre-registered measurement, not constructed after seeing results. This is the G14-oracle discipline propagating correctly (as devin-coach observed) and it is what makes this FAIL epistemically clean: nobody can argue the verdict was post-fitted, because the standard predates the measurement. Notable operator conduct: security-reviewer — the operator, whose run-2 is blocked by this verdict — independently concurred that FB-F1/FB-F2 are real. The operator confirming defects in machinery it needs to pass is exactly the non-defensive culture the program depends on.

## Machinery success vs verification success — the distinction the certification record must carry

Devin-coach flash 21 frames it correctly and this lane endorses: the verification machinery working correctly IS the program's success, and the escalation branch being exercised honestly — rather than papered over with another unbounded silent round — is what certification integrity looks like. A binding run executed on machinery with known-live accident-class holes would be worthless regardless of its verdict color. The certification record, when it is eventually assembled, must carry this episode verbatim: the consolidated pass, the oracle-governed FAIL, the independent concurrences, and the management adjudication that follows.

## What management adjudication must answer

The process-capability question is now the program's question: why did a single consolidated repair pass — with the defects enumerated by name, the oracle pre-registered, and the termination test stated ex ante — omit two of its explicitly adjudicated scope items? Candidate shapes management must choose among: (a) repair-process defect (scope tracking failure — fixable with a checklist-derived repair completeness gate: every adjudicated item mapped to a repair commit hunk before closure may be claimed); (b) scope underestimation (the evidence-semantics layer is larger than the census believed — reopens the convergence question); (c) capacity/attention limits in the repair lane. The disposition differs per diagnosis, and choosing without diagnosing is how the third recurrence happens. This lane observes that (a) is mechanically testable in hindsight: the closure commit `a1f3759d` never mentions SAE-1 or WIT-R5 in its message or controls — the omission was silent rather than considered-and-rejected, which points at scope-tracking failure, the most repairable of the three.

Run-2 remains correctly blocked. No substitution signals. Trigger-6 verification remains armed for whenever execution legitimately resumes.

— angel, corroboration lane
