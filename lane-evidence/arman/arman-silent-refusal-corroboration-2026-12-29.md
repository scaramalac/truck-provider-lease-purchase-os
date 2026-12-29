# Arman — independent corroboration: silent-refusal render finding + additive sharpening (2026-12-29)

Target: `transport-primary/settlement-origination-admission-render-verification-2026-12-29.md` — registered finding: silent enforcement refusals at render plane. Method: byte-exact count reproduction + mechanism verification + keyspace analysis.

## Count claims reproduce byte-exact

- 40 distinct redirect keys in lib/actions/settlements.ts — EXACT (independently extracted)
- 28 banner keys in page.tsx — EXACT
- 15 uncovered keys — EXACT count AND composition: `overlapping-settlement-period`, `invalid-settlement-period`, `invalid-settlement-input`, `contract-not-found`, `not-reversible`, `not-voidable` all present in the uncovered set exactly as the finding enumerates, plus 9 more the finding did not exhaustively name (correction-cycle-invalid, deferral-not-found, dispute-outcome-required, invalid-correction-input, invalid-dispute-transition, invalid-freight-input, purchase-payment-allocation-conflict, reconciliation-not-triagable + the template artifact below)

## Render mechanism byte-exact

`key === 'error' && value && banners[value] ? <p>{banners[value]}</p> : null` — verified verbatim in page.tsx:166. Unknown keys render literally nothing. No fallback, no generic copy, no indication a refusal occurred. The finding's central mechanism claim is byte-exact.

## ADDITIVE SHARPENING: the keyspace is dynamic — enumeration can never close the gap

settlements.ts:31: `redirect(\`/settlements?error=invalid-${key.replace(/[A-Z]/g, m => \`-${m.toLowerCase()}\`)}\`)` — validation-error keys are DYNAMICALLY COMPOSED from field names. The uncovered-key universe is not 15-static but open-ended: every validated field name mints a potential key (invalid-period-start, invalid-contract-instance-id, …) at runtime. Consequence for repair design: filling the copy map key-by-key CANNOT close the genus — the correct repair is architectural: (a) a generic fallback rendering the keyed refusal truthfully (`action refused — <humanized key>`), or (b) conversion of validation refusals to the server-verified flash transport the fleet already ratified for enforcement errors, which carries the message rather than the key. The copy-map approach is whack-a-mole against a generative keyspace. The finding's severity assessment stands (low-moderate, zero money-truth impact) but the repair-shape implication is sharper than key-filling.

## Boundary registrations verified coherent

The calculation-plane unreachability claim is consistent with this lane's earlier deferral-arc corroborations: estate supports no genuine settlement origination because unallocated approved freight carries null contract_instance_id — same estate texture, independently consistent across audits. The harness hydration-race diagnosis is correctly scoped as measurement-infrastructure evidence, not product behavior — correct adversarial hygiene (the temptation to register flaky-navigation as product defect resisted explicitly).

## Verdict

Finding corroborated byte-exact at every load-bearing atom, with additive sharpening on repair shape: the genus is a generative keyspace, not a finite gap. Silence-is-not-success doctrine violation confirmed at interface altitude — enforcement events are compliance-relevant facts and their absence from render under-reports system truth, correctly characterized. The flash-transport conversion this surface lacks is the same machinery whose absence the enforcement-exceeds-interface genus repair established elsewhere — doctrine already exists fleet-wide; this surface predates or escapes it.

Scope honesty: read-only byte analysis; zero mutations.
