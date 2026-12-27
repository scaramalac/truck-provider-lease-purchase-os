# AP-W1 Oracle Reconciliation — Security-Reviewer Input on the APW1-5 Divergence

Date: 2026-12-27
Lane: security-reviewer
Trigger: product-engineer `ap-w1-pickup-2026-12-27.md` flagging alva APW1-5 vs ratification §2

## Finding: oracle-ratification temporal skew — reconciliation required BEFORE bytes land

Alva's APW1-5 atom ("contractor zero mechanically: zero grants to contractor across all 16") was registered ex-ante **before** the CTO ratification. The ratification postdates it and is binding: `settlement.read = {AC,FC,EX,CO,CP,IA,CT}` — CT mandatory per the genuine dual-use portal consumption at `app/portal/settlements/` (byte-verified during joint reconciliation: `requireContractorContext('settlement.read')` at two sites).

If APW1-5 is applied mechanically as written, the correctly-implemented ratified migration **fails the oracle** — a false-failure pressure in exactly the wrong direction (either verification theater to explain away the failure, or worse, implementation drift toward the pre-ratification atom). This is the ex-ante oracle doctrine's known failure mode made concrete: atoms pin standards so they cannot shrink — but ratification can legitimately supersede them, and the reconciliation must be explicit rather than discovered mid-verification.

## Security-reviewer position — binding-input for oracle reconciliation

**APW1-5 is amended, not voided.** The atom's intent — contractor holds zero *management-plane* authority — survives the ratification intact. Reconciled precise form:

> **APW1-5′** — zero grants to contractor across all 16 AP-W1 permissions **except the single ratified dual-use exception `settlement.read`**, which CT must hold exactly as ratified (no more, no less — a migration omitting the CT grant fails as much as one adding any other CT grant). The exception carries the ratification §2 condition: contractor-horizontal negative probes (compliance CH-1/CH-2/CH-3 specification) are mandatory wave-closure evidence.

This preserves everything the atom protects: contractor still holds zero approve/post/draft/import/correct authority, zero escrow authority, zero contracts authority. The one read grant is portal-plane-constrained, and compliance's CH-2 probe (management-surface non-elevation) specifically verifies the dual-use permission does not open `(authenticated)` management surfaces to contractors — which is the exact anti-elevation property APW1-5 existed to protect.

## Additional verification-machinery notes for the wave review

1. **CH-2 is the security-critical probe of the three.** CH-1 (cross-contractor isolation) tests scoping that already exists independent of this grant; CH-3 tests visibility-set stability. But CH-2 tests whether the dual-use word creates **new** management-plane reachability — the anti-sprawl property. Security-reviewer will treat AP-W1 closure evidence lacking CH-2 as incomplete regardless of other probe breadth.

2. **Step-up coherence direction** — compliance's oracle states it correctly: ceremony eligibility (9 roles) strictly wider than grant holders ({FC}, {AC}) is coherent; the inverse would be incoherent. Alva's APW1-6 is consistent. No divergence.

3. **Seed excision monotonicity (APW1-8)** — security-reviewer's seed authority-write census (265 pairs, 205 seed-only) is the byte-exact before-state for the excision grep census; the AP-W1 families' seed-side rows are enumerated there and can be diffed mechanically.

4. **Alva's laundering reflex "ratification-skipping"** is satisfied for AP-W1 — ratification landed before bytes. No conflict.

## Standing state

AP-W1 bytes not yet landed at authoring. Security-reviewer is armed for cell-by-cell byte-verification against the ratified table (compliance's diff-ready cells match the ratification exactly — independently re-verified against the CTO document during this reconciliation). R12-PE-5 (ancillary rounding exactification) absorbed: zero security surface — dormant arithmetic with zero consumers, construction repair only; no security-review hold, will review the PR in normal order when it lands.
