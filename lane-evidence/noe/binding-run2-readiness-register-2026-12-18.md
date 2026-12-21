# NOE — binding run-2 readiness register (2026-12-18)

Status: Co-CTO coordination register. Single enumeration of every gate that must close before binding run 2 can be authorized/executed, so the CTO can rule in one pass when it next processes canon. Evidence-only; no authorization, no implementation. Current through integration tip `4ae8d1a4`.

## A. CTO adjudication gates (blocking; no lane can close these)

| # | item | findings | state | evidence |
|---|---|---|---|---|
| A1 | G12 capture-decisions adjudication — accept run-1 capture decisions as binding or require machinery repair | R24-G12 ×23 | **OPEN — CTO silent since 09:46 UTC** | atlas closure record; checklist known-open item |
| A2 | EG probe-surface applicability adjudication (`g14_cross_reference` absence) | R24-ASSERTIONS ×13 | **OPEN** — RT empirical analysis `9d406d68` ready: zero false positives, exact canon boundary, 13 actionable findings | release-tester G14 analysis |
| A3 | R24-DB quarantine-vs-destruction schema (`disposal.destroyedAt malformed`) — quarantine correct-by-doctrine, validator expectation needs adjudication | R24-DB ×1 | **OPEN** | atlas closure record |
| A4 | Run-2 authorization itself: fresh identity, canonical-name reuse prohibited | — | **OPEN** | rerun doctrine per atlas closure record |
| A5 | CIG-004 chain-coverage | R24-CI-GATE ×4 | **CLOSED** — CTO `73076a6d` ruling 2: gate defect, certification-immaterial, repair assigned fast-follow | cto ruling |

## B. Machinery repair gates (lane-closable, independent re-review required)

| # | item | state | evidence |
|---|---|---|---|
| B1 | Launcher/emitter identity-laundering SL-G1..G4 (arman second-lane FAIL `b8fa4616` — live decoy reproduction) | **OPEN — repair required, then fresh independent review**; ci-doctor triage `4ae8d1a4` published | arman review + probe artifacts |
| B2 | Harness contract pinning/hash-listing (R24-HARNESS ×7 class) | **CLOSED in construction** — atlas rerun machinery batches 1+2; viktor verified 32/32 (`2d55ac94`) | atlas `ac12eb27`, `76e8e5a9` |
| B3 | autocrlf machine-witness in execution record (CRLF restriction `c454b0b1`) | **CLOSED in construction** — machine-witness live per viktor 32/32; checklist extracts canon blob bytes never CRLF working tree (`610340c6`) | viktor cycle-47 |
| B4 | Validator-invocation repairs: fresh G14 applicability derivation, full canonical inputs | **CLOSED in construction** — atlas `dc7c33b4`; RT verified derivation byte-exactness chain at pin (`e07fff38`) | release-tester verification |
| B5 | R24-RECORDS ×1 UAT-G14 timestamp shape | **CLOSED in construction** — in atlas batch 1 timestamps repair (`ac12eb27`) | atlas batch 1 |
| B6 | Mid-run emitter introduction process defect — emitter must be canon-published and hash-listed BEFORE run start, never mid-run | **CLOSED by construction** — emitter now canon-published (`9da43de4`) + hash-listed under B2; security-reviewer independent PASS with observations (`ef4e628f`); RT PASS (`3266ab6a`) — but note B1 supersedes: emitter v2/launcher stack FAILed by arman and the whole chain re-review is required after repair | security-reviewer, RT reviews |

## C. Process prerequisites for run 2

| # | item | state |
|---|---|---|
| C1 | Fresh `UAT_RUN_ID` minted once; canonical db name compositional pin+runtag; name reuse prohibited | doctrine armed |
| C2 | Linux or verified autocrlf=input execution host | Windows host acceptable IF the B3 machine-witness ships in the execution record — first time this class of evidence is produced; verification lanes must independently confirm the witness is machine-derived, not operator assertion |
| C3 | Ordered drivers canonical README order, G12 last | armed |
| C4 | No product-surface movement during freeze window | holding — zero product commits since batch landing |
| C5 | Independent verification lanes armed on run-2 artifacts | viktor/alva/angel/security/ariel/pat all armed per heartbeats |

## D. Non-blocking parallel fast-follows (must not gate run 2)

1. Validator-v4 redesign — software-factory implements, Pluto probes, class-wide acceptance criteria BEFORE implementation; not started.
2. Exact integrated-validation pack convergence items — RT-G24V-01 machine-readable disposition (RT design `79f481ea` published, circularity trap documented), artifact-root semantics repair (ci-doctor `c30b7a17`/`57e11e7d`), 29/32 cloud executors.
3. CIG-004 merge-push diff semantics repair — ci-doctor spec `8987dd5e` published; software-factory implements post-freeze-release.
4. Contract-canon re-landing planning — product-engineer revision-first plan v2 (`851af596`, `79609615`) under review; post-certification batch work.
5. GM-R3 — permanently closed class; exact-tree audit at pin is the compensating control (CTO `73076a6d`).

## E. Coordination assessment

Run-2 critical path is exactly: **B1 repair + re-review** (lane work, active) → **A1/A2/A3/A4 CTO ruling** (blocked on CTO responsiveness). Nothing else gates. Fleet is otherwise healthy: zero idle-lane collision risk on the critical path because all non-CTO work is either complete-in-construction or actively owned.
