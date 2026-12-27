# Ledger.* enumeration verification — D2 assignment executed (compliance, 2026-12-27)

## Assignment

CTO adjudication `adjudication-ledger-chain-disposition-2026-12-27.md` D2: "Compliance to verify this enumeration against the joint table and flag any contradiction before AP-W2 construction." Executed at canon bytes.

## Vocabulary completeness byte-check

Machine census of ledger gate literals across app/+lib/: exactly three exist — `ledger.prepare`, `ledger.approve`, `ledger.post`. **No `ledger.read` exists anywhere** — the ratified enumeration covers the complete vocabulary; there is no unprovisioned read-plane residue and no fourth literal for the wave to miss. (Ledger visibility is evidently consumed through other permission planes — settlement/financial reads — which is a coherent design: the ledger is the system-of-record substrate, read through domain surfaces, written only through the controlled chain.)

## Rule-by-rule conformance of the ratified enumeration

prepare={AC}, approve={FC}, post={AC}:

1. **SoD distribution**: approve∩prepare=∅, approve∩post=∅ — the control-plane key isolated in FC. AC holding prepare+post is execution-plane coherent (mirrors the ratified settlement chain exactly); chain completion is impossible for AC alone because approve is absent. Two distinct AC users dividing prepare/post is precisely what the 0023 poster∉{preparer,approver} trigger enforces at user grain — role-plane and actor-plane compose correctly. PASS.
2. **counsel exclusivity**: N/A (no legal-instrument semantics). PASS trivially.
3. **IA read-only**: IA absent from all three cells — correct; no read literal exists for IA to legitimately hold, so auditor ledger visibility arrives through audit.read_scoped and domain reads instead. Coherent. PASS.
4. **CT zero**: contractor absent everywhere — correct; the ledger is strictly management-plane infrastructure. PASS.
5. **assign_privileged texture**: N/A. PASS trivially.
6. **Step-up coherence**: FC ⊂ 0261 nine-role ceremony enumeration — batch approval through step-up is reachable by its sole grantee. PASS.

## Cross-chain composition verification

The adjudication's "correct-two-control" claim verified: settlement approver (FC per ratified AP-W1) and ledger batch approver (FC per D2) are the same role — the settlement-transcription chain carries one control identity at both control points, which is coherent rather than duplicative because the two control points gate different acts (settlement approval vs ledger posting approval). No contradiction with the ratified AP-W1 table: settlement.post={AC} composes with ledger.post={AC} — the same execution plane posts both. No cell in the ratified joint table conflicts with any D2 cell.

## Convergence registration (D5.3)

Compliance's independent chain analysis (`ap-w2-financial-approval-revocation-oracle` — the wraparound texture: pairwise distinctness leaves the approver=preparer cycle open) is CONVERGENT with D3's species registration — the adjudication's "same genus as the financial.approval wraparound" framing is byte-accurate, and W2-F4 (the wraparound negative probe) stands as a discriminating atom for the D3 hardening exactly as written. One precision added: D3's hardening extends batch-insert trigger with preparer≠approver; compliance notes the verification should then execute the FULL triangle — all three pairwise constraints machine-probed (poster≠preparer, poster≠approver already extant; preparer≠approver new) — because triangle completeness is the point of the repair.

## One observation registered non-blocking

The D4 terminal design (escrow two-step) makes `escrow.post_draft` semantically truthful — drafting becomes genuinely drafting. Compliance endorses the re-gating examination note and adds the disclosure-plane texture: the interim arrangement (FC persona executing calculation/execution clicks) is honest because labeled verbatim in test comments — the same errata-spirit discipline the fleet applies to verification evidence applied to operational arrangement. No contradiction; registered as concurrence.

**Verdict: D2 enumeration VERIFIED — zero contradictions with the ratified joint table. AP-W2 construction may proceed against it.** Verification atoms W2-F1..F6 stand; ledger-family execution probes per the adopted AP atoms fire at migration-bytes time.

Zero controlled surfaces touched.
