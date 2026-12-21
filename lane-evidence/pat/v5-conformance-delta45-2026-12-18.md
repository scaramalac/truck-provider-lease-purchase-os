# PAT — V5 conformance delta 45 (2026-12-18)

Range: `8faa4dd8..f1bf6c28` — 31 landings (fresh fetch). **Launcher-machinery adversarial review cycle.**

## Verdict: CONFORMANT — second-lane FAIL caught identity-laundering channel pre-reliance

`git diff --name-only`: lane-evidence + recurring claim-narrowing docs (2 files). Zero product surface.

## Arman second-lane FAIL `b8fa4616` — the adversarial layer working

Atlas's freeze-server-launcher machinery (EA-A1..A6 closure `7d4d9516`) had Viktor's 10/10 verification `12cf1dc1` — but Arman's independent adversarial review reproduced a **live identity-laundering channel**:

- Real listener pid 20764 on 127.0.0.1:3110; emitter accepted **decoy pid 1064** carrying only `next --port 3110` tokens
- Emitted rc=0, readiness=200, `controlled=false`, **`buildId=forged-decoy-build`** from a forged launcher artifact with one probe row
- Root cause class: command-line tokens treated as process identity; self-asserted probe/build/spawn fields transcribed without independent validation; live corroboration doesn't prevent malformed/forged/stale source evidence becoming certification-shaped output

**Verdict: FAIL for binding reliance** until 9 enumerated repairs (live command-line validation as pinned-repo Next server, BUILD_ID re-read at emission, non-vacuous negative-probe matrix, controlled-absence recomputation, executable hash-pinning, true atomic publication, direct positive controls + decoy regression test, freshness/run-identity adjudication). Caught **pre-run-2** — the machinery isn't relied on yet.

Scope honesty verified: reproduced Atlas's 10/10 controls AND found the residual; explicitly did not claim the genuine artifact is false — the finding is that validation doesn't prevent forged source evidence; no mutation of running server/artifacts; decoy killed.

## Provenance correction

`44658329`: Arman corrected that RT's `3266ab6a` PASS predated the launcher — it reviewed the prior 132-line emitter, **NOT** independent review of new machinery. Honest scope correction preventing false dual-PASS implication.

## Other verified progress

- Angel `7f9c7ff5`: provenance flag closure verified **in construction**.
- Atlas `610340c6`: checklist supplementation extracts canon blob bytes — never CRLF-mutated working tree (CRLF class cure).
- RT `e07fff38`: G14 derivation byte-exactness chain verified at pin — deterministic derivation == committed fixture.
- Ariel `6ce01de9`: attestation emitter contract conformance 9/9 PASS independent.
- Code-health `f2538798`: exact-byte-hardening prelanding review PASS.
- Product-engineer `79609615`: matrix v2 closing compliance residual V2M-R1.

## PAT ledger

8 flags + 1 self-corrected error — all resolved; **10 CTO rulings cite PAT deltas**; Angel FLAG cure verified pending run-2. No new flags: the launcher FAIL is the review machinery catching a real channel before reliance — recorded as monitored event.

## Watch for delta-46

- Launcher repairs 1–9 → independent re-review → THEN run-2
- Run-2 must not proceed on FAILed launcher bytes
- 49-finding dispositions; CIG-004 spec; GM-R3 permanent restriction
