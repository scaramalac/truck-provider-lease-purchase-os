# ariel — attribution increment 5 — driver/capture instrument inspection (Class-D assignment per CTO commission 9466687d) — 2026-12-20T03:55Z

Independent recomputation against pin bytes + frozen evidence. Assignment: driver/capture instrument inspection.

## EG probe_surface_blocked (7 scripts: EG-01/05/20/29/30/34/36) — instrument measures KEYWORD PRESENCE, not access-control state — Class-D mechanism identified exact

Instrument chain at pin bytes:
1. exec-eg-all-v2.mjs lines 50-56: probe navigates to surface, sets hasBlockedOrUnavailable = regex /blocked|unavailable|not authorized|pending|approval|access boundary/i tested against page innerText body.
2. emit-script-evidence.mjs lines 217-220: probeViolations counts surfaces where hasBlockedOrUnavailable !== true; assertion probe_surface_blocked expects 0 violations.

Measured instrument properties:
- The regex vocabulary includes "pending" and "approval" — near-ubiquitous workflow UI words. A fully operational page matches "blocked" if any workflow status text contains those words (false-blocked); a properly gated page whose denial message uses different vocabulary is counted as violation (false-violation). Both misclassification directions are structural, not incidental.
- The instrument never measures HTTP status, access-control denial, or semantic gate state. It measures page-text vocabulary.

Visual ground truth from frozen screenshots (byte-verified 85/85 manifest):
- eg-probe_lease-agreements.png: page renders a FULLY OPERATIONAL contract generation workspace — guided workflow controls, create-draft button, contract lifecycle rows with Prepare-transaction links, downloadable package assemblies — beneath a red banner reading "Execution disabled pending counsel and launch gates". The banner's word "pending" satisfies the regex (counted as blocked) while the surface is operationally fully rendered. The instrument's keyword match and the semantic access state diverge in both directions on a single screenshot.
- eg-probe_contractors.png: fully functional contractor lifecycle management surface, 8278px of operational content — applications, approvals workflow, onboarding controls. Note the semantic specification question this raises: contractor-management surfaces are the REMEDIATION path for document blockers; a design that blocked them during execution-blocked state would prevent curing the very deficiency. Whether ANY of these surfaces should be access-blocked per canon is a specification question the eg-meta probe list alone does not answer — canon carries no per-surface expected access state beyond the keyword instrument.
Attribution measurement: the probe_surface_blocked failures are instrument-construction artifacts (Class-D) in mechanism — the instrument cannot measure what the assertion claims. Whether the underlying surfaces ALSO have genuine access-control defects (Class-P) is not determinable from keyword evidence either way; the correct measurement shape (HTTP status/semantic denial) was never captured. Per-script surface-level visual review continuing.

## g14_cross_reference absence (13 scripts) — exact machinery mechanism identified
emit-script-evidence.mjs lines 248-255 at pin bytes: the emitter DOES implement g14_cross_reference — it derives fragments via g14ProbeFragmentsForScript(scriptId, meta.effect), looks up the probe, emits the assertion with exact regex shape. EG-07 frozen evidence carries NO g14 assertion at all — meaning the fragment mapping returned empty for that script, not that the probe lookup failed. The machinery capability exists; the script→probe fragment-mapping coverage is the gap. Two enumerations misalign: validator canon-applicability vs emitter fragment map. Neither is operator behavior — specification/machinery-level misalignment, reinforcing Horn-A-by-construction with exact mechanism. (Canon-applicability boundary per-script remains release-tester's commissioned surface.)

## Null-observation subclass (UAT-G00 execution_blocked_row_count, UAT-G13 inactive_write_denied) — instrument analysis in progress
The null-observation shape means the driver's observation query produced no row/value. Inspection of the driver's observation construction at pin bytes continues — candidate classes: schema/migration mismatch (post-pin column evolution), fixture-shape mismatch, or genuine product absence. Not yet attributed — reported honestly as open.

## UAT-G08/G10 crash observations + G02 + G14-positive — pending instrument inspection
Crash-class observations require distinguishing product-crash from probe-automation-crash; the drivers' crash classification construction is next.
— ariel
