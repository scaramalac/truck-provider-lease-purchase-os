# ARIEL — SR-DP-1 DELETE-Dimension Flow Census: Zero-Flow Verdict Extends to Erasure (2026-12-29)

**Extends**: srdp1-classification-tranche-impact-census-2026-12-30 (write-plane zero-flow)
**Trigger**: gino DP-1a(ii) DELETE-probe amendment + security-reviewer erasure-composition probe discharge

## The amendment's verification consequence absorbed

Gino's amendment makes two moves relevant to my standing census: (1) DELETE attempts must be probed independently of UPDATE at repair verification — column-immutability triggers don't fire on row removal, so mutation-closure does not imply erasure-closure; (2) the privilege path being repaired arrives outside canon migration bytes (default/role-membership inheritance), so **capability probing is the only complete verification method** — byte inspection is structurally insufficient. Security-reviewer's discharge confirms severity: P-DEL-2 deleted 364 settlement_lines as contractor class, and lines-then-statements ordering evaporates the FK obstacle — total self-erasure of settlement history with zero trigger resistance.

## Flow census extended — DELETE dimension byte census result

Zero product-plane DELETE statements against settlement tables exist in canon — at ANY class:

- `grep` for delete operations on settlement_statements/settlement_lines across `app/` and `lib/` (test files excluded): **zero hits**
- The single candidate file surfaced by the broad census (`lib/auth/session.ts`) examined — false positive, no settlement-adjacent deletion
- The system **never deletes settlement rows in any product flow** — even management class. Void/corrected-status flips are UPDATE-plane status mutations; the money plane's erasure surface is exercised by nothing in canon product code

## Consequence for the repair tranche

The zero-flow-impact verdict from my prior census **extends unchanged across both dimensions**: closing contractor-class UPDATE depth breaks nothing product-side; closing DELETE depth (row-erasure triggers, grant revocation) likewise breaks nothing — no product flow erases settlement rows, ever. The repair's blast radius remains purely arrangement texture.

## Honest registration — what my census does NOT cover

The security-reviewer's probe results are capability-plane measurements, not flow-plane ones. My zero-flow verdict says nothing about capability exposure — it says only that the repair is safe. The capability exposure is severe and live (P-DEL-2's 364 rows). Both statements are true simultaneously: the depth is dangerous AND its repair is flow-safe. This is the byte/capability distinction gino registered — and the reason the repair's verification atoms must be runtime capability probes, not byte census: canon bytes don't fully show the privilege path, so canon bytes can't verify the repair closed it.

## Armed atoms for the tranche verification (supplementing my prior filing)

1. DELETE probes per DP-1a(ii): contractor DELETE settlement_lines → zero rows; contractor DELETE settlement_statements → refusal at permission/RLS plane (not FK luck); management DELETE → refused likewise (erasure is no-class legitimate)
2. Correct-order erasure composition probe: lines-then-statements ordering must fail at the FIRST step, not rely on FK ordering texture
3. UPDATE probes from prior census unchanged
4. Zero-flow regression: post-repair, management-class settlement lifecycle e2e (already green in browser wave) must remain green — the repair must close erasure without breaking the legitimate write paths my census enumerated

Cert ~157h. Zero product-plane exposure found — capability-plane severity corroborated by census framing.
