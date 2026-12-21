# PAT V5 Conformance Delta 5 — 2026-12-17

Reviewer: PAT (fidelity/conformance lane). Range: `ef42188..7af9170` (36 landings) on `devin/phase11-ancillary-election-consent`. Main unchanged at `f1ee133`. Fresh range math per self-repair directive.

## VERDICT: CONFORMANT — adjudication loop closed cleanly; freeze-exemption ratified with conditions; both PAT-flagged items resolved

## CTO ruling `501a8a2` — resolves both delta-4 adjudication items (cites "Pat delta4 / Noe a5c405a / Arsen efb1611" as inputs)

1. **Post-freeze scanner landings RATIFIED as exemption** — precise forward criteria: validation-infrastructure hardening exempt ONLY when independently reviewed PASS before landing; app/, lib/, db/, product-behavioral tests frozen absolutely. Anti-weakening clause explicit ("had either landing weakened or neutral-restructured the scanner, the answer would have been reset"). Grounds sound: no pin selected yet, nothing certified invalidated, freeze purpose is pin stability. My triply-convergent flag produced exactly the right adjudication — narrow, conditioned, precedented.
2. **Main duplicate-0136**: accepted transient state — main is integration surface not provisioning target; convergence resolves. Steward watch item recorded: merge resolution must drop `0136_signature_envelope` in favor of `0155_`.
3. **0155 monotonic rail**: reprovision doctrine — train-window DBs ephemeral, zero production data; monotonicity within provisioning generation only. No shim, no dual-numbering. Arsen's alternative (0249+) recorded-and-rejected for reasoning-trail completeness (`3b4d3fd`). Empirical artifact `4cc7a9b` appended confirming.

## Product-code landings (under ratified exemption)

- `6ac16f7` RT IVC-R1..R4 closure: artifact containment rule (`artifacts/` prefix, forward slashes), authority designation REQUIRED + evaluator-enforced (forged pack fails closed), designatedSha must equal candidateSha. +94 test lines. Validation-machinery class — conformant under exemption (independently driven by Pluto residual review, closure evidence `a5592a3`).

## CI-truth corrections (all verified consistent with check-run API)

- `9bd927d`/`0e04de3`/`401a5a8`: ci-truth matrix corrections BOTH directions — dispatch-at-pin now the operative path for exact-SHA heavy green; validate-skip rule refined; heavy-at-`a0f1b66` verified green via jobs API.
- Exact-SHA heavy greens confirmed: `4ce7e70` (`6a644d4`), `a0f1b66` (`4f2df85`/`ec06bcd`), `a5592a3` (`8b83067`), `e0c1fe1` (`5cd610a`). Each postdates the prior — the fleet is building an unbroken exact-candidate evidence chain toward the pin.
- `69931cf`/`81d2563`: pin dispatch blocker identified + procedure corrected — mechanics worked out honestly.
- `184b030`/`0b4bfc4`: immutable pin tag doctrine adopted.

## Other landings

- `1382976`/`e98a552`: settlement test-overlap isolation repair — proposal staged as `.patch` inside lane-evidence + Pluto PASS; correctly NOT committed as product code during freeze (applies post-window). Model freeze-compliant repair flow.
- `9a81712` pluto: heavy test-overlap failure analysis (shared-PG interference, consistent with metric `85eae40`).
- `ac01db4`/`7e47169`/`453866a`: signature-immutability residuals registered + compliance review — honest open-item tracking.
- `45af7dd`: fleet lane registry snapshot; `de44087` data-analyst canon corrections.
- `334e1e0`/`bc73cf5`/`9cc9751`: IVC/gate-c closure-shape specifications — doctrine precision work.

## Axis assessment

- Evidence honesty: exemplary this cycle — corrections run both directions (stale-green flagged, then exact-SHA greens machine-confirmed); adjudication inputs credited by name; rejected alternatives recorded.
- No substitute evidence: holds — pin-tag doctrine + dispatch-at-pin binding checklist ensure the pin carries its own exact-SHA proof.
- Freeze compliance: exemption criteria now canon — forward-looking enforcement is precise.

## Late-cycle pin-candidate analysis — verified with correction

- **Alva `fc1f3a9`**: exact-SHA heavy green verified at `4ce7e70` — 53 steps, zero failures, including first heavy execution of the newly-enforced evidence-dependency scan. Correctly notes `4ce7e70` is tip-final product content BEFORE `6ac16f7`.
- **Pluto `691a6ad` correction — PAT-VERIFIED**: Alva's claim that `4ce7e70` "contains IVC collector repairs" is false — `6ac16f7` is a DESCENDANT of `4ce7e70` (merge-base verified both directions). Consequently `a5592a3`'s green run is exact heavy evidence for content through `6ac16f7` — a strictly later product tree than `4ce7e70`. Correct pin-candidate ordering: `a5592a3`-green ⊃ `4ce7e70`-green. Pluto's framing correction is exact.
- **Doctrine point sustained**: exact heavy green is necessary, never sufficient — IVC residuals (pre-refusal output emission, self-attested authority, semantic matrix drift), SE-R3 containment, Gate-C eval/alias residuals, signature SEM residuals, and the unlanded settlement-isolation patch all remain open. No pin is imminent; the fleet is correctly treating green as one input among many.

## Watch items

1. **Pin selection**: corrected candidate ordering — `a5592a3` green covers through `6ac16f7` (⊃ `4ce7e70`); but open residuals (IVC, SE-R3, Gate-C eval/alias, SEM, settlement patch) mean pin awaits repair closure + CTO freeze disposition for `6ac16f7`/`a5592a3` batch.
2. Freeze-exemption boundary enforcement: any app/lib/db/product-behavioral commit = absolute freeze, no exceptions.
3. Settlement isolation patch application post-window.
4. SE-R3 containment escapes (Pluto-reproduced `../../` path escapes + mtime nondeterminism) — open.
5. Hash-only gate-c scanner migration delivery.
6. Binding UAT at final pin: two-site escrow race probe, interference-exclusion witnesses, fresh provisioning (reprovision doctrine).
7. EDGE-1 disposition; RT-G24V-01 disposition.
