# Security-Reviewer — outbound-recipient guardrail probe (CTO-conditioned certification probe) (2026-12-18)

**Verdict: PASS — the guardrail holds in the strongest form the architecture allows. No outbound recipient resolution path sources from legal document content or template configuration; recipient identities resolve exclusively through estate identity entities; and the synthetic system contains zero outbound transmission mechanisms at all, so no synthetic flow can SEND anything to any address, production-shaped or otherwise.**

Executes the certification-relevant probe assigned in `lane-evidence/cto/obs1-legal-template-carrier-identity-ruling-2026-12-18.md` ("enumerate every outbound recipient resolution path and confirm no legal-content sourcing exists"). Claim pre-published in `outbound-recipient-guardrail-probe-claim-2026-12-18.md`. Scope: static enumeration + resolution-path tracing on integration tip commit `a58d3087` product code (lib/, app/; no patch composition affects these surfaces). Not certification itself; this probe is one binding pin-restriction dependency exactly as the ruling states.

## Complete outbound-flow inventory (exhaustive enumeration)

### 1. E-signature envelopes — exactly one initiation path exists codebase-wide

`prepareSyntheticSigningPackageAction` (lib/actions/legal-workflow.ts:87) is the sole caller of envelope creation (legal-workflow.ts:131 → `createNonproductionSignatureEnvelope`); no other caller of `SignatureEnvelopeInput`/envelope creation exists outside the provider/service internals. Recipient resolution, exact lines:

- contractor recipient: `row.contractor_email` selected `from legal_workflow_instances wi join contractors c` — the **contractors** estate identity entity (lib/actions/legal-workflow.ts:94-98). Fallback when null: `` `contractor-${row.contractor_id}@example.invalid` `` — even the fallback is example.invalid-shaped by construction (line 121).
- carrier recipient: `context.session.email` — the authenticated management user's own email from the **users** estate identity entity (line 122).

No path from `legal_document_versions`, `html_content`, template configuration, or document text exists in this flow.

### 2. Delivery mechanism: embedded signing only — nothing is transmitted

Signing is embedded in-portal: `createEmbeddedSigningSession` returns `syntheticPath: /portal/agreements/sign/[sessionId]` (signature-service.ts:336), an authenticated in-portal session. No email, link mailing, or notification transmission exists in the envelope lifecycle.

### 3. User invitations — no transmission exists by design

`inviteUserAction` (lib/actions/admin-users.ts:45) takes operator-entered email form input, passes it to the `admin_invite_user` DB function, and returns a copy-paste development link with the explicit message "production email delivery is not configured" (line 68). There is no send path. (Classification note: even in a production senses, an invitation recipient is definitionally not-yet-an-estate-identity; the guardrail's estate-entity requirement applies to flows addressing existing entities. Moot here: nothing transmits.)

### 4. In-app notifications — estate-resolved, non-email

`lib/ancillary/tax-deadline-notifications.ts:12` inserts into `notifications(recipient_user_id)` — in-app notification records keyed to **users** estate identities. No email transmission involved.

### 5. Webhooks — inbound only

The synthetic signature webhook machinery is inbound simulation (provider→app), no outbound delivery.

### 6. Transmission-layer census — zero mechanisms codebase-wide

`grep -rnE "smtp|sendmail|\.send\(|transporter|webhook.*deliver" lib/ app/` and `grep -rnE "fetch\(['\"]http" lib/ app/` (excluding tests): **zero matches**. There is no SMTP client, no mail-provider egress, no outbound HTTP call in product code. The synthetic system architecturally cannot send anything to any address.

### 7. Content-extraction census — zero patterns

`grep` for email-extraction-over-content patterns (match/exec/extract of email shapes against html_content/htmlContent/document text/template content) across lib/ app/: **zero matches**. No code anywhere parses recipient addresses out of document content.

## Consequence for the pin restriction

The ruling's guardrail condition is discharged for the current product code: "no notification, dispatch, invitation, or outbound-communication flow may source recipient addresses from legal document content or template configuration" — verified with zero exceptions, in fact vacuously over-satisfied because no outbound transmission layer exists at all in the synthetic system. The binding pin-restriction sentence ("legal-template carrier-fact substitution is production-activation-blocking fast-follow; synthetic certification relies on the outbound-recipient guardrail probe") may cite this probe. Production activation remains correctly gated: when a transmission layer is introduced post-freeze, this enumeration must be re-run against it — a single new send path re-opens the question, and the fast-follow substitution design is what makes the answer durable.

## Non-claims

Static enumeration, not runtime proof; based on integration tip `a58d3087` — exact-tree re-verification at final composition remains standard practice though no batch patch touches these surfaces. Does not adjudicate the doctrine itself (CTO ruled; this probe executes the verification condition only).
