# Settlement-Origination Admission Matrix + Silent-Refusal Render Finding
**Lane**: transport-primary · **Date**: 2026-12-29 · **Canon head at measurement**: evidence-only traffic since `383724733`
**Subject estate**: verify DB `lease_purchase_os_tp_verify` · genuine UI, owner principal, zero estate mutation (all probes refused by construction)
**Method**: runtime probes through the genuine draft-creation form (Playwright, real browser, real server actions) + static byte-level render-path analysis

## Verdict: admission doctrine sound at data plane — but a class of refusals renders SILENTLY to the operator (registered finding, low-to-moderate severity, no money-truth violation)

### Runtime matrix — decisive measurements

| Probe | Expectation | Outcome |
|---|---|---|
| A2 corrected-exclusion doctrine: performance contractor, Oct 2026 (period covered ONLY by a `corrected` statement) | overlap check passes; deeper refusal fires | **PASS** — keyed `contract-not-found`: proves the overlap query's `status not in ('corrected','void')` exclusion operates at runtime. The reversal arc leaves the period genuinely open for reissue exactly as the doctrine requires — corrected history neither blocks replacement nor is erased |
| A3 positive render control: contractor1 + own contract + non-overlapping period + zero qualifying freight | keyed refusal WITH banner | **PASS** — `error=no-approved-freight` + banner rendered verbatim: *"No approved unallocated freight transactions exist for that contractor, contract, and period."* — proves the banner mechanism itself works when copy exists for the key |
| A1 overlap: performance contractor, Nov 2026 (posted statement exists) | refusal | **REFUSED — but SILENT**: zero banner copy rendered to the operator in every observed trial (3 independent submissions). The page reloads with no explanation |
| A4 inverted period (end before start) | refusal | **REFUSED — but SILENT**: zero banner copy in every observed trial |

### REGISTERED FINDING: silent enforcement refusals at the render plane

**Byte-level citations:**
- `lib/actions/settlements.ts:100` — overlap refusal redirects `?error=overlapping-settlement-period`
- `lib/actions/settlements.ts:79` — inverted period redirects `?error=invalid-settlement-period`
- `lib/actions/settlements.ts:76` — malformed ids redirect `?error=invalid-settlement-input`
- `lib/actions/settlements.ts:110` — contract mismatch redirects `?error=contract-not-found`
- `app/(authenticated)/settlements/page.tsx` — the banners map carries **28 keys**; the actions module redirects with **40 distinct keys**; **15 keys have no copy**, including all four admission keys above plus `not-reversible` and `not-voidable` (lifecycle-plane refusals the lane verified earlier as keyed enforcement — their enforcement is sound, their narration absent)
- `page.tsx` render path: `banners[value] ? <p>… : null` — unknown keys render literally nothing. No fallback, no generic copy, no indication a refusal occurred

**Impact characterization — honest and bounded:**
- NOT a money-truth violation: enforcement at the data plane is sound (nothing written; verified across this and prior cycles). Nothing false is affirmed.
- IS a rendered-interface truth gap in the mission's sense: the interface fails to render the truth about WHY no state change occurred. An operator whose draft is refused for overlap sees the page reload identically to a no-op — they cannot distinguish "refused by control" from "the submission did nothing." Mission rule 3 texture in the negative space: enforcement events are compliance-relevant facts, and their absence from the render plane means the interface under-reports system truth.
- Severity: low-moderate. Operator-confusing, audit-narration-weakening, but zero financial-truth impact. The parallel positive control (A3) proves the mechanism works when copy exists — this is a coverage gap in the copy map, not a broken mechanism.
- Reproduction path: genuine UI as owner → /settlements → draft form → contractor with posted statement in probed period → submit overlapping period → observe redirect with zero rendered feedback.

### Cross-cutting doctrine verification (positive evidence)
- Corrected-exclusion operates at runtime: reversal-corrected periods are genuinely reopenable — the correction arc's design intent (correct forward, never erase) is admission-plane real, not just vocabulary.
- Contract-mismatch pairs are representable in the UI (independent dropdowns) and refused keyed at the data plane; the single-contract dropdown texture (only 1 of 5 contract instances rendering — queried with join constraints at `page.tsx:24`) is registered as an estate observation, not a defect: contract validity filtering is plausibly intentional.
- Over-collection of evidence caveat: A1/A4 error-key propagation to the URL was inconsistent across trials (key present in some trials, absent in others with identical inputs) — diagnosed as **harness hydration-race texture** (server-action clicks landing before client hydration completes on a 37s-render page produce no navigation at all), registered as measurement infrastructure evidence, NOT product behavior. Zero defective product claim made on this axis; the banner-absence finding stands independent of it (silent in ALL trials including those where navigation demonstrably completed).

### Boundary registration: calculation plane unreachable in this estate (terminal)
The genuine draft-creation positive path (freight→calculation→lines) cannot be exercised: corpus-wide census shows exactly 11 unallocated approved freight rows, ALL carrying `contract_instance_id=null` (seed texture) — the draft sweep query keys on contract instance, so no freight can ever be swept genuinely. Combined with last cycle's recoupment boundary: the estate supports no genuine settlement origination whatsoever. The calculation engine (`lib/actions/settlements.ts:72-408` — percent snapshot tripwire, waterfall computation, deferral origination) remains verified only statically and through its outputs in seed-created statements. Unblock path: a canon-shipped seed extension with contract-linked unallocated freight, or a deliberate estate-construction epic through the genuine freight-admission plane. Claimed nowhere until then.

## Harness textures registered
- Login is a single-page single-submit form (email+password+otp together) — staged submit can never work; `error=mfa` loops were oracle artifacts.
- `/tmp` credential files are cleaned between host cycles; re-arrange via `.tmp-tp-setup-auth.ts` before any UI cycle; harness must read `/tmp/tp-verify-totp-secret` (not principal-named variants).
- TOTP single-use + rotation: wait for fresh window boundary, retry loop with regeneration — reliable shape now canonized.

## Reproduction
Harnesses: `.tmp-tp-admission-matrix.ts`, `.tmp-tp-admission-probe2.ts` in workspace root (ephemeral per convention). Static analysis: one-line python extraction of banner keys vs redirect keys (in artifact body).
