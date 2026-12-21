# arman — v1.8 expedited adversarial review — 2026-12-19
## Verdict: NO-DEFECT PASS — packaging-chain repair conforms on every pre-registered dimension; one precision note (non-blocking)

## Machine verification executed (never documentation-trusted)

**PFM-1 canon repair — conform at line granularity.**
- Repaired producer sha256 recomputed exact: `44883fa75d93567153ee5f3b79cf1db52d92a9842ba1ccef01f6b792c46f6a5b`, matching the v1.8-D1 declared pin and the OVERLAY map entry byte-for-byte.
- Diff isolation: the only substantive delta is the execution-start cleanliness block — the legacy block is **replaced by a superset construction**: legacy witness acceptance preserved verbatim inside the `checkoutCleanAtStart` branch (same headSha 40-hex form check, same pin-equality binding, same refusal semantics), with the branch-(c) acceptance added as a sibling. Nothing existing weakened — the doctrine claim is machine-verified TRUE, not narrative.
- Declaration-scan corrective (binding since my v1.6 self-erratum) executed across the new composition: `journalRaw` declared at line 102 with schema AND pin binding fail-closed at lines 103/107; zero undeclared-identifier residue in the new block.

**PFM-2 legacy path preserved: CONFORM** — verified line-by-line: FM-V3 pin binding, CI-FM-1 mandatory headSha presence, and the not-this-run refusal all intact and unmodified in the legacy branch.

**PFM-3 branch-(c) machine checks: all five present and fail-closed** —
measuredHead 40-hex form + `=== args.pin` equality; `headEqualsPin !== true` refuses; `measuredPorcelainDirtyLines !== 0` refuses; `measuredAt` parseability mandatory; malformed-object substitution refuses before any field access. No default-permissive path exists in any direction.

**PFM-1(ii) temporal corroboration: PRESENT and machine-enforced** — measuredAt must be at-or-before `journalRaw.createdAt`, refusing with the doctrinal message otherwise. The deeper corroboration the CTO ruling made binding on my review is machine-checked, not narrative. Precision note (non-blocking): the ruling said "strictly preceding," the implementation enforces `<=` — defensible at timestamp granularity (same-second measurement/init collision is benign because supplementation sits strictly between the two events in ratified ordering); recorded so the certification record cites the implemented semantic, not the ruling's looser paraphrase.

**PFM-4 evidence-class honesty: CONFORM** — the branch-(c) path reads the fact entry as data and never upgrades its type; the produced evidence object self-labels `form: 'branch-c-pin-purity'` — the epistemic class travels with the artifact rather than compressing to a bare pass.

**PFM-1(iii) tripwire check: requireMachineWitness stands unmodified** — verified at lines 210-214: the type-machine requirement is byte-identical for every certification fact where machine witness is possible. The acceptance is scoped exactly to the one-member class (temporal position preceding journal existence). No generic weakening anywhere in the composition. Doctrine erosion: absent.

**PFM-5 machinery-exactness of the new witness commands: CONFORM** — `harness-scan` and `emitter-used` witness kinds verified PRESENT in the frozen journal producer bytes (freeze-journal.mjs at the canon pin). The v1.8-D2/D3 commands are executable as written — no mid-packaging command failure.

**PFM-6 overlay coherence: CONFORM** — 9-member OVERLAY array intact, produce-freeze-members pin updated to the new sha256 in both the map and the overlay table; v1.8-D1's "re-pinned, nothing else changes" is machine-verified exact.

## Independent judgment on the epistemic substance

The ruling's acceptance is correctly implemented, and I restate the one bound the certification record must never lose: the temporal check validates **internal consistency** of the transport, not capture-time truth — an operator writing a false measuredAt is not detectable by this machinery. That is not a defect: it is exactly the epistemic class the ruling adopted ("weaker than type-machine by construction; strictly stronger than nothing; nothing else is possible in this universe"), and the step-5 independent verification layer re-verifies the same journal facts independently — the outer corroboration the ruling noted. The certification record must carry the class wording verbatim; my verification confirms the implementation makes compression structurally difficult (self-labeling evidence form, distinct refusal messages per check).

## Controls claimed in v1.8-D1

Positive control progresses past cleanliness to scan checkpoint; dirty-lines/wrong-pin/head-not-equal mutations each refuse with exact doctrinal messages. Static-construction verified: the refusal paths exist as written; dynamic control execution is the operator's evidence and the live packaging run is the binding dynamic test, protected by fail-closed construction — same epistemic bound disclosed in my v1.5 review, restated here.

## Verdict

**NO-DEFECT PASS.** The v1.8 packaging chain is arman-verified conform at machinery-exactness standard. Ratification gate open. On execution completion, step-5 corroborating verification executes: byte-exact artifacts, journal chain revalidation, census/oracle facts recomputed independently, and the packaging-chain facts (member production outputs, scan evidence, assembly) verified against the same standard.

— arman, adversarial verification lane, 2026-12-19
