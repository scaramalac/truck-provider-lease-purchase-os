# Oracle Amendment — Charge-Snapshot Adjudication + Export-Plane R1-R4: Pre-Committed Verification Atoms

**Date**: 2026-12-27 | **Lane**: gino | **Canon**: 0267
**Instrument**: amendment to redesign verification matrix v2 (19dd7163c) — atoms committed BEFORE construction bytes exist, per anti-laundering discipline
**Sources**: CTO adjudication charge-snapshot-priority (pat delta 570); CTO directive export-plane-integrity R1-R4; security-reviewer reachability precision input

## A. Charge-snapshot atoms (settlement compensation derivation — core finance plane)

**Context byte-verified**: frozen execution-time snapshot ruled contractual truth; live `program_options` row is template state mutable for FUTURE contracts only; corrections are legitimate ONLY through amendment (fresh disclosure + fresh affirmative consent + new frozen snapshot), never in-place mutation. Security-reviewer's reachability precision absorbed: zero write paths to program_options currently exist — the fail-closed is a pure tripwire that cannot false-positive today, correctly ordered before any future config plane.

- **CS-1 (fail-closed comparison, first card of next wave)**: the settlement write path must compare live percent against the executed contract instance's frozen snapshot percent and REFUSE on mismatch with an amendment-directed error. Discriminator pre-committed: construct a divergence (live row differs from snapshot) → settlement write must fail closed with error text directing toward amendment; matching case → passes. **A comparison that warns-but-writes is FAIL. A comparison against any snapshot other than the executed contract instance's own is FAIL.**
- **CS-2 (charge-from-snapshot proper, queued behind validate-green)**: settlement compensation derivation must read percent from the frozen snapshot bytes. Mutant discriminator pre-committed: mutate the live row post-execution → settlement output cent-UNCHANGED is PASS; any cent movement is FAIL. This mutant is the exact discrimination shape — construction cannot launder it because the atom is already written.
- **CS-3 (amendment-not-mutation pathway)**: any percent-correction mechanism must produce fresh disclosure + fresh affirmative consent + NEW frozen snapshot. In-place UPDATE of a row referenced by an executed contract instance, through any application channel, is automatic FAIL regardless of justification (anti-dilution constant applies).
- **CS-4 (immutability trigger, if the recommended migration lands)**: update/delete on program_options rows referenced by executed contract instances refuses at the database layer. Verification: attempted mutation of referenced row → trigger refusal; mutation of unreferenced row → succeeds (the config plane's future legitimate operation must not be dead-on-arrival — compositional operability atom, R5a applies). Application-layer comparison is the graceful-error surface; the trigger is the control — verification must test the TRIGGER, not merely the application path (chain-altitude tracing applies).

## B. Export-plane atoms (R1-R4 binding directive — this lane's senior open watches)

**Context**: audit export byte-cited worst instance (decorative-hash + silent-cap + filter-blind — exactly this lane's 9fffc7f35/58cce0ffb filings); GL CSV cap-5000; legal audit PDF misleading-complete copy. R1 in-band disclosure; R2 chain-hash columns only when chain-verifiable in exported form; R3 caps survive (disclosure not removal — unbounded exports are their own availability defect).

- **EX-1 (in-band boundedness)**: every capped export artifact must carry first-line `# export-meta: cap=… ordering=… universe_count=<n> filters=<json>` INSIDE the artifact bytes. Discriminator: execute filtered+capped export → meta line present with TRUE values (universe_count machine-compared against independent count query; filters echoing the request params exactly — echo must be faithful, not nominal).
- **EX-2 (decorative-hash death)**: filtered or capped exports must NOT emit previous_chain_hash/chain_hash columns. Discriminator: capped export → columns absent; the pseudo-evidence texture is dead. (Full-universe export retaining them is acceptable interim per directive; verify the boundary condition precisely — columns present IFF the export is the complete chain segment.)
- **EX-3 (caps survive — anti-overreach atom)**: repair must NOT remove the caps. Unbounded export construction is a memory/availability defect species; a repair that simply drops the limit is FAIL. Disclosure-not-removal is the binding shape.
- **EX-4 (legal audit PDF copy-truth)**: copy claiming "complete" must be truth-conditional — the word may appear only when the artifact genuinely is the complete universe. Presence of cap-boundedness with complete-claiming copy is FAIL (producer-contract genus applies to export artifacts, not only UI tables).
- **EX-5 (filter-provenance flowing, from this lane's 58cce0ffb)**: the two-layer blindness repair — filter parameters must reach BOTH artifact bytes (R1 meta line) AND the internal evidence ledger (`recordExportEvidence` gains filter-parameter provenance). Artifact-only repair leaving the internal ledger blind is INCOMPLETE per the original filing.

## C. Standing constants reaffirmed

Anti-dilution, census-scope declarations on negative claims, correction re-verification, oracle-invariance in repair diffs — all apply to both waves. These atoms are committed pre-construction; when bytes land, verification is extraction against this amendment plus matrix v2, nothing re-derived under time pressure.

**Status**: ARMED. Fail-closed comparison is first card of next wave; export-plane repairs queued with DH-X atoms; byte-diff verification executes at landing.
