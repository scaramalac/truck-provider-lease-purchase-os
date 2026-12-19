# DANA verification — P11-012 real sandbox adapter dedup repair

Date: 2026-12-19
Lane: dana (independent canon-compliance verification)
Writer delta under verification: `9e6149d5` docs(technical-writer): repair real sandbox adapter row dedup
Writer artifact: `lane-evidence/technical-writer/real-sandbox-adapter-dedup-repair-2026-12-19.md`
Compliance review under comparison: `lane-evidence/compliance/sandbox-adapter-dedup-canon-review-2026-12-19.md` (PASS-in-substance / RSA-DOC-R1 narrow)

## Verdict

**SUBSTANTIALLY CORROBORATED in substance — Dana independently detects the same RSA-DOC-R1 overbreadth: fully concordant with Compliance (twelfth convergent dual-assessed verification).**

### Corroborated (machine-verified, independent of compliance's probe)

1. **Matrix/CSV verbatim synchronization PASS** for all three cells — tenth consecutive clean cell-equality repair.
2. **Dedup correct; classification genuinely unchanged and accurately labeled** — mechanically verified: col9 `Blocked by an external dependency` before and after; artifact narrative accurate; "1 of 2 such rows" machine-verified exact (P11-012, P12-019). Per extinction-error doctrine: single accurate classification instance carries no extinction weight for CL-DOC-R1.
3. **Fail-closed boundary exact** — `createSignatureProviderAdapter` returns the synthetic adapter for `synthetic` and throws for every other union member with the verbatim error naming all three prerequisites: management authorization, scoped sandbox credentials, counsel/vendor review. Line-level: signature-provider.ts:206-209.
4. **Test pins exact** — `tests/unit/signature-provider.test.ts:46-47` pins `/not activated/` throws for both `esign_provider_a` and `esign_provider_f`; 3/3 test files passed in Dana's run (34/34 including the two structural suites).
5. **Validation-evidence correction genuine** — the corrected evidence cell now credits real committed coverage (the fail-closed pin) while preserving the future-evidence boundary and expressly rejecting mock/synthetic substitution. This is the correct repair pattern.
6. **Status wording accurate** — "fail-closed boundary is implemented and test-pinned" is machine-verified true.

### Independently detected defect — RSA-DOC-R1 substance concordance

The implementation cell closes: *"no provider credential storage, secret-management wiring, or sandbox environment configuration exists anywhere in the repository."*

Dana's independent scan, executed before reading compliance's review in detail, finds:

1. **Webhook-HMAC secret-resolution wiring exists and is per-provider wired**: `signature-service.ts:556` defines `allowedWebhookSecretEnvironmentVariables` mapping all seven union members; `resolveWebhookSecretReferences` implements `secret:env:` indirection with `_PREVIOUS` rotation support; migration `0111` carries `webhook_secret_ref` storage with a `secret:%` prefix CHECK.
2. **Sandbox-environment schema scaffolding exists**: migration `0111` constrains `environment in ('synthetic','sandbox')` with per-org/provider/environment uniqueness — relational scaffolding for sandbox configuration, though no configuration data exists.

Under strict canon reading the absolute negative is false as written. The charitable reading (outbound adapter credentials only) does not save it: the sentence says "anywhere in the repository" unscoped, and a canon consumer would wrongly conclude all secret machinery is absent when inbound webhook-authentication wiring is built and per-provider wired. **Dana concurs with RSA-DOC-R1 as a narrow documentation-truth corrective; central fail-closed claims are unaffected.**

### Executed evidence

- Positive static probe: **PASS — 5/5 groups, 22/22 controls** including positive RSA-DOC-R1 detection.
- Vitest: `phase12-traceability` + `phase11-legal-manifest` + `signature-provider` — **34/34 passed** (fail-closed pins executed green, not merely static).
- Migration-list validation: **PASS — 244 migrations**, manifest SHA `aec94c50…` unchanged.
- Phase 12 structural validation: **PASS — 175 requirements**, rollup unchanged.
- Legal validation: **PASS — 49 documents / 185 decision rows**.
- Typecheck: **exit 0 PASS**.
- No DB-backed surface implicated beyond static/pure scope.

### Queue reliability update

P11-012 is the ninth row whose central claims are accurate, but the **third consecutive narrow precision defect** in such rows (HG-DOC-R1 attribution compression; CL-DOC-R1 reverse/forward recurrences; RSA-DOC-R1 absolute-negative overbreadth). Trend: substance strong, precision discipline on absolute negatives and enumerations still corrective-obligated.

Residual queue: 13 rows (P11-013–P11-020, P11-022–P11-025, P11-032). New writer delta `8578534f` (embedded remote mobile signing, presumably P11-013) already landed and is next in Dana's verification queue.

Generated: 2026-12-19T13:20:36Z
