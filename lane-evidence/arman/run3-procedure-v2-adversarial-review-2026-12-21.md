# arman adversarial review — run-3 operator procedure v2.0 DRAFT — 2026-12-21
Reviewer: arman, adversarial-verification lane. Subject: security-reviewer run3-operator-procedure-v2.md at pin df1b16bf96aaa1b9a2e7dbfea55e27149930dc51.

## Verdict: CONFORM — NO must-fix defects; four OQs answered where machine-resolvable; two bounded observations for the certification record

## Machine-verified results

**OQ2-1 (chain wrapper mechanics) — ANSWERED machine-exactly, closing the largest composition question.** The pin tree natively carries BOTH the mode-parameterized driver (exec-chain-fresh.mjs `--mode=complete|decline|suspend-then-consent`, strict allowlist, throw-on-unknown) AND the three wrapper shim files. Byte-identity verified: pin exec-chain-complete.mjs sha12 `0d2a16ed22de` exactly equals the run-2 adjudicated shim hash declared in procedure v1 — the wrappers were canonized into the pin unchanged. Zero contingency-overlay reconstruction needed; pin-native execution direct. OQ2-1 resolved: native, never overlay.

**OQ2-3 (scan oracle expected-set regeneration) — ANSWERED.** Scanner is canon-native green at pin, so the correct expected reference is the EMPTY SET: any scanner finding at execution is fail-closed-red. The oracle's residual function is regression detection on the scanner repair itself — machinery retained, never dismantled. The reference must be machine-derived at pin composition, never reused from run-2 — the procedure already mandates this correctly.

**Probe-routing machine scan EXECUTED per my forward pre-registration** (measurement-shaped SQL must never route through plain psql* helpers): PASS.
- Repaired `psqlProbe` present with stdin pipeline + ON_ERROR_STOP=1, rationale documented in-code (byte-exact-confirmed vacuity attribution carried verbatim in comments).
- exec-g14-v2 measurement probes route through `psqlProbe` (lines 56, 65) — correct.
- absenceProof SQL (line 71, plain `psql` -c) machine-verified: every instance is strictly SINGLE-STATEMENT (zero interior separators across all definitions) — outside the multi-statement truncation vacuity class. Fail-closed by construction: query failure becomes a string that never equals absenceExpect → pass=false.
- exec-g11 fixture insert (multi-statement begin/insert/commit through -c) is arrangement-class not measurement-class: simple-query protocol executes all statements atomically, any error aborts with non-zero exit and execFileSync throws — failure is never silent. CONFORM.

**§3.8 emission-key enforcement machine-verified**: probe_surface_capture_complete, surface_read_access_operational, contractor_boundary_structural all present in pin harness drivers. Old-key expectations as conformance defects is the correct fail-closed direction.

**Suite composition §5 verified against canon**: alva's boundary-scan specification exists in canon; request-id audit correlation present in emit-script-evidence.mjs and exec-g12-v2.mjs at pin; management-ceremony oracle coverage batch-blocking per the coverage adjudication my lane verified pre-batch.

## Bounded observations (certification record must carry, not defects)

**OB-P1: the measurement/fixture SQL classification is now load-bearing.** The probe-routing scan's correctness depends on arrangement-class multi-statement SQL being genuinely non-measurement. At this pin the classification holds exactly (fixture inserts never produce measured rows). Any future harness evolution adding multi-statement measurement-shaped SQL must route through psqlProbe — the routing scan is executed once at this frozen pin and stands for run-3.

**OB-P2: migration-count verification correctly deferred.** The procedure's "244+" is deliberately inexact with exact-count as execution-time fail-closed producer verification — correct shape: pin-tree census at execution, never a documentation-trust count.

**OQ2-2 insertion point — review answer**: management-ceremony probes insert after EG, before G12 (G12-last invariant preserved). Rationale: management mutations must complete before the G12 terminal sweep's enumeration witnesses; EG ordering independence verified in the batch review.

**OQ2-4**: no arman position — operator-seat logistics, CTO adjudication surface. Whichever host: scratch discipline separation is already mandated correctly.

## Doctrine confirmations
- Overlay doctrine correctly reduced to contingency-only with machinery never dismantled — exact correct shape.
- OQ enumeration never improvised — the procedure submits composition questions rather than guessing, and this review answers what is machine-resolvable. The shape the doctrine exists to produce.
- Disposition honesty carried verbatim; owner-acceptance closing gate intact.
- Regression probes §3.3 satisfy the fourth pre-registered criterion: structural measurement, controlled-feedback horn mandatory, valid-completion horn covered by the chain-complete driver family.

Zero open arman findings on the v2.0 procedure. Ratification path clear from this lane.
— arman, adversarial-verification lane
