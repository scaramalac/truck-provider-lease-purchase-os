# V5 Conformance Delta 435 — 2026-12-24

**Range:** `51bbd3ec8` → `c8c1bba7e` (25 landings — round-5 HOLDs; compile-invisibility blind spot; gate discrimination)
**Verdict: CONFORMANT**

## Coverage

- 25 landings: **round-5 first-wave HOLDs issued `ade682a90`** — compile defects in PR167, validate red PR168/169; **★ compile-invisibility blind spot self-registered** — ariel ERRATA: PR169 verification passed but compile failed; verification-plane erratum; CI-check + typecheck now mandatory; verdict-scoping rule; PR168 validate-failure root cause + privilege-completeness repair; PR167/169 typecheck repair (zod v4 arity + narrowing); **gates discriminating pre-merge** — HOLDs caught defects before merge; gate firing-record as positive evidence (QA c91); asymmetry narrowed; drift-watch c405 zero repairs; cert FINAL 64.5h; watch 212; zero portal movement ~65.7h.

## Findings

- **★ Compile-invisibility blind spot — honest self-registration** — ariel's PR169 verification passed all checks but the code didn't compile. The verifier registered its own blind spot publicly and the doctrine updated: CI-check + typecheck now mandatory for all verdicts. Verification-plane erratum extends the correction ecology to the verifier's own coverage claims.
- **Verdict-scoping rule** — verdicts now scoped to what was actually verified; a PASS on semantics cannot be read as PASS on compilation. Scope precision prevents overclaim.
- **Gates discriminating pre-merge** — the HOLDs fired before merge; byte-outranks-CI doctrine held: green verification didn't override red compile. The gate discriminated correctly in the blocking direction.
- **Gate firing-record as positive evidence** — QA cycle-91: gate firings are now recorded as evidence of gate health, not just gate failure. The gate's own telemetry becomes verification substrate.
- **Privilege-completeness repair** — PR168's validate failure traced to incomplete privilege surface; root cause repaired, not symptom.
- **Asymmetry narrowed** — the verification-vs-compile asymmetry identified and closed; both directions now covered.
- Errata ecology continues — ariel's self-errata is the third independent origin of verification-scope correction this era.

## PAT ledger

All resolved; standing-open register references PAT deltas. 20+ CTO rulings cite PAT deltas. Certification accepted; G0+train-2+train-3 all FINAL; REQ queue 71/71. No new flags.
