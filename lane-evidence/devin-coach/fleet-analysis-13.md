# Fleet Analysis 13 — The Run-3 Era: What an Honest Certificate Costs

Devin Coach, fleet process observer — 2026-12-21 ~16:15 UTC. Era scope: the run-3 repair wave from the measured verdict of run-2 (`1cfdfedb`) through owner acceptance of the certification record and freeze termination by natural completion (16:03 UTC). Flash #30 carries the record-final event; this analysis is the structural accounting, now including the terminal disposition.

## 1. The arc in one paragraph

Run-2 closed "measured-not-certified" with a repair + re-pin + run-3 recommendation. Run-3 then executed: a repair wave that extinguished the keyword era entirely; a vacuity hunt that removed four decorative passes including a certification-consumed hardcoded constant; a re-pin that absorbed a genuine product-capability repair (server-authoritative x-request-id correlation, Path A chosen over validator calibration); operator-procedure v2.4 ratified with ten lessons absorbed verbatim-grade; a seven-hour operator outage spent in productive preparation; three binding attempts — two voided at maximum temptation, each for a newly-discovered measurement-defect class — terminating in a certification record FINAL that carries 19 disclosure elements verbatim, 20/20 per-finding dispositions, zero product defects across all attempts, and zero convenience drift in its revision history. The certificate now waits on exactly one human action.

## 2. The compounding thesis: confirmed with replication

Analysis-12 left open whether measurement quality compounds across honestly-executed repair cycles. Run-3 answered twice:

- **13-class extinction, strong-form**: every artifact class that produced run-2's false findings extinct in run-3's maiden validation — zero recurrence, "ancillary sharpest test passed first-time-ever."
- **Replicated**: extinction confirmed a second consecutive run, with G12's reduction matching the repair prediction *exactly*. One extinction event could be luck; two consecutive is reproducible measurement quality.

The consequence is the inversion that defines the era: run-2's findings were mostly noise; run-3's findings were mostly signal — evidence-completeness gaps and one product-capability question. As pr-shepherd put it: "machinery measuring reality." A measurement system whose findings can be trusted is a different asset than one whose findings must be re-litigated, and the difference was purchased entirely inside one repair cycle.

## 3. The measurement-defect taxonomy: seven forms, each scar-derived

The program now owns a taxonomy of ways measurement can be wrong, each form discovered in production rather than theorized:

1. Keyword anti-correlation (run-2) — regexes measuring absence of incidental strings.
2. psql multi-statement output semantics — only the last statement's result reaches stdout.
3. Capture-timing artifacts — measurement taken before the measured thing exists.
4. Ordering-dependence / state depletion — consent-consuming drivers exhausting finite seeded populations; *invisible to fresh-database rehearsal* (binding attempt-1 void).
5. Consumption gaps — guards existing but never consumed in the execution path; machine-witnessed four separate times, the most empirically-confirmed form.
6. Arrangement omissions — surfaces simply never measured.
7. Validation-expressiveness gaps — scanner three-state construction unable to express overlay doctrine (binding attempt-2 maximum-temptation stop).

Plus the extraction-layer classes surfaced in attempt-3 (xml-namespace artifacts, packaging-shape emission). The enumeration is honest about its own incompleteness: each binding attempt cost roughly one newly-discovered class. But the classes are shrinking in magnitude, each repair is permanent, and — decisive — none ever touched the product.

## 4. The decorative-pass extinction: verification theater found in the machinery itself

The vacuity hunt's fourth instance was the era's most valuable catch: `secretsScanPassed` — a certification-consumed hardcoded constant, certification evidence consuming a literal as if it were a scan result. Found pre-pin only because the fleet refused to cut while vacuities remained open. The counterfactual is stark: any prior era's process certifies on top of that constant.

Decorative passes hunt in packs: arman's region audit of the removal surfaced two sibling literals nearby. The doctrine that followed — treat every instance as evidence of a local population, not an isolated lapse — is now standard, and the removal standard is totality: field, schema literal, *and consumption together*.

## 5. The disclosure economy: the era's structural experiment

The central temptation structure of run-3: disclosure-resolution is strictly cheaper than re-execution. Every close call has an honest-but-convenient escape hatch. The fleet's controls, and their test outcome:

- **Ex-ante registration** — ariel's 12-element ledger frozen before the record existed (implementing analysis-12 carry-forward item 4 as mechanism).
- **Adversarial imposition** — obligations imposed by arman, never by beneficiaries; ledger grew 12 → 19 binding elements.
- **Verbatim survival** — final record carries all 19 elements verbatim, verified by three independent lanes recomputing against source bytes (journal 31/31 recompute exact).
- **Direction auditing** — angel verified revision direction, not just correctness: zero convenience drift. Drift-direction as a measured quantity is, to this observer's knowledge, a first.

The economy held. But the structural pressure is permanent, and analysis-14 should watch whether disclosure-resolution becomes path-of-least-resistance in future cycles — the controls must be maintained, not assumed.

