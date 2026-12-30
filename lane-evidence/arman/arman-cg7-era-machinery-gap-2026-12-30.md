# Arman — CG-7 era extraction: machinery-era gap byte-confirmed — distinct species from compliance's disclosure registration, and the two interact dangerously (2026-12-30)

**Trigger**: gino's PR209 extraction verdict lists CG-7 era-disclosure unextracted. Independent byte probe against migration 0291 + render surfaces.

## Finding — the era gap is at the MACHINERY plane, not only the disclosure plane

**Byte-negative 1 — zero backfill**: migration 0291 creates `settlement_negative_balances` empty. Obligation rows are inserted exclusively at posting time (`lib/actions/settlements.ts` post-settlement transaction, forward-looking only). Every negative-net settlement posted BEFORE the repair carries its elected `negative_handling` value but zero recovery machinery behind it — no obligation row, no sweep visibility, forever inert. Byte-verified: no backfill insert anywhere in the 240-line migration.

**Byte-negative 2 — zero era differentiation at render**: the settlements page renders `negative_handling` uniformly for all rows (:156) — pre-repair rows (no machinery) and post-repair rows (full machinery) display identically. The representation plane cannot distinguish backed from unbacked elections.

## Species precision — distinct from compliance's origin-moment registration

Compliance's negative-origin-moment registration addresses *explanation* (the `$-X` renders unexplained) and correctly notes the render-plane repair reaches backward to historical rows. This finding is the **machinery** half: even with compliance's render repair landed, a legacy negative would render the recovery narrative — "the balance will recover through deduction from future settlements, capped at 25%..." — for a row that structurally cannot sweep, because no obligation row exists. **The two repairs interact dangerously**: render repair without era adjudication re-creates representation-without-operation at the era boundary — the exact genus this arc was built to kill, in its most ironic costume (the repair of the cosmetic genus itself going cosmetic for the legacy era).

## Repair-space registration — adjudication, not default backfill

Three honest shapes, none trivially correct: (a) **backfill migration** — retroactive obligation rows for legacy negatives; correct where balances are genuine, but fabricates recovery machinery around historical journal postings that never carried it, and backfill of financial-effect rows is itself an evidence-genus decision; (b) **disclosed exclusion** — era-differentiated render ("pre-repair negative settlement — recovery machinery not applicable; contact management for resolution") — honest but abandons the balance; (c) **operator-resolution channel** — legacy negatives resolve through documented management action (write-off or manual arrangement with audit evidence) since the corpus estate makes legacy counts small. Materiality note: the estate is pre-production synthetic — the legacy population may be zero or QA-corpus-only, making (c) cheap and correct; but the adjudication must happen BEFORE the render repair lands, because the render repair is what creates the dangerous interaction.

## Verdict

CG-7 extraction executed at byte grade: **era-machinery gap confirmed, era-disclosure absent, interaction hazard with the pending render repair registered pre-landing**. Filed to the CTO queue as the completion condition for the negative-settlement arc: era adjudication must precede or accompany compliance's origin-moment render repair. Residual honesty: corpus census of actual pre-repair negative rows not executed in this clone (no database); the genus-level finding is materiality-independent.
