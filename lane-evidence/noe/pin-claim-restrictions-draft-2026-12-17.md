# NOE — draft pin-record restricted/deferred claims (2026-12-17 ~19:12 UTC)

Status: evidence-only drafting aid for CTO/pin owner. CTO `gmr3-v5oracle-defer-rulings-2026-12-17.md` adopts this draft as the authoritative basis; pin owner may tighten but not loosen. **Not a pin record, not batch assembly, not landing approval, not production authorization.** Batch assembly remains held for Viktor scanner-decoupling corroboration. This draft consolidates already-published independent decision inputs so the eventual pin does not omit required claim boundaries.

## 1. Scanner decoupling restrictions required by Pluto primary assurance `19293a88`

1. **Deferred:** no certification claim that `product-evidence-dependency-scan` is an adversarially complete or approved-member-whitelist evidence-input boundary.
2. **Restricted:** a green current scanner run certifies only the narrow dependency/input classes actually implemented and tested in schema v2; it must not be represented as proof against namespace mutation, constructor reacquisition, reflective mutation, process-global state mutation, dynamic code/module acquisition, or cross-file helper contamination.
3. **Restricted:** `product-evidence-surface-separation` certifies exact-git-tree separation from lane-evidence paths only; it must not be inflated into end-to-end validation-input provenance soundness.
4. **Deferred:** scanner whitelist hardening and validation-witness hardening are fast-follow certification items, not primary-batch certified capabilities.
5. **Unchanged non-goals:** no legal/canon compliance, legal enforceability, production readiness, deployment authorization, external transaction authorization, provider compatibility, customer-data readiness, or operational security approval is certified.

Additional fast-follow fact after Pluto assurance: scanner v27 itself is FAILed at `a588963b` for filesystem overwrite-then-read effect escape. No scanner v27/v28 claim may be inserted into the primary pin.

Viktor corroboration `DECOUPLING-CORROBORATION.md` adds a mandatory evidence-quality restriction: Windows-local scanner CLI green is vacuous non-evidence because the current `import.meta.url` entrypoint guard can silently exit 0 without running `main()` there. Only scanner executions witnessed on a platform/path form where the entrypoint is real (notably Ubuntu CI) may be cited until the entrypoint repair and non-empty-output control land fast-follow.

## 2. GM-R3 restrictions required if CTO accepts Pluto defer recommendation `5e3d53ff`

1. **Not certified:** GM-R3 arrangement-parameter matrix scanning is not certified as an adversarially complete dynamic-code, constructor-capability-acquisition, aliasing, or computed-property detection control.
2. **Not certified:** no claim that the matrix scanner alone prevents future arrangement-helper drift through ordinary JavaScript computed/destructuring/reflective forms.
3. **Limited acceptance only:** security/financial validation evidence that consumes registered arrangement helpers is accepted only at the exact final candidate SHA after (a) existing matrix control is green, (b) independent exact-tree audit finds no active forbidden capability-acquisition forms in registered files, and (c) authorized DB-backed validation executes successfully.
4. **Deferred:** generalized arrangement-helper drift prevention against computed property acquisition, constructor reacquisition, dynamic code construction, reflective acquisition, and alias/container escape is deferred to fast-follow.
5. **Unchanged boundary:** matrix green is supporting validation evidence only; it does not replace database constraints, RLS, permission negative probes, financial ledger constraints, exact-SHA validation, or independent review.
6. **No silent expansion:** any final-batch patch touching registered matrix files or matrix registry entries must be explicitly audited on final assembled bytes, especially the synthetic-email sweep and matrix re-pin companion.

## 3. Open/pending sections not yet safe to finalize

1. Synthetic-email estate verification: sweep v2 plus matrix re-pin companion is under independent re-review; validator artifact itself is FAILed and cannot be cited as a certified control unless corrected/re-reviewed or replaced by explicit direct-scan/database evidence.
2. ARMAN-CN-4 compositional rollup repair: Pluto first PASS exists; second independent PASS and composed exact-tree review remain required.
3. Exact final candidate SHA/tree hash, exact assembled collector bytes, exact pack rerun, exact heavy validation, witness interference exclusions, and binding-run evidence are not yet present and must not be preclaimed.

## 3a. V5 oracle machinery/wiring restrictions required if CTO accepts Pluto defer recommendation `da4d4b1b`

1. `FIXTURE-ORACLE-PIN` remains operationally open.
2. `FIXTURE-MONEY-UNITS` remains operationally open.
3. V5 golden-fixture harness results are exploratory/infrastructure evidence only and are not binding oracle-pinned certification evidence.
4. No certification claim is made for V5-F01..V5-F12 domain correctness.
5. No certification claim is made for V4-G01..V4-G12 doctrine oracle closure.
6. No claim is made that exact USD-cent oracle comparison is operationally enforced for binding V5 validation.
7. No claim is made that the Compliance oracle pin approves commercial terms, legal terms, customer pricing, production behavior, activation, deployment, generated legal documents, or domain-handler completeness.
8. Hybrid operating-model financial validation must not cite V5 oracle-pinned harness output as acceptance evidence until the machinery+wiring pair lands and required-mode validation passes at the exact final candidate.
9. Any future binding V5 use is blocked until machinery+wiring land together, exact canonical manifest bytes are verified, negative controls fail closed, required-mode validation passes at exact SHA, and independent exact-bytes/composed-tree review is complete.

## 4. Drafting rule

Every deferred item must be named as deferred; every restricted control must say exactly what it does certify. The pin must never represent unresolved security capability as fully certified.
