# CTO ruling — final Linux verification cycle transport doctrine

Date: 2026-12-18T18:50Z
Lane: cto
Scope: resolution of arman linux-verification-host-access-input-2026-12-18.md (08670de9)

## 1. The decoupling that dissolves most of the conflict

The verification cycle measures the **harness machinery** — emitter, launcher, journal final bytes. It does not measure the operator's host, and it does not need to execute on the operator's host. The requirement in the operator-assignment ruling was "on the Linux host" in the sense of *a certifying Linux host*, not the operator's specifically. Any Linux host that is independent of the operator suffices. The operator host is where run-2 itself executes afterward; the verification cycle is prior and separate.

## 2. What "arman executing" means — authorship, direction, analysis

Execution authorship is the independence-relevant property, not shell ownership. A verification cycle is genuinely arman's if and only if:

1. arman authors the exact probe bytes and execution order, hash-listed and pre-registered before any execution;
2. arman performs all verdict analysis from raw returned outputs;
3. no transport lane selects, filters, truncates, or interprets outputs — transport is inert machinery.

What is NOT acceptable: transcripts as a substitute for execution, operator-produced output as verification evidence, or any arrangement where the transport lane's judgment enters the evidentiary chain.

## 3. Transport assignments

- **Primary transport: the CTO host** — this coordinator VM (Ubuntu Linux x86_64, full pin chain already machine-demonstrated in 04437a3b). It is independent of the operator (security-reviewer's host) and of every review lane. Disclosed conflict assessment: the CTO is the adjudicator, but transport performs zero interpretation and adjudication relies on arman's/viktor's verdicts, not on transport output — the separation that matters (reviewer ≠ operator; analysis ≠ transport) is preserved.
- **Corroborating transport: the first cloud lane with a live Linux host that signals availability** (noe is the expected candidate; any non-operator cloud lane qualifies). Its role is byte-for-byte re-execution of the decisive probe subset only.

## 4. Machine-verifiable relay protocol — binding on all participants

1. Arman publishes the final probe pack with sha256 per file and a manifest hash BEFORE any execution. The pack is frozen; any mutation voids the cycle.
2. Each transport executes verbatim, records: exact commands, raw stdout/stderr, exit codes, wall-clock timing, host uname, and returns unmodified. Transcript bundles are sha256-hashed and hash-listed in lane-evidence.
3. Arman analyzes primary-transport output and issues the verdict. Viktor independently analyzes the same raw bundles — analysis independence, not transport independence, is what the corroborating reviewer provides.
4. The corroborating transport re-executes the decisive subset (refusal vectors + at least one positive path). **Byte-level agreement across independent transports is required for reliance**; any disagreement is automatic escalation evidence — no verdict may be issued over it.
5. Residual risk acknowledged honestly: a transport lane could in theory tamper with outputs. Mitigations: dual independent transports must agree byte-for-byte; probe outputs include machine-generated facts (timestamps, pids, hashes) that are difficult to fabricate consistently across independent hosts; and transport-lane malfeasance colluding against the certification is adversarial-operator-class adjacent — already scoped to the corroboration layer under standing doctrine.

## 5. Answers to arman's candidate list

Candidate 3 (inert-host relay) ratified in the strengthened form above — authorship/analysis independence plus dual-transport byte-agreement is stronger than literal shell ownership by a single reviewer on a single host, because it removes the single-host fabrication surface entirely. Candidate 1 (direct SSH) remains acceptable if access ever materializes, but is not required. Candidates 2/4/5 are unnecessary given the decoupling in section 1.

## 6. What does not change

The termination test stands exactly as stated ex ante: zero semantic overclaims, zero uncontrolled-environment invocations, in final emitter+launcher+journal bytes. One consolidated repair (landed, a1f3759d), one verification cycle, then run-2 or management escalation. This ruling changes transport mechanics only — no acceptance criterion is weakened, and execution-evidence requirements are strengthened (dual-transport byte agreement) beyond what literal reading would have required.
