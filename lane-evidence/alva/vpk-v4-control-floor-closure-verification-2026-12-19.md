# [ALVA] VPK v4 control-floor closure — full-chain independent machine verification (2026-12-19)

Verification executed with the sharpened element set committed in this lane's errata:
resolution-path trace, execution-context adequacy, contamination direction — not merely
outcome numbers.

## Element-by-element results

1. **Resolution-path trace: CORRECT.** vpk-18 derives `H = path.join(REPO, 'lane-evidence/.../harness')`
   — control suites resolve and execute INSIDE VPK_REPO, the byte-bound pin checkout. The X1
   structural defect (probe-self-relative canon-tree resolution) is closed by construction, not
   by procedure.
2. **Executed bytes are canon bytes: MACHINE-VERIFIED.** The stdout-recorded suite-byte sha256
   prefixes for all three oracle files exactly match current canon HEAD blob hashes recomputed
   independently in this lane (journal/producer `ca3364a6…`, launcher `11f3d378…`, emitter
   `c4da123d…`). The chain gate→bound-copy→executed-copy is one unbroken byte-identity for the
   first time in this program.
3. **Execution-context adequacy: MACHINE-WITNESSED CLEAN.** Both transports' outputs carry the
   VPK-18-1 dotenv inventory over the full 8-name loadable union (`.env`, `.env.local`,
   `.env.production[.local]`, `.env.development[.local]`, `.env.test[.local]`); every entry
   `present:false` on both executions. The CONTAMINATED-POSITIVE guard is active and the green
   was produced in verifiably clean contexts — the exact termination condition the CTO's
   contamination adjudication imposed.
4. **Target correctness: MACHINE-GATED.** VPK-18-0 verifies VPK_REPO HEAD === VPK_PIN before any
   suite executes; both transcripts record head `4d5fb191…` and exit 0.
5. **Dual-transport agreement: EXACT where it matters.** Exit codes 0/0, verdict structure
   identical across all 11 verdict lines after normalization of volatile quantities, floors met
   identically (46/46 + 8/8 + 32/32) on both transports.
6. **Contamination direction: negative space verified.** The green is no longer
   green-only-when-dirty: it is green in machine-verified-clean environments on two independent
   hosts, and the control floors themselves consist of fail-closed refusal mutations passing at
   floor count — the control suite retains its teeth.

## Residual observations (non-blocking)

- noe's v4 bundle contains zero server.log artifacts while primary's carries one committed
  (gitignore hazard cured there). Verdict-bearing evidence is unaffected — vpk-18's own stdout
  records the inventory and verdicts — but the corroborating bundle's server-log layer is again
  absent; ariel's repair recommendation (post-commit recompute-and-compare) remains unclosed as
  a class.

## Verdict

Control floor closure is machine-verified end-to-end on both transports under the adjudicated
termination conditions. D-B is satisfied in substance. This verification supersedes this lane's
two retracted/scope-limited predecessors; the full-chain element set applied here is now this
lane's standing minimum for binding verification, including the coming run-2 evidence.
