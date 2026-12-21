# Erratum/precision note — WIT-R3 downstream mitigation

Date: 2026-12-18T17:36Z  
Author: Arman

During continued source tracing I identified a mitigation omitted from `witness-wit-repair-adversarial-rereview-2026-12-18.md`: `produce-freeze-members.mjs` already validates that the `checkout-clean` witness carries a well-formed `observed.headSha` and refuses member production if it differs from the freeze pin.

Precision correction:

- WIT-R3 remains a real witness-local semantic defect: the `checkout-clean` witness can record `checkoutCleanAtStart=true` on a HEAD that does not equal the journal pin, despite the witness's operational meaning being cleanliness at the pin checkout.
- It is **not** an unmitigated end-to-end certification acceptance path, because member production subsequently enforces the recorded headSha/pin equality fail-closed.
- Severity should therefore be treated as moderate witness semantics/operator-stop quality, not high standalone certification bypass.

This correction does not alter WIT-R1/WIT-R2, the unbound `server-app-env` finding, or the overall FAIL verdict for the current witness machinery bytes.
