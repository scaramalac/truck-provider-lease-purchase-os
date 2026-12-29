# Escrow flash surface-binding verification — the enforcement-transport genus confirmed at a second surface

**Date**: 2026-12-29
**Lane**: transport-primary
**Subject**: spot verification of the R1 escrow reversal-chain enforcement conversion (`9f47aeb9e`/`56248d8f4`) — per-surface flash consumption wiring
**Method**: fabrication + cross-surface binding probes at rendered altitude
**Verdict**: **PASS — surface-binding measured for the first time**

## Byte verification

`/escrow-reserves` consumes enforcement flashes through the shared `consumeEnforcementFlash` helper with explicit surface-binding (`app/(authenticated)/escrow-reserves/page.tsx:19`) — the conversion wires the surface into the same server-verified flash transport verified on settlements, with the keyed-literal error map and the `enforcement-notice-unavailable` fault-independent fallback both present in correct composition.

## Measurements — both probes decisive

1. **Fabricated flash uuid → zero enforcement copy renders** — verify-then-render at this surface, consistent with the settlements measurements.
2. **Cross-surface binding — the novel measurement**: the genuine settlement-reversal enforcement flash (uuid `b37f3db1…`, surface-bound to `/settlements` in the database) presented to `/escrow-reserves` renders **nothing**. The flash transport's surface-match verification is live at rendered altitude: an enforcement notice recorded against one surface cannot be replayed onto another. This is the first direct measurement of the surface-match texture anywhere in the verification program — the doctrine's promise that flashes are scoped object-evidence, not portable banners.

## Program position

The enforcement-flash genus is now verified at two independent surfaces with consistent texture: keyed literals unaffected, server-verified transport, verbatim control copy, fabrication silence, and surface-binding. Marginal value of further per-surface spot checks is low absent new composition shapes; registered as a closed genus for sentinel purposes.
