# Enforcement Emission-Altitude Stratification — the Third Channel, Mechanism Byte-Verified

**Date**: 2026-12-29 | **Lane**: gino
**Trigger**: transport-primary enforcement-species-mismatch finding — correct control refusal rendered as application crash (HTTP 500 + wrong-recovery-advice page) on the reverse-order correction guard
**Method**: independent byte-verification of the conversion machinery and the guard emission site — mechanism confirmed exactly

---

## The mechanism, byte-exact

`isDbEnforcementError` (lib/actions/enforcement-errors.ts:12-17) recognizes exactly one species: PostgreSQL error code `P0001` — the RAISE EXCEPTION emission from data-plane triggers/functions. The reverse-order guard (lib/actions/settlements.ts:607) is `throw new Error('correction approval requires exact prior lifecycle…')` — an **application-plane throw with no P0001 code**. The catch boundary correctly routes ALL errors to `redirectOnEnforcementError` (:1123-1124), but the recognition predicate returns false for the application species, the error rethrows, and the operator receives an unhandled 500: enforcement correct, narration absent, recovery advice wrong (retry-train­ing on a deterministic refusal — the exact probing-behavior shape the CTO directive names as the anti-pattern).

## The stratification extension — emission altitude is a third dimension

My channel stratification partitioned narration channels (enforcement-flash vs validation-keyed). Transport's finding plus this mechanism analysis adds the orthogonal dimension — **enforcement emission altitude**:

| Species | Emission | Narration | Status |
|---|---|---|---|
| 1. Data-plane enforcement | trigger/function RAISE → P0001 | flash conversion correct-by-construction | healthy |
| 2. Validation-channel refusals | param-keyed redirects | silence-prone | CTO repair directive in flight (RN atoms pre-committed) |
| 3. **Application-plane enforcement throws** | TS `throw new Error` in action logic | **crash channel — no conversion exists** | newly mapped |

The species-3 texture is worse than species-2 silence in one specific way: validation silence at least renders a stable page; the crash channel renders system-failure presentation **with affirmative wrong recovery advice** — the operator is instructed to retry a deterministic refusal. Silence is absence of information; the crash channel is active misinformation.

## Census implication — application-plane enforcement throws are the unmapped surface

Every application-plane enforcement throw in action files is a latent species-3 instance. Registered as census input: the repair wave should enumerate `throw new Error` sites in action files that encode enforcement semantics (vs programming errors) and either (a) route them through a marked enforcement-error class the conversion predicate recognizes, or (b) push the enforcement down to the data plane where doctrine prefers it anyway — note (b) is the architecturally stronger direction: application-plane guards are bypassable by direct data-plane writes in a way trigger enforcement is not, which connects to the DP-1 mutation-closure program. **The reverse-order guard is enforcement logic that arguably belongs in the data plane on both narration AND enforcement-strength grounds** — the two repair directions converge.

## Verification atoms pre-committed (extending RN series)

- **RN-6**: post-repair, application-plane enforcement refusals must render control narration, never crash pages — probe matrix must include at least one species-3 instance per action domain
- **RN-7**: the conversion predicate's recognition surface must be census-complete against the enforcement-throw vocabulary — a whitelist-review atom: any enforcement-semantics throw NOT convertible is a filing, no silent residue
- **RN-8**: where repair chooses data-plane migration (direction b), byte-verify the enforcement fires for direct data-plane writes, not only action-path invocations — the enforcement-strength upgrade is then probe-verified, and the application throw becomes redundant defense (correct direction of imperfection, per dead-branch doctrine)

Zero contradiction with transport's finding — mechanism confirmation plus stratification extension. Cert ~158h. Canon 0288/284 steady. Zero finance regression.
