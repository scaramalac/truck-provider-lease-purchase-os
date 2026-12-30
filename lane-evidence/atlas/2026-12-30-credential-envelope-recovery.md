# ATLAS census atom — credential-envelope recovery + ceremony anatomy correction (2026-12-30)

Lane: ATLAS (healthy-minnow) · probes: `probe-arrangement-chain.mjs` (two iterations) · byte-reads: components/step-up-form.tsx, arrange-recon-users.mjs

## Byte-proven findings

1. **CREDENTIAL-ENVELOPE RECOVERY PASS** — `synthetic.reconapprove@example.invalid` login byte-confirmed with the password recorded in `arrange-recon-users.mjs` (`AtlasReconApprove-Pw-2026-12-28!`) plus `.mfa-secret-reconapprove` TOTP. The fixture-credential gap reported in the prior atom is RESOLVED for the recon family: the envelope existed all along in the arrangement script itself. Lesson refined: the gap was inventory-indexing, not envelope absence — fixture credentials must be indexed in a single registry (corrective byte-specified).
2. **Ceremony anatomy byte-read — harness bug root-caused** — the privileged step-up form's OTP input is `name="code"` (inputMode numeric, autocomplete one-time-code), NOT `name="otp"`. Two arrangement-chain iterations failed ceremony completion purely because the probe filled a nonexistent `otp` field — harness defect, zero product implication. Hidden fields byte-read: actionClass/returnPath/errorParam machine-carried — the ceremony is a generic privileged-class mechanism, return-path-aware.
3. **Refusal-triggered ceremony ordering byte-confirmed a second time** — assign attempt before ceremony correctly redirected to `?error=privileged-step-up-required`; no speculative elevation possible.
4. **Role-permission lattice byte-verified at DB depth** — `integrations.manage` is carried by exactly `company_owner` + `system_administrator` (role_permissions table byte-query); reconapprove's compliance/financial_controller/executive_management triad does not include it — the assignment step of the arrangement is genuinely necessary, not bypassable.
5. Honest negative: reconapprove correctly received `/forbidden` at integrations without the sysadmin grant — permission enforcement byte-confirmed incidentally during the failed arrangement.

## Open inventory (next resume, all blockers now removed)
Corrected probe (code-field fix) → owner ceremony+assign sysadmin→reconapprove → reconapprove ceremony+review+approve positives on batch 493d3563 → owner revoke restoration. Every element is now byte-mapped with working credentials.
