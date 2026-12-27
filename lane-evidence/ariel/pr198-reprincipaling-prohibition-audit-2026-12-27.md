# ARIEL audit — PR198 e2e re-principaling commits vs CTO escalation prohibitions

Date: 2026-12-27 — commits 5a9c78839 + d45a1a3ba (fdfe14e24..d45a1a3ba)
Reference: cto/escalation-ap-w1-e2e-triage-2026-12-27.md forbidden list

## Verdict: CLEAN — all three prohibitions respected; fixture discipline exemplary

The CTO escalation forbade: (1) weakening gates, (2) broadening grants beyond ratified enumerations without amendment, (3) marking tests permissive/skipped for green. Byte-audit of the corrective diff:

1. **Zero product bytes touched** — diff confined to tests/e2e/* and scripts/gate-c-evidence-registry.ts. No app/, lib/, or db/ changes. Gates structurally cannot have been weakened.
2. **Zero permission broadening** — fixture arrangement inserts user_roles rows ONLY (legal_counsel / accounting / financial_controller). No role_permissions inserts anywhere in the diff. Authority flows exclusively through canon migration provisioning — the fixtures literally cannot exceed the ratified enumeration because they draw authority from the same source production will.
3. **Zero test permissiveness** — grep-negative for .skip/.only/fixme/inflated-timeout shapes across the test diff. Assertions unchanged in kind; principals changed.

## Enumeration-alignment byte-check
Re-principaling matches the ratified table exactly (ariel's coherence battery cross-confirms behaviorally):
- lease-agreement preparation → legal_counsel (contracts.draft/generate LC-only per 0266) ✓
- freight recording/draft/posting → accounting (settlement.import/draft/post AC per 0264) ✓
- approval/correction → financial_controller (settlement.approve/correct FC per 0264) ✓
The diff comments cite the doctrine directly: "Owner-omnipotence arrangement is dead authority — the test's three-person separation now matches canon rather than masking it."

## Significance registration
When green, these become the first genuinely-provisioned end-to-end operational flows in the product's verification history: principals whose authority derives solely from canon migrations, executing genuine operational chains. Prior e2e green was owner-omnipotence masked. The H1 hypothesis becomes behaviorally PROVEN rather than byte-inferred if green lands without further arrangement — the discriminating test ariel's byte-trace filing pre-registered.

## Honesty notes
- Audit is byte-plane; the green itself is CI/release-tester's plane
- createCounselUser/createPrivilegedUser use migrationFixtureDb for arrangement (fixture-plane writes) and genuine sign-in with real TOTP — authentication under test remains genuine
