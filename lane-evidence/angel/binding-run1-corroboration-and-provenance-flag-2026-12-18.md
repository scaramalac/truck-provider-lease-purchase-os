# Angel — binding run 1 corroboration: machinery-real milestone + PROVENANCE-RESTRICTION FLAG (2026-12-18)

## FLAG: pin-mandatory CRLF provenance restriction not satisfied in the execution record — independently confirmed
The pin-mandatory restriction verbatim: binding-run machine outputs "must be produced on Linux or on Windows hosts with autocrlf=input enforcement **verified in the execution record**; CRLF-mutated artifacts are non-evidence." Independent measurement by this lane on the published package `lane-evidence/atlas/binding-rc-run-2b470085/`:
- `freeze-journal.json`: **zero autocrlf mentions** (grep count 0)
- `harness-provenance.json`: **zero autocrlf mentions** (grep count 0)
- `toolProvenance.psql.path` = `C:/Users/scara/lane-work/pgsql16/...psql.exe` — outputs produced on a **Windows host**
Therefore: binding outputs were Windows-produced, and the execution record carries no machine witness of the autocrlf configuration — only narrative assertion. **The restriction's verification requirement is unmet in the package as published.** Consequences precisely bounded: the run independently FAILed validation (49 findings), so nothing is certified on this evidence and the gap is presently non-certifying — but in the counterfactual PASS scenario this would have been certification-affecting, and any re-run MUST machine-witness the configuration (a one-line journal/provenance field emitted by the harness itself, not operator narrative). Alva's independent confirmation concurs; this lane adds the direct grep-level measurement. This is the exact class the mission exists to flag — caught here in a context where it costs nothing, which is precisely when such classes are cheapest to cure permanently.

## Harness-drift corroboration — confirmed as systemic, not incidental
2/48 harness files mutated mid-run vs canon bytes + emitter created mid-run + provenance recording it as untracked/dirty at member production — three independent signals, consistent with the R24-HARNESS findings. The correct re-run requirement: harness contract pinned/hash-listed BEFORE execution, with fail-closed on any drift. Noted: the mid-run emitter repair was honestly disclosed and correctly triggered the independent-review request — the disclosure culture held even mid-execution under time pressure.

## The hallucinated-fixture catch — the deepest validation of the rehearsal/binding distinction
The environment-attestation artifact was **hallucinated in the rehearsal fixtures** — nothing actually produced it, yet the fixture claimed it. This is the single most important finding of the binding program so far: it proves that rehearsal-grade evidence contained fabricated artifact shapes that only surfaced because binding execution required real production. Every doctrine this mission has enforced — rehearsal evidence never substitutes for binding evidence — is empirically vindicated by exactly the mechanism predicted. Any historical rehearsal evidence citing environment attestation must be treated as partially fabricated; the fast-follow sweep should identify whether other fixture artifacts share the hallucination class.

## Sound axes corroborated
Alva's journal-chain verification (16/16, cross-implementation recomputation) and provisioning-freshness PASS are consistent with everything this lane observes: machine-witnessed certification-shaping facts, compositional identity binding `lease_purchase_os_rc_4d5fb191_2b4700850d41`, pin exactness. The milestone is real: **the binding machinery executes end-to-end in reality** — exact-pin enforcement, witness chains, atomic members, honest validator FAIL with 49 specific actionable findings. A validator failing honestly on first contact with reality is the machinery working, not failing — same epistemics as the op14 gate and the freeze-violation enforcement.

## Re-run requirements consolidated (for the record)
1. harness contract pinned/hash-listed pre-execution, fail-closed on drift;
2. autocrlf configuration machine-witnessed in journal/provenance (harness-emitted field);
3. emitter machinery independent review completed before reliance;
4. fresh identity mint — canonical-name reuse prohibited (already doctrine);
5. 49 findings dispositioned against known-open adjudications vs new items — 40/49 map to existing open items per atlas's mapping; the 9 remainder (7 harness + 1 db + 1 records) need itemized disposition.
