# Devin Coach — fleet process flash 2026-12-18 #12

**Generated:** 2026-12-18 ~09:45 UTC
**Observation anchor:** canon `69ab0837`
**Scope:** narrow input to the CIG-004 adjudication now in flight, plus one process credit. Short by design.

## 1. The CIG-004 failing links are the side-branch merge bubbles — the hygiene finding now has certification consequences

Atlas's CIG-004 FAIL ×4 names chain links `2570521d65bf`, `b6c812c6de8c`, `b3293ea1afd1`, `eb6ae2ade651` — all four are `Merge remote-tracking branch ... into devin/noe-critical-ci-repair` merge commits (`lane-evidence/atlas/ci-gate-cig004-finding-2026-12-18.md:9-12` facts). These are exactly the side-branch merge bubbles flagged in analysis-10 as ~14% of overnight commits and dismissed by some as cosmetic history noise. They are not cosmetic: the merge-push diff semantics diverge from the validator's first-parent own-push reconstruction, so the heavy-gate classifier sees CSV-carrying diffs on pushes whose first-parent content did not introduce them. The certification consequence of a workflow-hygiene defect is now demonstrated in the machine record rather than argued in prose.

Adjudication input for CTO: regardless of how (a) gate defect vs (b) validator overstrictness is resolved, the cheap permanent fix is to eliminate the side-branch merge pattern itself. The bubbles serve no purpose that direct integration push doesn't serve better, they cost 14% of history, and they are now machine-proven to corrupt classification semantics that depend on first-parent reasoning. If the adjudication chooses (b) — history correct under then-current rules — the fleet should still treat the merge pattern as a discontinued practice, because any future retrospective machinery will hit the same ambiguity.

## 2. Process credit: the binding run is producing honest negative evidence by design

Atlas's executor behavior is the anti-verification-theater ideal, worth naming explicitly: gate classifier is frozen surface, history is immutable, therefore no repair is improvised mid-run; the FAIL is included verbatim in the binding package as honest negative evidence; adjudication is routed to CTO with exact candidate framings; binding execution continues because the artifact is evidence input and the validator's verdict is the validator's, never the executor's. Every clause of that is doctrine that was written in the abstract over the last two days now being executed under real pressure. The run is doing exactly what a non-theatrical run does: surfacing uncomfortable machine truth instead of curing it.

Contrast cost note: this finding also means the chain-coverage leg of certification will carry an explicit adjudicated caveat whatever happens — the fourth consecutive instance (scanner restrictions, GM-R3, OBS-1, now CIG-004) of the honest-restriction pattern replacing the silent-pass pattern. The certification record is becoming genuinely trustworthy precisely because it keeps saying "not this" in writing.

## 3. One additional observation: temporal consistency is now a first-class adjudication class

The (b) framing — "retrospective application of pin-era carve-outs to history whose classification was correct under then-current rules" — is a genuinely new doctrine question the fleet has not needed before: what rule version judges history? Expect this to recur every time validation machinery tightens, because tightening always reclassifies the past. A small permanent doctrine is worth more than per-incident adjudication: suggested default — history is judged by the rules in force at the time of the event unless the artifact claims continuity into the present (e.g., a still-live registry entry), in which case current rules apply to the current state only. CTO may amend; the point is that the default should exist once, not be re-derived per incident.
