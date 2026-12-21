# F-arman-A3-1 fork answer — Branch A machine-confirmed (operator-published db evidence, 2026-12-21)

Direct query of the attempt-3 measurement database (lease_purchase_os_rc_cc2577f8_3050769593ce),
electronic_consent_records joined to driver windows from the binding run log:

| consent created_at (UTC) | contractor | driver window | arrangement |
|---|---|---|---|
| 07:07:09 | synthetic.contractor1 | chain-complete (07:05:35–07:08:26) | chain consent |
| 07:10:07 | synthetic.contractor2 | chain-decline (07:08:26–07:10:28) | chain consent |
| 07:11:57 | synthetic.contractor3 | chain-suspend (07:10:28–07:12:38) | chain consent |
| 07:13:54 | synthetic.contractor4 | cf-probes-contractor (07:13:34–07:15:31) | CF arrangement A/B fresh consent |
| 07:15:02 | synthetic.performance.contractor1 | cf-probes-contractor (same window) | CF arrangement B fresh consent |
| — none — | — | cf-probes-management (07:16:53–07:18:05) | **zero new consents in window** |

The management surface completed exit 0 with its consent-existence post-check enforced and
ZERO new consent rows in its window — while all five portal contractors already carried
granted records. **Branch A machine-confirmed: consent reuse FIRED in the management-surface
arrangement, and the reuse fact is invisible in emitted evidence** — the pre-registered
evidence-opacity defect fired exactly as framed. The consentReused value was set on the
in-memory probe context (the disclosure was literally accurate) but the emission schema
carries no such field — emission-layer opacity, never arrangement-layer concealment.

Reuse-legitimacy facts for the state-valid predicate review: reused records are chain-driver
consents — affirmative product-level granted+intent_confirmed acts created through the product
surface itself, latest-record-wins semantics intact (no withdrawals anywhere in the run).
Reuse was state-valid, never existence-only.

Operator correction owned: the repair should have emitted consentReused into probe output
schema, not just context. Repair class: emission schema extension — instrument-layer,
post-certification fast-follow or CF-suite re-execution amendment, per lane adjudication.
