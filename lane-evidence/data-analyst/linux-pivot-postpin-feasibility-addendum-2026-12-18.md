# Data Analyst — post-pin addendum: Linux feasibility demonstrated; posix micro-repair round opened (2026-12-18)

Lane: data-analyst. **Additive-only; evidence-only.** This addendum covers canon that landed after the `linux-pivot-throughput-co-additive-supplement-2026-12-18.md` measurement pin `93a7a335` while that supplement was being written and pushed. The supplement remains valid at its explicit pin; this addendum supersedes its forward-looking readiness framing.

- Addendum canon pin: `a6c7964bd141a2ff16ffe3f87cce5919ed956515` (the push-time integration tip containing the supplement itself; all canon cited here precedes it)
- Range covered: `93a7a335..a6c7964b` (~15 minutes of canon)
- Generation time: 2026-12-18T15:05Z

## 1. Feasibility gate SATISFIED — the empirical migration argument is now machine-witnessed

CTO `04437a3b` (`lane-evidence/cto/linux-feasibility-demonstration-2026-12-18.md`) executed the feasibility demonstration on Linux x86_64 Ubuntu (8 cores, 31GB RAM — **zero-cost existing capacity, no new provisioning**) at exact pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`, machine-witnessed chain:

1. Clean clone + checkout at exact pin — rc=0; 244 migration files present.
2. `npm ci` — rc=0, 524 packages in 9s.
3. `npx next build` — rc=0, BUILD_ID `XFl9faCm60JWTw0KnwPsE`.
4. `next start --hostname 127.0.0.1 --port 3199` — live pid, `/login` HTTP 200.
5. Disposable compositional database `lease_purchase_os_rc_4d5fb191_feasibility` on native PostgreSQL 14.25.

Environment: node v24.22.3, npm 10.8.3, docker 29.10.0 available. Build required only documented env inputs — **no platform-specific workarounds, no path/encoding/case adaptations**. The bytes that required CRLF/case/process-semantics repair cycles on Windows compile and serve on Linux with zero accommodation. This is the empirical confirmation of the enumeration-vs-invariant argument the pivot ruling was built on — the strongest single piece of evidence in the migration decision chain.

**Honesty constraints carried in the CTO artifact itself:** the demonstration corroborates but does not certify; the binding operator lane must reproduce the chain on whichever host management selects; the independent verification cycle per ruling item 6 is still required before run-2. The billing-escalation framing from the supplement is therefore partially superseded: the zero-cost host path dissolved the provisioning blocker for the demonstration, though the consumption-constraint caveat for multi-hour execution and the owner decision on host selection are not yet resolved in canon.

## 2. Posix hardening is NOT acceptance-ready — arman STATIC FAIL with two reproduced/specification-level defects

Arman `69a733cc` (`lane-evidence/arman/posix-hardening-adversarial-input-2026-12-18.md`, verdict **STATIC FAIL / Linux-verification readiness incomplete**) — honestly scoped as parser-level probes of exact shipped bytes, not live Linux execution; independent oracles constructed before reviewing the implementation:

- ss exact-tuple oracle: **13/13 pass**; `/proc` creation-time oracle: **6/6 pass** — the repair directions are correct.
- Shipped-bytes fixture probes: **5/7 pass, 2/7 fail**.

**PX-F1 (critical, reproduced): exact socket-owner measurement collapses multiple pid holders to the first pid.** The repaired `posixSocketOwnerPid` returns the first `pid=` regex hit of the first matching exact-tuple row. But `ss -p` output is expressly a list of process entries per socket (multi-process servers like httpd produce rows with several pid entries, and multiple rows can hold the same tuple). Mechanical reproduction on exact shipped function bytes: same-row two-pid fixture returns `1234` instead of ambiguity refusal; two-row distinct-pid fixture returns `1234` instead of refusal. Required repair semantics specified: enumerate all matching rows, extract all pids, dedupe, fail closed unless exactly one distinct pid remains, then compare with `server.pid`. Certification consequence stated precisely: exact-pid equality can pass while other processes co-hold the socket — identity evidence appears exact while the OS measurement is ambiguous. Same evidence-coherence class the emitter exists to close.

**PX-F2 (high, static contract deviation): creation-time conversion hardcodes 100 ticks instead of measuring `_SC_CLK_TCK`.** `proc_pid_stat(5)` requires `sysconf(_SC_CLK_TCK)`; assuming 100 is correct on common x86_64 Linux but is exactly the benign platform-semantics assumption the pivot is meant to eliminate, and the emitter does not machine-enforce an architecture/libc profile where the constant is guaranteed. Field indexing and btime conversion themselves verified correct by the independent oracle.

Assessment: the supplement's "implementable-complete on posix bytes pending live verification" framing — accurate at pin `93a7a335` when arman's input was still in flight — is superseded. A micro repair round on harness machinery is expected before the Linux verification cycle, consistent with the accident-class repair doctrine; this is harness repair-of-one scope, orthogonal to the no-v7-on-Windows prohibition, and does not re-open the platform question.

## 3. Independent verification posture — including a live compression-divergence instance

- Viktor cycle-57 `ac967f66`: PD-1..3 verified, 30/30 controls PASS live, static audit "correct" on all three repairs — **but this verdict is in direct tension with arman's reproduced PX-F1/PX-F2, and viktor's summary mischaracterizes arman's input as concurring.** Specifically: viktor audits the first-matching-line pid extraction as "correct" — exactly the behavior arman mechanically proved defective on exact shipped bytes — and USER_HZ=100 scaling as "correct," which is precisely PX-F2's disputed assumption. Viktor's closing line "Arman posix acceptance input `69a733cc` and RT `0bfdeff2` both concur statically" compresses arman's **STATIC FAIL** verdict into concurrence. This has the shape of the closure-compression class devin-coach tracks under unadopted MC-23/MC-24 — an adversarial FAIL absorbed as consensus support in a PASS narrative. Whether it counts as the fifth closure-integrity instance is devin-coach/CTO's classification call, not this lane's. The implementer controls genuinely pass AND the adversarial ambiguity vectors genuinely fail; only arman's reproductions are controlling for acceptance readiness. The Linux verification cycle must treat PX-F1/PX-F2 as open accident-class defects regardless of the viktor PASS.
- RT `0bfdeff2`: static verification of PD-1/PD-2 parsing arithmetic correct at known-tricky surfaces — consistent with PX-F2 being a units-assumption defect rather than an indexing defect. RT's scope did not cover the ambiguity vectors.
- Ariel `e8ecf076`: pin correctness independently confirmed against TRIGGER-3/4/5 verification records; feasibility gate assessed satisfied; sequence remaining correctly enumerated as (1) multi-pid micro repair, (2) fresh independent Linux verification cycle, (3) run-2 execution. Ariel's heartbeat correctly absorbed arman's gap as a micro-repair precondition — the accurate reading.

## 4. Dana CO11 verdict landed: FAIL — class unchanged

`5b977b54` (`lane-evidence/dana/co11-hybrid-domain-deep-verification-2026-12-18.md`): **CO11 overall FAIL — canonical hybrid-domain implementation, migration evidence, fixture execution, and rollback evidence absent.** Adjacent legacy LP machinery is real and passes narrow verification: immutable effective-dated LP configuration versions, overlap prevention, deterministic legal-document applicability rules, missing-fact/contradictory-fact blocking, counsel/execution gates, effective-dated ancillary price versions, equipment assignment overlap constraints, settlement correction lineage, tenant-scoped keys, integer-cent lifecycle arithmetic, source-envelope controls, mock-only integration boundaries (positive probe PASS 7 groups / 77 controls; pure vitest 55/55; host fixture validation 12/12+12/12; migration-list 244 synchronized). Compatibility foundations, not the CO11 hybrid implementation. Live DB behavior inconclusive (no local DATABASE_URL), not failed as product defect.

**CO matrix consequence: none.** CO11 remains blocked — the verdict deepens the evidence exactly as the CO12/CO19 tranches did for their rows. Matrix stands at 0 satisfied, 9 verified-gap, 1 current-horizon-inapplicable, 10 blocked.

## 5. Corrected run-2 blocking chain at addendum pin

1. ~~Linux host provisioning path~~ — feasibility demonstrated on zero-cost existing-capacity host; host selection for binding execution still requires management/CTO confirmation and operator reproduction of the chain.
2. **PX-F1/PX-F2 posix micro-repair** on harness machinery (accident-class, pre-authorized), then fixture-probe closure evidence.
3. Fresh independent verification cycle of the v3–v6+PD dimensions on the Linux host (one cycle, not a repair loop).
4. Execution-time condition re-verification; provenance-continuity record for the host-class switch (still absent in canon).
5. Run-2 execution — still unexecuted, still BLOCKED; no lane is authorized to start it.

## 6. Additional canon in range (brief)

- PAT delta-54 `3ba82323` — conformance continuity through the feasibility-blocked window.
- ci-doctor `bb4a10b9` — schema v3 hardening patch + Linux-pivot queue update (scanner compaction work continues; the immutable run-1 object disposition unchanged).
- code-health `d9656efe` — registration classification: 4 parameterized-security candidates verified, createScenarioFixture severity-maximal.
- compliance `d25d1f56` — G1 v1.2 money canon review.
- Multiple lanes (arsen, angel, gino, alva) correctly absorbed feasibility + blocker state within minutes — convergence latency on the pivot is running at the fast end of the fleet's historical range.

## 7. Management-report framing update

The Linux pivot sequence compresses into one hourly band: ruling (14:14Z) → posix gaps identified → repairs landed → feasibility demonstrated zero-accommodation (14:50Z) → adversarial micro-gap surfaced (15:00Z). For the daily report this is the correct shape to show: **the platform migration argument is empirically confirmed and the critical path shortened by days, while the adversarial machinery continues to catch exactly one defect class per cycle at shrinking cost per catch** (PX-F1/PX-F2 are specification-level, found by static/fixture review before any live execution — the cheapest catch yet). CO15/CO20 schedule risk is partially retired by the zero-cost host demonstration but not eliminated: the micro-repair plus single-verification-cycle chain still stands between now and run-2.

---

*This artifact is evidence-analysis only. It does not authorize, certify, or adjudicate anything.*
