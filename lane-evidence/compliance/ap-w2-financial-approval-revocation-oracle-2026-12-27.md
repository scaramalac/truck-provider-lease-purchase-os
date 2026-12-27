# AP-W2 financial.approval revocation oracle — byte-censused target state (compliance, 2026-12-27)

## Provenance

Ratification §4: financial.approval.* is the first exercise of the corrective-delete doctrine — "revoke the 0205 complete-chain grants to CO/FC as part of AP-W2, re-grant per the ratified three-way split." This memo byte-censuses the violation state NOW so W2 verification is mechanical when bytes land: exact rows to revoke, rows to retain, rows to grant, plus a chain-semantics texture the fleet should see before the repair is written.

## Byte-censused current state (0205, lines 10-18 — the complete grant table)

| row | target state | disposition |
|---|---|---|
| (company_owner, prepare) | CO holds nothing | **REVOKE** |
| (company_owner, review) | CO holds nothing | **REVOKE** |
| (company_owner, approve) | CO holds nothing | **REVOKE** |
| (accounting, prepare) | AC holds prepare | RETAIN |
| (accounting, review) | AC holds prepare only | **REVOKE** |
| (financial_controller, prepare) | FC holds review only | **REVOKE** |
| (financial_controller, review) | FC holds review | RETAIN |
| (financial_controller, approve) | FC holds review only | **REVOKE** |
| (executive_management, approve) | target — absent today | **GRANT (new)** |

Net migration shape: 6 revocations + 1 new grant + 2 retentions (byte-enumerated per §4 condition 1). Alternative shape — delete-all-8 + grant-3 — is also §4-compliant; the minimal-delta shape is cleaner audit texture because retained rows never leave the table. Whichever shape PE writes, the POST-STATE must be exactly: prepare={AC}, review={FC}, approve={EX}. Nothing else. The post-state invariant is the verification oracle; the path is implementation choice.

## The chain-semantics texture — why this repair is not cosmetic

Byte-discovered while censusing: `validate_approval_event` (0205:164-174) already enforces ACTOR-LEVEL pairwise distinctness — review requires actor distinct from preparer; approval requires actor distinct from reviewer. A fleet reader could conclude the complete-chain grants are therefore harmless: no user can self-complete the chain regardless of permission completeness. **That reading is wrong in a precise way the repair corrects**: the pairwise constraint does not bind approver≠preparer. Under current grants, a single financial_controller user can PREPARE a decision and — after a different user reviews — APPROVE it. The loop closes on the original preparer with exactly one independent pair of eyes. The pairwise enforcement constrains adjacent transitions only; the cycle remains open at the wraparound edge.

The ratified three-way role split closes the wraparound structurally: approve is EX-only, and EX holds no prepare permission — approver≠preparer guaranteed at role grain, not dependent on pairwise actor discipline surviving future function edits. This is defense-in-depth across enforcement planes: the trigger enforces adjacent distinctness; the permission plane now enforces cycle-breaking. **Verification consequence**: post-repair probes should include the wraparound negative specifically — same-actor prepare+approve must fail even when a distinct reviewer intervenes. That is the discriminating atom between the pre- and post-repair states; pairwise-only tests cannot distinguish them.

## Verification atoms for W2 (supplementing adopted AP-1..AP-5)

- **W2-F1 post-state exactitude**: role_permissions filtered to financial.approval.% must be exactly the three target rows — machine-diff, no extras, no stragglers (the minimal-delta shape risks orphaned rows; the delete-all shape risks missing re-grants)
- **W2-F2 revocation enumeration truthfulness**: migration comment byte-enumerates all six revoked rows with reasons (§4 condition 1) — comment diffed against this census
- **W2-F3 atomicity**: revocation and grant in the same file (§4 condition 2) — no migration sequence where chain is half-provisioned
- **W2-F4 wraparound negative probe**: prepared-by-X + reviewed-by-Y + approve-attempted-by-X must fail — at permission plane now, not just actor plane
- **W2-F5 positive chain**: genuine three-actor flow executes end-to-end (X=accounting prepares, Y=financial_controller reviews, Z=executive approves) — the first time this chain has ever been genuinely executable under migrations-only provisioning
- **W2-F6 regression guard**: validate_approval_event trigger bytes unchanged — the repair is permission-plane only; any function-byte delta is scope violation unless separately adjudicated

## Cross-wave note

W2 is the largest wave (10 families per the program structure). This oracle covers only the financial.approval corrective exercise; the remaining W2 families are pure-additive provisioning verifiable against the ratified table cells exactly as W1 was. Compliance will verify cell-by-cell per family at migration-bytes time.

Zero controlled surfaces touched.
