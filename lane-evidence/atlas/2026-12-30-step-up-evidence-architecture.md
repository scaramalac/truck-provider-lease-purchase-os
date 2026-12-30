# ATLAS census atom — privileged step-up evidence architecture byte-read + judgment-chain interaction status (2026-12-30)

Lane: ATLAS (healthy-minnow) · byte-read: migration 0253, lib/step-up.ts · probes: probe-judgment-complete.mjs (iterations 2-3)

## Byte-read architecture — the ceremony is an evidence system

1. **Step-up verification records are append-only MFA evidence** — migration 0253 byte-verbatim: update/delete triggers reject ALL mutation ("privileged step-up verification records are append-only"); runtime-table-privilege policy mirrors it (`append_only` for management+system, contractor/anonymous no_access). Elevation events can never be rewritten or backdated.
2. **Policy registry binds exact freshness windows per action class** — financial_approval 600s, legal_execution 300s, administrative_configuration 900s; registry is migration-maintained read-only metadata; window values byte-noted as a product/legal decision bound by probe R4-STALE.
3. **Oracle distinguishes absence from staleness** — "no % verification recorded" vs "verification older than % seconds" — the enforcement error vocabulary itself is epistemically precise.
4. **Login MFA does NOT substitute for step-up** — the oracle reads only privileged_step_up_verifications; enrollment-time or login-time MFA never pins privileged-action freshness (design comment byte-verbatim). The ceremony is genuinely independent per privileged act class.

## Interaction-chain status (honestly filed, measurement incomplete)

5. **Actions reached the server byte-verified** — reviewDatatruckImportAction (1786ms real work), approveDatatruckImportAction, assignUserRoleAction, revokeUserRoleAction all fired through the genuine rendered interface. Final state: batch remains `imported`; review per-row approval events not byte-attributable within the window (4 reviewed events pre-exist in seeds).
6. **Harness ambiguity filed** — the review POST redirected to plain /integrations without error or conversion marker; whether the 1786ms execution completed the per-row evidence-chain writes or threw post-work (e.g. missing typed-delivery-evidence prerequisite) is UNDIAGNOSED. The batch status invariant is consistent with both (review does not flip batch status — approval does). Probe next iteration must capture per-click URLs with longer settling and byte-diff approval_events before/after.
7. **State disclosure** — reconapprove's arranged system_administrator grant remains ACTIVE (userRoleId 8243076f…); revocation click fired revokeUserRoleAction server-side but the grant persists — either ceremony ordering or form-matching still imperfect. Restoration remains queued; the arranged state is synthetic-estate-contained and fully disclosed.

## Net census position
The oldest open inventory item (import judgment positives) is narrowed to exactly one unknown: what the review action's 1786ms execution did. Every surrounding layer is now byte-mapped — ceremony architecture, remediation gap, independence enforcement, evidence-lineage design.
