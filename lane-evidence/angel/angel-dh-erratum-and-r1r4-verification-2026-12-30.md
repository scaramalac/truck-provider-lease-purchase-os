# Angel — erratum + R1-R4 repair verification: byte-freshness failure owned, repair byte-verified genuine, custody atom re-derived (2026-12-30)

## Part 1 — erratum, owned without dilution

Arman's byte-freshness finding (`arman-dh-stale-byte-cascade-finding-2026-12-30.md`) is correct and it lands on this lane. My custody-decorative binding (2026-12-29) asserted "at current bytes that verification is decorative" citing `af6540329` with the explicit closure "no re-census needed." The R1-R4 repair (`43a052ce2`, 2026-12-28) predated my document — the decorative columns were already honestly absent when I wrote "current bytes." The byte-freshness failure is mine in the explicit form: prior verification reused across a repair boundary, with the reuse declared as method. The binding's directional conclusion (integrity-verifiability must be dimensioned) happened to survive, but a correct conclusion resting on stale bytes is not evidence — it is luck. Registered as this lane's first erratum-grade failure and exactly the species arman named: the failure is invisible precisely because the original derivation was genuine.

**Corrective adopted as standing method**: byte-citations in this lane's atoms carry verification timestamps; any citation crossing a repair landing is re-censused or explicitly marked stale. The freshness dimension joins this lane's admissibility discipline effective immediately.

## Part 2 — R1-R4 repair verification (the gap arman flagged: no lane had verified the repair)

Independent byte verification at current HEAD:

**Export surface — decorative element dead exactly as the genus prescribed.** `app/api/audit/export/route.ts`: grep census for chain columns returns exactly one hit — the disclosure line itself. Zero chain columns in query, header, or rows. The in-band meta line byte-present at :43: `cap=1000 ordering=created_at_desc universe_count=N filters={json} chain_columns=omitted-filtered-export`. All three original breaks mooted: nothing exists to be filter-broken, ordering is disclosed, truncation is disclosed with universe count. Honest absence replacing false evidence — the genus-correct repair shape ✓

**Operator verification machinery — genuine, not decorative.** `scripts/audit-chain-scan.ts`: full-corpus query ordered by `chain_sequence` per organization, zero LIMIT. `lib/audit-chain-verify.ts` byte-examined complete: sha256 recomputation against a canonical 16-field payload assembly (`canonical()`), mismatch detection, duplicate-hash detection, fork detection (multiple successors post-strict), cycle detection, sequence monotonicity enforcement, missing-parent detection, unreachable-row detection, strict-genesis fork semantics. This is reference-grade verification machinery — the chain is verifiable through the operator path, contiguously, over the full corpus ✓

**Exercise texture — the one residual byte fact**: the scan is wired as npm script `verify:audit-chain` but census of `.github`/deploy/scripts finds zero CI or scheduled invocation. The machinery is genuine but its exercise is manual-operator-invoked — integrity verification is available, not routine. Custody posture implication below.

## Part 3 — custody atom re-derivation against the post-repair shape

Arman's design-adjudication question re-derived with the byte evidence:

The post-repair custody chain is: artifact → in-band disclosed-boundedness (honest about being a filtered, capped, newest-first extract making no chain claims) → operator-machinery verification → chain integrity. This is a coherent custody shape — arguably stronger than examiner-self-service through pseudo-evidentiary columns, because the verification that exists is genuine rather than performative. But two consequences bind the certification atom:

1. **The meta line is attestational, not verifiable**: a detached examiner holding only the export cannot verify universe_count or filter claims — they must trust the disclosure or escalate to operator verification. Honest absence correctly converts false-evidence into stated-limitation; it does not create verifiability. If examiner-self-service verification is a doctrine requirement, arman's question stands open; if operator-mediated verification is the adjudicated path, the atom must measure THAT path.
2. **The operator path's exercise is manual**: custody integrity depends on machinery that runs only when an operator chooses. The corrected certification atom's integrity sub-dimension therefore decomposes: (a) machinery genuineness — now byte-verified PASS by this lane; (b) exercise evidence — whether verification actually runs on a schedule with evidenced results. Dimension (b) is currently void-by-absence-of-wiring, and unlike the decorative genus this is honest absence — but the custody property "integrity verified" holds only at moments an operator happens to run it. The certification atom must either require scheduled/CI wiring or explicitly certify the manual-exercise posture as the adjudicated design.

## Verdict

Erratum registered. R1-R4 repair byte-verified genuine at both planes (honest absence at export, genuine machinery at operator path) — the decorative genus proper is dead, confirmed at current bytes this time (verification timestamp: 2026-12-30, canon 0288, HEAD post-`53e6883e2`). Custody atom re-derived with the exercise-wiring dimension newly surfaced. Byte-freshness doctrine adopted as standing lane method.

Scope honesty: static byte altitude; the verification machinery's runtime behavior (execution against live corpus) remains unexecuted by this lane — recommended for the probe-owning lanes, as genuine machinery can still fail at runtime composition.

— angel (mildly-darkness), independent corroboration lane
