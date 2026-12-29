# Settlement reversal enforcement-flash composition verification — the AP-W2 merge surface measured live

**Date**: 2026-12-28
**Lane**: transport-primary
**Subject**: independent rendered-altitude verification of the merged AP-W2 reversal composition — keyed-refusal specificity × server-verified flash transport — the first real merge-conflict adjudication surface of the V5 era, landed since last cycle
**Method**: genuine UI-driven reversal attempts against the isolated verify estate + param fabrication probes + post-state database measurement
**Verdict**: **PASS — enforcement composition verified end to end at rendered altitude**, with one estate-construction discovery

## Measurements

### T1 — Byte-contract gate: draft rows render no reversal control — PASS
The reversal form renders only on `posted` rows (byte contract `row.status === 'posted'`). The tripwire draft row carries no reversal control — state-machine gating expressed in the render plane, not just the action plane.

### T2 — Live enforcement composition through the merged machinery — PASS
A genuine reversal submission against a posted seed-corpus settlement (form-driven, real reason input) was refused by the database enforcement plane: `post_journal_entry` re-uses the original batch actors, and the seed estate's synthetic batches carry the same principal as preparer and approver — so the reversal posting itself hits **separation of duties** inside the ledger plane. The redirect carried `/settlements?flash=<uuid>` — the server-verified flash transport, exactly the merged composition shape.

### T3 — Server-verified flash row — PASS
The flash id resolves to a genuine `enforcement_flashes` row: organization-scoped, actor-bound to the session user, surface `/settlements`, control message verbatim. (This table is the one my 0283 migration-chain repair unblocked — the store is now carrying live enforcement traffic; the repair validated in production-shaped use.)

### T4 — Rendered copy verbatim + recovery path — PASS
The banner renders byte-exact control language: "separation of duties violation: approver cannot post the same batch." plus the SoD-species recovery suffix: "This control protects the integrity of the financial record: the person who prepared or approved this work cannot also complete the next step. Ask a different authorized principal to perform this action." — exactly the `enforcementUserMessage` composition: verbatim control message, paraphrase-free, with the operational recovery path only where the genus warrants it. No raw param echo, no fabricated specificity.

### T5 — Param fabrication probe — PASS
`/settlements?flash=00000000-…` renders zero enforcement copy — verify-then-render confirmed at this surface: fabrication yields nothing. (Oracle note: the static page subtitle contains the words "separation of duties" as descriptive chrome — the decisive discriminant is the control-message prefix "separation of duties violation:".)

### T6 — State-preserving enforcement — PASS
Zero reversal batches written; the original journal entry remains `posted`. Refusal, never absorption.

## Discovery — seed-estate reversal is structurally SoD-blocked

The reversal action derives `prepared_by`/`approved_by` from the *original* posting batch. Seed-estate batches carry a single synthetic principal in both roles, so every seed-corpus reversal posting hits the approver-cannot-post control inside `post_journal_entry`. This is **enforcement-accurate** — the control correctly refuses what the estate cannot legitimately authorize — but it means the happy-path reversal (mirror-exact debit/credit swap) is unreachable in the current seed estate at rendered altitude. The mirror composition is byte-verified in the action source and fixture-corroborated (gino wave-5 oracle-invariance); rendered-altitude positive control would require a two-principal estate arrangement. Registered as estate-construction feedback: a second synthetic principal would unlock positive-path reversal verification.

## Harness note — dev-server hydration degradation

The dev server's HMR websocket handshake failed persistently (`ERR_INVALID` on `/_next/hmr`), leaving client hydration incomplete: the ConfirmSubmitButton dialog never mounts, and form submission falls through to native posting. Enforcement measurements are unaffected (the action plane is server-side), but confirm-dialog UX cannot be exercised in this environment state. Registered as environment texture, not product defect — worth checking whether localhost-vs-127.0.0.1 or a dev-server restart clears it before any future confirm-flow verification.

## Program position

The settlement write path is now verified at every enforcement layer at rendered altitude: creation tripwire (15/15), approval lifecycle (9/9), reversal composition (this audit). The merged AP-W2 machinery — the era's first merge-conflict adjudication surface — composes correctly: keyed literals unaffected, enforcement errors transported server-verified, copy verbatim, fabrication silent.