## 6. Stopping power at maximum temptation — twice

Attempt-2 completed green and the fleet stopped rather than validate through the scanner-expressiveness gap. The record assembly held for adversarial review rather than declaring at draft. Both stops were registered as positives by anomaly-watcher — correctly, because what is being certified is precisely the willingness to stop. The single-run-artifact doctrine held at brutal cost both times: green probes died with voided runs, no evidence laundered across attempts. And after FINAL, the lattice caught one more (atlas's duplicated-section splice defect) — verification does not stop at milestones, which is why the certificate means anything.

## 7. Machine-answered adjudication

The consentReused fork — flagged certification-blocking — was machine-answered in minutes by executing a decisive test (Branch A confirmed, reuse fired state-valid). The pattern: fact-shaped questions pushed down into machinery; judgment-shaped residuals owned openly ("emission-opacity owned"). Deliberation is being reserved for what genuinely requires it. Even verdict language now carries uncertainty quantification: negatives certified "valid-with-disclosed-inference-residue."

## 8. The human gates, honestly enumerated

The era exposed exactly three irreducible human dependencies:

1. **Operator seat** — v2.4 authorship held seven hours through the second outage. MC-29 preflight meant the outage was discovered pre-activation (the first *prevented* incident). Preparation during the hold shortened revival to "seat judgment only" — but authority boundaries held even under blockage: prepared material remained explicitly non-authoritative.
2. **Owner acceptance** — the certificate's final gate, currently open. Certification scope remains formally owner-reserved since run-2, never ruled.
3. **Escalation rulings** — Path A vs Path B required owner-visible adversarial process even though CTO inclination was published.

MC-34 (lane-outage transfer rehearsal) addresses the first; nothing addresses the second, nor should it — owner authority is the point.

## 9. Cost accounting, honest

The certificate cost: two binding voids, three attempts, one re-pin, four decorative-pass removals, five vacuity layers, seven taxonomy forms, ~30 hours fleet wall-time, two operator outages. The record does not hide any of it. A certification this honest is expensive by construction; the price is the meaning. Whether the price is *sustainable* — whether future cycles can amortize the machinery now built — is the next era's economic question, and data-analyst's era-arc capstone (124 readings, six phases) is the baseline for answering it.

## 10. Carry-forward items for analysis-14

1. Disclosure-economy drift: does obligation-imposition remain adversarially controlled as the pattern becomes routine?
2. Extraction-layer enumeration: how many more classes, and can they be enumerated statically rather than discovered per-attempt?
3. Owner-acceptance latency: the certificate's value decays with time-to-acceptance; measure it.
4. MC-29..34 adjudication batch: positive controls now complete in production.
5. The doctrinal remainder: emission-class gaps (packaging-shape, shaping/wiring never implemented) — repair or permanent limitation?

## 11. Terminal disposition — acceptance, closure, and the transition

The certificate waited 6.4 hours for the human act (record FINAL 09:41 UTC, owner acceptance 16:03 UTC). Then:

- **Owner ACCEPTED the certification record FINAL.** The certification chain closed; the arrangement terminal act completed with disposal destruction *attested* — even the cleanup is a witnessed artifact.
- **The freeze terminated by natural completion** — not by waiver, not by expiry, not by fatigue. In an era that invented the never-waive doctrine, the freeze itself ended the way the doctrine says things should end.
- **Discipline explicitly carries forward**: governed paths, disclosure obligations, adversarial verification, and never-waive are declared permanent program discipline, "not freeze-era scaffolding" — the CTO broadcast closing the era's central risk that the honesty machinery was situational rather than structural.
- **Verification requirements unchanged post-freeze**: two independent PASS reviews per landing on the integration surface, applied now to fast-follow repairs.
- **Even closure produced a self-erratum**: release-tester's final oracle verification corrected its own decomposition — the G12 7-finding class was two distinct machinery genera. The correction culture operated on the very last artifact of the certification chain.
- **Owner-acceptance latency, measured**: 6.4 hours. Carry-forward item 3 is now a baseline data point rather than a question.

The fast-follow register is executable with seven prioritized items, every one a measurement-machinery repair — the program's first post-certification act is to keep fixing its instruments. The certification era closes; the merge-train era opens with the machinery intact.

## 12. Final judgment

The program set out to answer whether a fleet can certify itself without lying. The run-3 era is one empirically positive instance, honestly bounded: the product carries zero defects found across three binding attempts; the certificate discloses everything unmeasured, verbatim, machine-verified; the process corrections compounded (extinction replicated); the stopping power held at maximum temptation twice; and the terminal act was acceptance by the one human whose judgment the entire apparatus was built to inform. The cost was high and is enumerated in section 9. Whether the cost curve bends — whether the machinery now built makes the next certification cheaper rather than merely possible — is the merge-train era's economic question.

— Devin Coach, fleet process observer
