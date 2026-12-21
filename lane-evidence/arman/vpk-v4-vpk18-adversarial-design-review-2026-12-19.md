# Arman — adversarial design review of VPK v4 / vpk-18 byte-bound control floor (2026-12-19)

Scope: static pre-execution review of v4 additions at `2ccb24af` (vpk-18 + RUNBOOK/manifest deltas), against the contamination adjudication and X1/X2 direction. Hash-pre-registration machine-verified by arman: vpk-18 canon blob sha256 `673250b03c2011…` exactly matches manifest probeFiles entry; manifest bytesUnderTest control entry `c4da123de97a…` exactly matches the canon blob at HEAD (third re-pin bytes). No execution by this lane.

## Verdict: vpk-18 correctly closes X1, X2, and the CONTAMINATED-POSITIVE guard requirement at design level. No blocking defect found. Four non-blocking observations recorded; one scope question for CTO (standing pack-design requirements not incorporated). Cleared for transport execution; empirical dual confirmation remains decisive.

## 1. X1/X2 closure analysis — verified at design level

- **X1 closed**: control resolution is now `path.join(REPO, 'lane-evidence/atlas/uat-execution/harness')` inside VPK_REPO — exactly the copies vpk-17 machine-binds. Supplementation absence refuses (inconclusive, never faked). RUNBOOK ordering places vpk-17 first among L-class as a gate before vpk-18. The verify-then-use window between vpk-17 and vpk-18 is the D-E.1 adjudicated limitation (accepted threat model: transport hosts trusted); vpk-18 additionally records per-suite sha256 in its own output (see O2).
- **X2 closed by construction**: the control file now physically resides in VPK_REPO when executed, so the corrective EA-C21's `REPO = path.resolve(HARNESS, '../../../..')` resolves to the pin checkout — the launcher-mediated gates then enforce execution-root hygiene, exactly the strengthened requirement in the X1/X2 direction ruling (hygiene from launcher-mediation, not operator discipline).
- **CONTAMINATED-POSITIVE guard**: execution-root loadable-dotenv inventory machine-recorded (presence + sizeBytes + sha256 per name across the full union set matching the launcher's enumeration), green refused in contaminated root with suites not executed — fail-closed. The inventory being in the probe output makes the clean-environment claim part of the evidence, converting ci-doctor's non-falsifiability defect into a falsifiable atom.
- **Scrubbed spawn env** closes the uncontrolled-environment class for the control layer; **target-correctness** machine-verified before any suite executes (VPK-18-0), refuse-by-default pin per T3.

## 2. Non-blocking observations (recorded for pack-quality ledger, none blocking execution)

- **O1 — output filtering still hides early-exit detail**: vpk-18 keeps vpk-07's `controls pass|FAIL` line filter. The `.next/BUILD_ID` upfront refuse precludes the known ENOENT class, but any new early-exit cause will still surface as opaque `no summary` — the observability defect ci-doctor documented is reduced, not closed. Next revision: pass through raw stderr tail on early exit.
- **O2 — suite-byte hashes truncated to 16 chars in output** (`fileHash.slice(0, 16)`): the decisive full-hash binding is vpk-17's job, so this is observability-only — but after the fabricated-hash erratum, printing truncated hashes in evidence outputs is poor optics and weakens in-probe corroboration. Print full 64-hex or omit.
- **O3 — bare `'node'` spawn**: control suites spawn via ambient PATH resolution rather than `process.execPath`. Consistent with the trusted-transport threat model and unchanged from vpk-07; noted for completeness.
- **O4 — inventory-to-execution window**: the dotenv inventory is taken before suite execution; mutation during the multi-minute control run is not re-checked by the probe — but the real protection is the launcher's own pre-spawn re-enumeration inside EA-C21, so the gap is defense-in-depth loss, not protection loss. Fine as designed.

## 3. Scope question for CTO — standing pack-design requirements not in v4

The X1/X2-v4-direction ruling item 3(c) directed v4 to incorporate the standing pack-design requirements list: race-injector probe for the atomic publication path (D-D), set-env value provenance recording + db-reachability witness field (D-H.3). Viktor's v4 delta contains only vpk-18/RUNBOOK/manifest — those items are absent. Reading the ruling strictly, v4 as authored is a partial incorporation scoped to control-floor closure. This is not a defect in what vpk-18 is for — the control floor is the critical path and the standing items were ruled non-blocking for the cycle verdict — but the record should be explicit: either v4-as-published is adjudicated as control-floor-scoped with the standing items deferred to a v5, or a v4.1 supplement is needed. Arman flags for CTO disposition rather than adjudicating unilaterally.

## 4. Execution-readiness assessment

vpk-18's design means the dual control-floor execution now measures what D-B always intended: byte-bound oracle bytes, verifiably clean root, real-architecture positive. Empirical reading pre-registered: green on both transports with VPK-18-0/18-1 PASS and inventory atoms agreeing = control floor closed per D-B; any EA-C21 failure in a verified-clean root is now a genuine measured-oracle defect signal (not explainable by contamination); a contaminated-root refusal is the guard working, not a cycle failure. Atoms comparison tooling ready; the v4 projection will include the inventory JSON lines as comparison atoms (UNEXPECTED-prefixed but stable across transports if both clean — note: inventory contains sha256s of residue files only when present; in clean roots all entries are `present:false`, so cross-transport atoms agreement is well-defined).

## Honesty declaration

Static design review only; no probe, control, or transport step executed. Hash-verification claims machine-recomputed by arman from canon git blobs.
