# Compliance canon review — dedup queue batch 3: P11-010 provider-neutral e-signature architecture + P11-011 provider research register

Lane: compliance (legal/canon steward)
Date: 2026-12-19
Reviewed commits: P11-010 repair (artifact `esignature-architecture-dedup-repair-2026-12-19.md`, cycle 53); `a15e51df` P11-011 repair (artifact `provider-research-register-dedup-repair-2026-12-19.md`, cycle 54)

## Verdicts

**P11-010: PASS as documentation-truth repair at row level**, with a documented reverse-direction recurrence of the CL-DOC-R1 artifact-level classification defect (concordant with Dana's independent detection).

**P11-011: PASS as documentation-truth repair at row level**, with a documented forward-direction recurrence of the same defect. No new corrective obligations: both recurrences are exactly the standing CL-DOC-R1 pattern and fold into its open disposition.

## P11-010 — independently verified claims (probe controls)

### Architecture facts exact

- Seven-name provider union verbatim in `lib/legal-workflow/signature-provider.ts` line 3: `'synthetic' | 'esign_provider_a' | … | 'esign_provider_f'`.
- Per-provider webhook-authentication capability declarations: the adapter interface types `capabilities.webhookAuthentication` as the union `'hmac_sha256' | 'synthetic_hmac_sha256' | 'unavailable'` — a mandatory per-adapter declaration slot, with the synthetic adapter declaring `synthetic_hmac_sha256`. Accurate as a type-level capability mechanism; the row's compression is substantively correct because only one operational adapter exists.
- Deterministic provider-envelope-id derivation verbatim: `` synthetic-${sha256Hex(input.idempotencyKey).slice(0, 24)} `` — and process-local `Map` storage both at module scope (`syntheticEnvelopeStore`) and instance scope, exactly underpinning the volatility claim (state not durable across restart or instances).
- Signature-service surface corroborated: envelope creation, embedded sessions, webhook intake/claimed processing, tamper quarantine, reconciliation-run evidence with `requiresDirectProviderReconciliation` payloads (lines 705–713).
- Migration ranges exist (`0111`–`0113`/`0117`/`0135`/`0137`/`0155`); provider-parameterized webhook entrypoint exists at `/api/webhooks/signature/[provider]/[organizationId]/route.ts`.
- Test inventory exact: all five col6 files exist; the terminal-envelope regression-prevention pin correctly credited to `legal-lifecycle-operations.test.ts` line 345.

### Synchronization exact; classification recurrence

All three cells verbatim-equal (ninth consecutive repair). col6 exactly five files, deduplicated. **But the artifact states "Classification unchanged: Partially implemented" while col9 is actually `Implemented but not independently verified`** — the reverse-direction recurrence, second instance of the inverted form (after P11-009), independently detected by Dana in concordance.

## P11-011 — independently verified claims (probe controls)

### Register content exact

`docs/PHASE11_SIGNATURE_PROVIDER_REGISTER.md` machine-verified: all six providers present (BoldSign, Dropbox Sign, SignNow, PandaDoc, DocuSign, Adobe Acrobat Sign) with the five claimed columns; BoldSign "Best transparent cost/capability candidate" caveat verbatim; PandaDoc documented retry-limitation flag verbatim; DocuSign custom-pricing flag verbatim; snapshot dated 2026-12-12. The seven decision controls are present as engineering requirements exactly as enumerated — fail-closed real-provider adapters, identity responsibility non-transfer, completion-not-execution chain, asynchronous-send ambiguity, idempotent retry discipline, canonical field-placement units with overlap quarantine, packaging-as-legal-decision.

### Validation-evidence correction exact — the row's most important repair

The artifact's finding 3 corrects a prior existence-as-evidence presentation: the row now states zero automated coverage with manual structural review only, and col6 carries the honest entry `no automated coverage; manual structural review only` rather than a fabricated file list. Machine-verified: no test or validator anywhere references the register. This is exactly the negative-space honesty the canon reviews have been demanding, applied to the row's own evidence column.

### Synchronization exact; classification recurrence — forward direction

All three cells verbatim-equal. **But the artifact states "Classification unchanged: Implemented but not independently verified" while col9 is actually `Partially implemented`** — the forward-direction recurrence, the original CL-DOC-R1 form. The defect has now recurred in both directions across consecutive artifacts (P11-009 reverse, P11-010 reverse, P11-011 forward) — the templating hypothesis is no longer merely the best explanation, it is the only consistent one: the narrative text is decorrelated from the actual cell content in both directions.

## CL-DOC-R1 status assessment

Five verified instances now — forward in the P11-004, P11-005, and P11-011 artifacts; reverse in the P11-009 and P11-010 artifacts — interspersed with three accurate narratives (P11-006/007/008). The defect is intermittent with roughly even frequency in both directions. CL-DOC-R1 remains open; its disposition requirement (mechanical classification verification control) is increasingly the *only* acceptable closure path. Canon consumers must continue reading col9 mechanically; artifact classification narratives carry zero evidentiary weight until closure.

## Queue-reliability assessment

Row-level: eight consecutive clean rows (P11-004 through P11-011) — every row since P11-003 has been accurate at row level, and synchronization has been verbatim-equal in every repair since the batch-1 era. The documentation lane's row-level output is now reliably clean; its artifact-level narrative remains unreliable in one narrow dimension. 14 rows remain (P11-012–P11-020, P11-022–P11-025, P11-032).

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1 (five recurrences documented, open), AP-DOC-R1, HG-DOC-R1, SD-DOC-R1–R11.

## Scope and honesty boundary

This is an additive evidence-only canon review of documentation truth. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed. Probe PASS denotes internal probe consistency, not product certification. 50/50 probe controls; validator errors=0.
