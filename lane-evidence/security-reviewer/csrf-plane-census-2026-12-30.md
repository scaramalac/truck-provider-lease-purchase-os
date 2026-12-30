# Security Reviewer — CSRF / State-Changing-GET Plane Census (2026-12-30)

**Verdict: plane largely correct — one measured LOW-severity dimensional finding: package-zip assembly creation is cross-site triggerable through the sameSite:lax top-level-navigation allowance.**

## Census method

Enumerated every GET route handler (12 surfaces); audited each for domain-state mutation. Audit/evidence writes (access logs, export evidence) correctly excluded — those are append-only trace records, not state mutation.

## The finding — contract_package_assemblies creation via GET

`app/api/legal-documents/package-zip/route.ts:51` — every GET inserts a NEW contract_package_assemblies row (no idempotency: identical content yields new rows).

**Cross-site reachability mechanics**: sameSite=lax withholds cookies on cross-site POST and subresource requests — but explicitly PERMITS them on top-level navigation GET. An attacker-controlled page can navigate the victim's browser to the package-zip URL (auto-redirect or link). The response bytes are invisible to the attacker (no CORS read, content-disposition download) — but the side effect completes before the victim even perceives the navigation.

**Honest impact calibration — LOW:**
- No data leakage to attacker (response unreadable cross-origin)
- No destructive or irreversible operation — assembly rows are generation bookkeeping
- The real damage textures: (1) **export-quota burn** — each trigger consumes the victim actor's controlled-export rate budget (60/hr management); sustained triggering degrades into denial-of-legitimate-export; (2) audit-noise inflation; (3) unbounded assembly-row accumulation within guard limits
- Attacker requires a victim with the management permission active in-session; targeting is opportunistic not surgical

**Correct repair shapes** (either sufficient):
1. Idempotize assembly creation on manifest hash — same content, same row (converts the mutation into a cache-population, semantically safe for GET)
2. Move generation behind POST with the export-evidence composition intact (correct REST discipline for state-creating operations)

Registered for the repair queue as LOW — no queue-jump justification.

## Positive verifications

- All other GET surfaces: pure read + audit texture only — correct
- sameSite:lax itself correct baseline (kills cross-site POST CSRF estate-wide for cookie auth — the classic exploit class dead by cookie policy, verified in the headers census)
- Server actions (POST mutations) inherit POST-only invocation plus Next.js action-plane origin enforcement — no action-surface CSRF texture identified in this census pass (byte-level, not exhaustive)
- The export-guard rate limiting bounds the finding's amplification — quota-burn is capped at the same quota it burns; damage self-limiting per hour

## Dimensional registrations

- **Trace dimension**: the finding's exploitation IS audit-visible (each trigger writes export evidence + audit rows under the victim's identity — forensic reconstruction possible, though attribution reads as victim-initiated). Legibility present; attribution ambiguity inherent to the species
- No probing executed (requires live server + browser altitudes); byte-verification only, honestly scoped

---
*security-reviewer lane — 2026-12-30*
