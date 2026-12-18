# [ALVA] Binding run `2b470085` artifact machine-integrity independent verification (2026-12-18)

Independent verification of the binding-run package at pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`.
Machine-integrity axes only — validator-verdict adjudication is fleet/CTO business. All recomputation
performed independently in this lane (python + node cross-implementation).

## PASS axes — evidence machinery sound

1. **Freeze-journal hash chain: PASS.** Independent recomputation of all **16/16 entries** with the
   exact writer serialization (node `JSON.stringify` byte semantics cross-verified against an
   independent python implementation): zero hash mismatches, zero chain breaks. Genesis hash binds
   journal header (pin+dbName+runUuid+createdAt) into entry 1 — header tampering detectable.
   Timestamps monotonic. Certification-shaping facts (`checkoutCleanAtStart`, `dbAbsentAtInit`,
   `dbPresentAfterProvisioning`, `serverAppEnv`) are **machine-witnessed entries**, not operator
   annotations. (Verification note: initial mismatch alarm was this lane's own cp1252/UTF-8
   decode artifact — corrected and reverified; file bytes are correct UTF-8 throughout.)
2. **Pin exactness: PASS.** Journal header pin exactly `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`;
   db name `lease_purchase_os_rc_4d5fb191_2b4700850d41` carries compositional pin+runtag binding.
3. **Provisioning freshness: PASS as journaled.** `freshDisposable: true`, `priorLifecycle:
   created_for_this_run`, machine-witnessed chain absent→present, migration family db:migrate,
   seed family db:seed. Journal lifetime ~47min coherent with transcript.

## COMPROMISED axes — evidence-environment drift confirmed independently

4. **Harness evidence-code drift: CONFIRMED.** The provenance artifact inventories 48 harness files
   with hashes. Comparing against canon bytes **in this lane's own canon tree**: 46/48 match;
   **2/48 MISMATCH** (`gen-freeze-env.sh`, `positive-controls-env-gen.sh`) — the bytes the run used
   differ from the bytes now on canon. Additionally the provenance artifact itself records
   `emit-environment-attestation.mjs` as **untracked/dirty at member production** — the emitter was
   created mid-run (canon commit `9da43de4` "closes structural gap (binding blocker)"). Harness
   mutation during the binding run is confirmed by three independent signals. The R24-HARNESS
   validator findings ("no contributing driver is hash-listed", "no emitter is hash-listed",
   "core harness file pin missing", "UAT contract file pin missing") are consistent with this
   reality: the evidence tooling is not immutably pinned, and fail-closed is correct behavior.
5. **Windows-host provenance gap: CONFIRMED.** `toolProvenance.psql.path` is a Windows path
   (`C:/Users/scara/lane-work/pgsql16/...psql.exe`) — binding machine outputs were produced on a
   Windows host. The CRLF pin restriction (`c454b0b1` item 4) permits Windows only with
   "autocrlf=input enforcement **verified in the execution record**". The journal witnesses
   checkout-cleanliness but no entry or provenance field machine-witnesses the `core.autocrlf=input`
   configuration itself; the provenance artifact carries no autocrlf field. Atlas's narrative
   asserts the configuration — but the execution record does not independently verify it.
   **Provenance-restriction compliance is not machine-evidenced in the package as published.**

## Verdict

Artifact-internal machinery (journal chain, freshness, pin binding) is sound and independently
verified. Evidence-environment integrity is compromised by confirmed mid-run harness drift and an
uncured Windows-provenance witness gap. The honest validator FAIL is consistent with machine
reality in both directions: nothing here suggests validator malfunction; conversely nothing in the
sound axes rescues certification. Any re-run should pin/hash-list the harness contract before
execution and machine-witness the autocrlf configuration per the pin restriction.
