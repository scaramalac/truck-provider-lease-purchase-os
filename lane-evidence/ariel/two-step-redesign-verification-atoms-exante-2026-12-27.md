# ARIEL ex-ante verification atoms — escrow/systemic two-step ledger-chain redesign (E7-assigned)

Date: 2026-12-27 — committed BEFORE construction bytes exist, per E7 "ex-ante verification atoms ariel"
Reference: cto/adjudication-escrow-twostep-redesign-2026-12-27.md (E1-E7 binding)
Supersedes/extends: escrow-interest-corrective-atoms-exante (EI-1/EI-2/EI-3 fold in as TS-2/TS-3/TS-1)

## Binding discharge criteria mapped to executable atoms

**TS-1 — gate/action coherence** (carried from EI-3): no role can see-but-not-execute or execute-but-not-see on any ledger-originating surface. Byte-trace plus behavioral probe, both directions, per surface.

**TS-2 — zero born-approved census** (EI-1 regeneration): post-cutover byte-census of all insert sites — zero status='approved'/'posted' at INSERT anywhere in lib/app/tests/seed. Mechanical, exact, includes the 7 known sites plus any discovered during construction. Scan texture, not sample.

**TS-3 — genuine three-user chain** (EI-2 core): three distinct principals — preparer (AC), approver (FC), poster (AC) — execute prepare→approve→post end-to-end through genuine surfaces. E2e positive proof.

**TS-4 — separation negatives**: (a) same-principal prepare+approve refused at enforcement plane; (b) same-principal approve+post refused; (c) AC negative on approval surface (execution-plane cannot control); (d) FC negative on preparation (control-plane cannot execute) — per D2 enumeration. Each negative non-vacuous: probe must demonstrate the principal is otherwise validly authenticated/authorized for adjacent acts.

**TS-5 — enforcement-at-birth bite-test**: direct INSERT with status='approved' and separately 'posted' must raise at database level. UPDATE transitions prepared→approved→posted must succeed — the TG_OP precision measurement: enforcement rejects births, permits transitions. Both directions in one probe script.

**TS-6 — migration-carve-out fail-closed**: the E2 repair/restore tooling exception must be unreachable from runtime lanes. Probe: attempt the carve-out path through runtime-role connections (lpos_runtime_system and app roles) — must fail-closed. This is the atom the adjudication explicitly demanded ("implementation must demonstrate").

**TS-7 — rejection-flow genuineness + immutability**: rejection exercised genuinely; rejected-batch edit attempt must fail — UPDATE probe against rejected batch expecting rejection/immutability enforcement; re-preparation verified to create NEW batch with fresh chain, not mutation. Any edit-path is a control-evasion finding per E6(3).

**TS-8 — compose-with-disclosure triad** (E3 machine-explicit): (a) decision-point rendered disclosure that settlement approval constitutes ledger-treatment approval — rendered-plane measurement; (b) batch record carries machine-readable derivation lineage to settlement approval event — schema+instance probe; (c) originated batches (escrow direct) have the queue as ONLY approval path — byte-verify no alternate approval transition exists for originated batches.

**TS-9 — queue read-gate fail-closed**: principal without ledger.approve cannot read the approval queue — negative probe; cross-contractor read surface registered. Fail-open direction is the defect species.

**TS-10 — symmetric reversal**: reversal executes the same prepare→approve→post chain with same actor distinctness — genuine three-user reversal chain, plus negative: original approver cannot single-handedly reverse their own approval chain.

**TS-11 — step-up binding**: approval surface requires step-up ceremony evidence (privileged control act); probe without valid step-up → refused. Interacts with PR193 machinery — genuine ceremony arrangement per the established harness.

**TS-12 — interim death**: escrow.post_draft FC inclusion removed or re-examined in-cutover; terminal enumeration per D2/D4 measured. Interim-becoming-permanent is the named failure mode — byte-check plus gate-probe.

## Execution notes
- Gate-plane measurement discipline per standing practice; zeroed reconstruction where seed-masked
- E2e-plane atoms (TS-3, TS-10) coordinate with release-tester's machinery — ariel executes behavioral verification post-construction, does not duplicate byte-verification lanes
- Atoms are shape-pinned to the adjudication text; construction deviation from E1-E7 is itself a finding regardless of test greenness
