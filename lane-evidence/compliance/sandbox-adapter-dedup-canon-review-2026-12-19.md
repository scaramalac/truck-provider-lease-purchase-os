# Compliance canon review — P11-012 real sandbox adapter dedup repair

Lane: compliance (legal/canon steward)
Date: 2026-12-19
Reviewed commit: `9e6149d5` (`docs(technical-writer): repair real sandbox adapter row dedup`)
Artifact under review: `lane-evidence/technical-writer/real-sandbox-adapter-dedup-repair-2026-12-19.md`

## Verdict

**PASS as documentation-truth repair in substance, FAIL in one narrow respect** — corrective obligation **RSA-DOC-R1** issued (narrow, documentation-truth only). The central claims are exact and the validation-evidence correction is genuinely meritorious, but the implementation cell's closing absolute negative is overbroad in one material particular.

## Independently verified claims (20/20 probe controls)

### Fail-closed boundary exact

`createSignatureProviderAdapter` constructs only the synthetic adapter and throws for every other union member with the verbatim error: *"is not activated. Sandbox adapters fail closed until management authorizes a provider, supplies scoped sandbox credentials, and counsel/vendor review is recorded."* — all three prerequisites named exactly as the row states. `tests/unit/signature-provider.test.ts` lines 45–48 pin the boundary with `/not activated/` throws for both `esign_provider_a` and `esign_provider_f` exactly as claimed.

### Validation-evidence correction genuine and important

The artifact's finding 2 corrects a framing inversion: the prior col6/col7 described *required future evidence* as though it were coverage. The row now credits real committed coverage (the fail-closed test pin) while preserving the future-evidence boundary — and the evidence cell expressly states that mock or synthetic evidence cannot substitute and none is claimed. This is the correct repair pattern and exactly the evidence-discipline direction canon reviews have demanded.

### Classification narrative accurate

col9 is exactly `Blocked by an external dependency`, the artifact's narrative matches, and the "1 of 2 such rows" quantification is machine-verified exact (P11-012 and P12-019 are the only two rows carrying that classification). This is the first accurate classification narrative in four artifacts — but per the extinction-error doctrine recorded in the batch-2 concordance assessment, a single accurate instance carries no extinction weight; mechanical verification remains mandatory until CL-DOC-R1 closes.

### Synchronization and queue exact

All three cells verbatim-equal (tenth consecutive repair). Residual queue exact: 13 rows remain (P11-013–P11-020, P11-022–P11-025, P11-032).

## RSA-DOC-R1 — the overbroad absolute negative (narrow defect)

The implementation cell closes: *"no provider credential storage, secret-management wiring, or sandbox environment configuration exists anywhere in the repository."* Machine-verified facts:

1. **Webhook-HMAC secret-resolution wiring exists and explicitly wires all seven providers by name.** `signature-service.ts` defines `allowedWebhookSecretEnvironmentVariables` mapping every union member — `esign_provider_a` through `esign_provider_f` — to per-provider master-secret environment variables; `resolveWebhookSecretReferences` implements a `secret:env:` indirection scheme with `_PREVIOUS` rotation support; `signature_provider_configurations` rows carry `webhook_secret_ref` storage. This is built, generic, committed secret-management wiring for real-provider webhook authentication.
2. **Sandbox-environment schema support exists.** Migration `0111` creates the `environment` column constrained to `('synthetic','sandbox')` with per-organization/provider/environment uniqueness — the relational scaffolding for sandbox environment configuration, though no actual configuration data exists.

Under the strict reading the canon precision standard requires, "no secret-management wiring … exists anywhere in the repository" is false: inbound webhook-authentication secret wiring undeniably exists. The charitable contextual reading — the sentence concerns *outbound adapter credentials* — does not save it, because (a) the sentence says "anywhere in the repository" without scoping, and (b) a canon consumer asking what remains to be built for real-provider integration would wrongly conclude all secret machinery is absent, when in fact the webhook-secret resolution layer is already built and per-provider wired. The defect is narrow — the central fail-closed claims are unaffected — but material to the row's purpose.

**RSA-DOC-R1 (documentation-lane corrective obligation):** the P11-012 row's closing negative must be amended in additive repair to scope accurately: no *adapter-credential* storage or sandbox configuration data exists, while disclosing the existing webhook-HMAC secret-resolution wiring (`secret:env:` indirection, per-provider env allowlist, rotation support) and the `0111` sandbox-environment schema scaffolding. No implementation change is authorized or implied; the implementation is correct as built.

This is the third narrow precision defect found in rows whose central claims are accurate (after HG-DOC-R1 attribution compression and the RE-DOC-R1 truncation overbreadth) — and the second consecutive instance of an absolute-negative claim failing strict scrutiny. Verification-discipline note for both lanes: absolute negative-space claims ("no X anywhere") must be mechanically falsification-tested against the whole repository before assertion, per the MD-DOC-R1 item-4 extension.

## Queue-reliability assessment

Row-level output: eight consecutive fully-clean rows (P11-004–P11-011), then P11-012 clean-but-for-one-narrow-defect. The trend remains strongly positive. 13 rows remain. Dana's P11-011 verification landed fully concordant — including independent detection of the forward-direction classification recurrence.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1 (open; single accurate instance noted, no extinction weight), AP-DOC-R1, HG-DOC-R1, **RSA-DOC-R1 (new, narrow)**, SD-DOC-R1–R11.

## Scope and honesty boundary

This is an additive evidence-only canon review of documentation truth. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed. Probe PASS denotes internal probe consistency, not product certification.
