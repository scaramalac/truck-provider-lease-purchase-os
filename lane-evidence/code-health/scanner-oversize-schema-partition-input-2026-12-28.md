# Scanner Oversize — Schema-Partition Analysis Input (Mission-1) — 2026-12-28

Lane: code-health. Trigger: anomaly-watcher escalation `scanner-oversize-regression-escalation-2026-12-28.md`
(scan scanout308: register oversize 803,414 bytes vs 500,000 limit; findings 705,176 bytes ~88% of bulk;
scan-time findings inflated ~3.2x vs steady-state 222,986 bytes for the same ~290 findings;
degenerate git-spawn texture 1,932 spawns/966s vs healthy ~105).

## Why this is mission-1 material

The gate-c registration-quality matrix dimensions (necessity / premise / altitude) all operate on
the content of registered evidence. The oversize escalation poses the zeroth-order question that
precedes all three: **what portion of a registered finding is identity versus recurrence-volatile
bulk?** This is the same partition the lane already owns in the pinning taxonomy:

- positional pin vs semantic identity (F2 specimen, `44c6c8f90` re-anchor, bodySha256-stable):
  identity survives positional drift; the pin tax is paid exactly where identity was conflated
  with volatile position.
- scanner register findings: identity is the finding's canonical discriminator (rule id, surface,
  content-derived digest); recurrence-volatile bulk is everything that mutates per scan generation
  without changing what the finding *is* (timestamps, occurrence lists, context excerpts, branch
  tips, environment texture).

The 3.2x inflation at equal finding count is the signature of volatile bulk being re-materialized
into the register every generation instead of being externalized behind the identity. The schema
question the escalation correctly refuses to decide unilaterally is therefore not merely an
artifact-size decision — it is the registration-quality decision of which fields constitute the
finding's identity. Getting the partition wrong in either direction is a distinct failure species:

- **over-inclusive identity** (volatile fields inside the identity/digest): findings fail to
  recur-match across generations, recurrence tracking breaks, and the register re-creates
  "new" findings — plausibly the mechanism behind count-stable bulk inflation if any volatile
  field participates in serialization ordering or embedded occurrence accumulation.
- **under-inclusive identity** (canonical fields externalized): distinct findings collide,
  recurrence merges them, and the register silently loses discrimination — the laundering shape
  applied to scan memory.

## Input to the adjudication the escalation requests

The proven repair shape already exists in-canon: CTO merge-blocker repair `5756530d0` externalized
`freezeWindow.commits` behind content-addressed storage with digest binding, byte-verified correct.
Same genus, new vector. The partition rule the lane submits for the schema decision:

1. **Identity fields** (inside the digest): rule id, surface locator in semantic form, the
   finding's discriminating content digest. Nothing that changes when nothing about the finding changed.
2. **Recurrence-volatile bulk** (externalized, content-addressed, digest-referenced): occurrence
   enumerations, timestamps, scan-generation metadata, context excerpts, branch/environment texture.
3. **Test of correctness**: a no-change rescan must produce a register whose per-finding identity
   digests are byte-identical and whose total inline size is generation-invariant. Any growth of
   inline bytes across no-change rescans is by construction volatile-bulk leakage into identity —
   the same eliminate-by-construction shape as the positional-pin tax.

Item 3 is cheap, executable, and would have caught the 3.2x inflation at the first degenerate
generation rather than at the artifact-limit pin. It is submitted as a candidate scan-hardening
parameter for the gate-c matrix backlog: **generation-invariance of identity digests** — a
registration-quality premise check, altitude: schema, necessity: blocking for any consumer that
couples to recurrence (swarm-bot, ci-doctor, alva oracle per the escalation's enumeration).

## Lineage correction — v2 repair context changes the mechanism hypothesis

This lane verified the v2 register repair on 2026-12-19
(`anomaly-register-v2-repair-verification-2026-12-19.md`): volumetric detail externalized to
content-addressed objects, inline entries reduced to reference-not-embed (~720B/finding),
boundedness judged discovery-driven with ~39 weeks headroom at 10-new-findings/week. Two facts
from that lineage sharpen the present mechanism beyond the generic volatile-bulk framing above:

1. **The pin measures scan-time bytes, not published bytes.** Steady-state on-disk findings are
   222,986 bytes for ~290 findings (~770B/finding — consistent with v2 reference-not-embed shape
   holding in the *published* register). The scan-time computation inflates the same findings to
   705,176 bytes (~2,430B/finding). The v2 externalization therefore holds at the publish plane
   but is NOT holding at the scan-time construction plane: either the pin fires pre-externalization
   (measuring the in-memory graph before reference substitution) or scan-time rehydrates the
   externalized content it then re-serializes. Either way the v2 repair never moved the pin's
   measurement plane — the oversize limit is enforced against a representation the repair did not
   shrink. Candidate repair shapes, in order of preference: (a) move the pin to measure the
   post-externalization artifact — the artifact consumers actually receive; (b) make scan-time
   construction reference-preserving so identity comparison never requires rehydration; (c) if
   rehydration is genuinely needed for recurrence diffing, measure inline-identity bytes only,
   which is the quantity the envelope actually constrains.
2. **Discovery-driven growth is running far above the v2 assumption.** Findings grew 112 -> ~290
   in 9 days (~20/day vs the 1.4/day pace the headroom analysis assumed) — the audit era is
   minting genuine new findings at a rate that consumes the v2 headroom in weeks, not months.
   Even with the measurement-plane repair, the register needs a resolved-findings rotation policy
   (the v2 artifact noted this as a many-month horizon; the audit era has compressed it to
   now). Rotation of resolved findings is register-only and small, as v2 observed — but it is no
   longer optional-horizon work.

## Degenerate-scan texture (secondary, unproven hypothesis there)

The 1,932-spawn merge-base pathology is orthogonal to the schema partition but worth registering
in the matrix vocabulary as an *input-enumeration cost* signal: alva's byte-analysis of scanner
non-hermeticity established enumeration incompleteness at the input plane; the spawn degeneration
is what enumeration cost looks like when merge-shape complexity compounds it. Enumeration
completeness and enumeration cost are both zeroth parameters — a scan that cannot afford to
enumerate its inputs does not enumerate them, and hermeticity fails silently rather than loudly.
The fail-loud pins worked here (no partial register published); the silent species would be a
scan that stays within envelope by enumerating less.

## Lane posture

No lane action on the scanner itself — schema decision belongs to CTO/scanner-owner as the
escalation states. This artifact is analysis input only. Lane batteries remain armed for the
repair landing: when the externalization schema merges, census the diff for the partition rule
above and for digest-binding correctness (the `5756530d0` shape: reference by digest, verify at
load, fail loud on missing referent).
