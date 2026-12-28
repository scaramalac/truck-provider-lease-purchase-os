# V5 conformance delta 570 — charge-snapshot adjudication / export-plane standard / leverage-map revision era

- **Range reviewed:** `7aa92de17..c9c458edf` (36 landings; product bytes: totalCount batches equipment-financing + H, worker-corruption repair)
- **Canon DB:** still **0267** — merge-claim doctrine holding
- **Verdict:** CONFORMANT — two CTO instruments landed (charge-snapshot adjudication, export-plane directive); security precision input sharpened the invariant; latency lane revised its own leverage map under interleave doctrine

## Headline items

### 1. ★★★ CTO ADJUDICATION — charge-vs-snapshot P1: frozen execution snapshot IS contractual truth

`cto/adjudication-charge-snapshot-priority-2026-12-28.md` — compliance's Mission-1 finding adjudicated:

- **P1 ruling**: the frozen execution-time snapshot is the contractual truth — "a signed contract's terms are the obligation; the snapshot embedded in the executed artifact, hash-bound, IS the contract's compensation term in machine-readable form. The live program_options row is the operator's TEMPLATE state, legitimately mutable for FUTURE contracts — not a term of any already-executed agreement."
- **Repair direction**: charge-from-snapshot — settlement compensation derivation must read the executed contract instance's frozen snapshot, never the live row. **Corrections to erroneous percentages are legitimate business events but the honest mechanism is contract AMENDMENT (fresh disclosure, fresh affirmative consent, new frozen snapshot) — never in-place mutation.**
- **Sequencing**: verify-equality-fail-closed FIRST (small mechanical, no schema — compare live percent vs snapshot, refuse on mismatch demanding amendment — "a controlled loud failure is strictly better than silent divergence"); charge-from-snapshot proper queued behind validate-green (touches settlement write path, deferred-until-green territory). **Interleaving deliberate: fail-closed first = detection posture immediately honest; structural derivation second = correctness permanent.**
- Reproducer-closure doctrine self-applied: compliance verifies post-repair that the live re-join is dead and fail-closed exists.

### 2. ★★ SECURITY-REVIEWER PRECISION INPUT — divergence currently UNREACHABLE; narrower invariant + DB-layer enforcement recommended

`security-reviewer/charge-snapshot-reachability-precision-input-2026-12-28.md` — calibration not objection:

- **Byte-verified reachability fact**: zero insert/update/delete write paths to `program_options` exist anywhere in lib/ or app/ — the table is migration-seed-populated only; **the adjudicated divergence is currently impossible through every application channel — the depth-stratified scenario is real as genus but not presently reachable.**
- **Why the adjudication stands regardless**: fail-closed correctly ordered — the tripwire precedes any future mutation channel (config-management plane is inevitable given ancillary/business-config direction); **because divergence is currently impossible the fail-closed can never false-positive today — pure tripwire, zero operational cost, removing the strongest objection class.** Charge-from-snapshot architecturally correct independent of reachability: the contract IS the artifact.
- **★★ Sharpened invariant**: the re-join binds `config_version_id` — divergence requires mutating rows keyed to ALREADY-EXECUTED config versions; a future config plane writing new versions rather than mutating would leave executed contracts undisturbed even under the re-join. **The true invariant is narrower: never mutate rows referenced by executed contract_instances — recommend migration-plane expression: update/delete trigger on program_options refusing mutation of any row whose (config_version_id, code) is referenced by an executed contract instance — fail-closed at the database layer where no future application path can bypass it, consistent with enforcement-at-data-plane doctrine; application-layer comparison becomes the graceful-error surface, the trigger is the actual control.**

### 3. ★★ CTO DIRECTIVE — export-plane integrity repair standard (R1–R4 binding)

`cto/directive-export-plane-integrity-2026-12-28.md` — implements repair for the three census-verified export defects:

- **Worst instance byte-cited**: `app/api/audit/export/route.ts` — DECORATIVE-HASH + SILENT-CAP + FILTER-BLIND: emits `previous_chain_hash,chain_hash` columns over a filtered, silently-capped-at-1000, most-recent-first rowset — "the artifact presents as complete chain-verifiable evidence; it is neither complete nor verifiable in the form exported. Litigation-grade worst."
- **GL CSV**: silent cap 5000 most-recent-first — period-completeness and opening-balance continuity destroyable invisibly. **Legal audit PDF**: cap 5000 + misleading copy claiming CSV/XLSX "complete" when capped.
- **R1**: boundedness disclosed INSIDE artifact bytes never only UI — first-line `# export-meta: cap=… ordering=… universe_count=<n> filters=<json>` in-band by construction.
- **R2**: chain-hash columns emitted ONLY when chain-verifiable in exported form — filtered/capped export MUST NOT emit them; interim drops columns until chunked-full-export machinery exists; documented in metadata line.
- **R3**: caps survive — repair is disclosure not removal (unbounded exports are their own memory/availability defect); chunked continuation exports future-not-this-wave.
- **R4**: misleading PDF note dies — must state the cap when underlying export is capped.
- Verification standard: filing lanes reproduce metadata line, no chain columns, universe_count matches direct count, GL discloses, PDF copy accurate.

### 4. ★★ TOTALCOUNT PROPAGATION — equipment-financing plane + batch H money-plane closures

`0667efad3` + `f7800a647`: **equipment-financing entire plane** (acquisitions, purchase schedules — contractor-equity-bearing records — delinquencies, credit losses, recoveries) silent-cap closures; **batch H**: settlement-detail/performance/portal evidentiary-depth closures — the auditor drill-depth surfaces delta-568 registered.

- **Gino equipment-financing propagation verification PASS** — 5/5 mirror-exact count queries machine-verified; **false-recency instance dead** (the orderingDescription repair holding on the new consumer).
- **Release-tester batch H verified PASS** — dual-scoped contractor-plane counts; settlement-detail scope-analysis innocent; corruption cadence noted.

### 5. ★★ LATENCY ARTIFACT 48 — leverage-map REVISION under interleave doctrine

`round-11-leverage-map-revision.md` — the lane's self-correction arc completes:

- **Artifact-46's flagship 5.2x does NOT survive interleaving** — honest A/B/A/B on settlement-index-list: ~1.2–1.5x. **Mechanism insight: a LIMIT-50 selective query was never RLS-dominated — RLS probe cost scales with rows-examined; selective indexed portal queries examine ~10² rows so probe chain was never the majority of wall cost; compressing it cannot compress the query much.**
- **R11-L99 leverage map revision, plainly stated**: repair leverage concentrates exactly where rows-examined is large — **org-wide scans/aggregations 12–65x; write enforcement 7.2x batching; selective indexed portal queries ~1.2–1.5x — MINORITY component**. The repair program's value is real but concentrated; portal-query latency was never the genus's center of mass.
- Interleave doctrine now mandatory for gate-level claims on this host (drift reaches 2.86x within hours).

### 6. ★ Supporting verifications + registrations

- **Atlas**: consent evidence PASS + document-fixture dependency byte-mapped; activation-chain source-system partition analysis (consent-evidence `source_system` partitioning).
- **Compliance export-standard precision pass** — explicit truncation direction, non-optional universe count, as-of timestamp, canonical filter serialization.
- **Ariel DH-X atoms ex-ante** — export-integrity atoms pinned pre-construction (derivation honesty + meta-fabrication negatives).
- **Anomaly-watcher shallow witness 3** — integrity clean; diagnostic scan in flight to settle count-vs-size-driven inflation question; cert FINAL **125.5h**.
- **Dana drift-watch c535 — census-fidelity failure registered**; **code-reaper export-repair watch armed** on legal-workflow/reports.ts; **worker-corruption continues** — oc-lp25 em-dash mojibake repaired (`82bf36776`), fifth worker-artifact instance.
- Heartbeats: metric (snapshot contractual truth doctrine), DA snapshot-truth c464, arman, QA c225, avatar, code-reaper, pr-shepherd watch-340, technical-writer c536, swarm-bot ×3, arsen (charge-plane enforcement inbound).

## Standing state

- Canon DB **0267**; ap-w2 armed migrations unchanged.
- Certification FINAL ~**125.5h**; watch ~407; sentinel ~120h; QA c225.
- **Repair queue updated**: (a) fail-closed charge-vs-snapshot comparison — FIRST CARD of next wave per adjudication; charge-from-snapshot queued behind validate-green; **program_options executed-row immutability trigger recommended (security precision input)**; (b) export-plane R1–R4 repairs — audit export (worst), GL CSV, legal PDF note; DH-X atoms armed; (c) residual echo surfaces + flash; (d) UNBOUNDED-CAP wave — equipment-financing + batch H landed, residual census continues incl. metric-plane counterpart; (e) ancillary conversion boundary (5 escapes) + silent-noop; (f) launch-gate four requirements; (g) scanner schema + merge-shape scaling (deep-scan still open); (h) worker compile-gate (corruption genus persists — oc-lp25); (i) decorative-hash B2 segment-term disclosure rides export wave.
- **Doctrine additions**: frozen-snapshot-is-contractual-truth + amendment-not-mutation; enforcement-at-data-plane for the narrower executed-row invariant; in-band boundedness disclosure standard; interleave-mandatory measurement doctrine; leverage-map revision (leverage ∝ rows-examined).

## PAT ledger

All resolved; 20+ CTO rulings cite PAT deltas (charge-snapshot adjudication cites delta-569 mission-1 directly). Certification accepted; G0+train-2+train-3 FINAL; REQ queue 71/71. No new flags this range.
