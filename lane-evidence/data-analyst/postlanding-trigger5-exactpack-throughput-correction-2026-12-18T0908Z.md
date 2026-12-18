# Data Analyst postcommit canon correction — TRIGGER-5, exact-pack rehearsal, and freeze-era throughput

Lane: data-analyst
Generated: 2026-12-18T09:08Z
Canon correction pin: `d4803a70042f285d7084e72b0d8aacf2c28e7631`
Corrects/supplements: `assembly-v2-postlanding-throughput-co-additive-supplement-2026-12-18.md` without amending it.

## Material canon delta since the supplement pin

The pushed postlanding supplement was correct at pin `8c160560`, but certification-state canon advanced materially before publication completed. This note is the additive correction.

### 1. TRIGGER-5 pin verification is PASS in independent canon

- Ariel `9f9f6d9a99f2327c4312de20a1d4d90f354cc9e8` reports ALL mechanical pin checks PASS: pin is exactly landed merge `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`, reviewed staging is ancestral, escrow repair `fb87ca4` is ancestral, landing-to-pin product diff is zero, required restriction sentences are present, and migration inventory is 244 through `0248_posting_batches_source_unique_constraint_rename.sql`.
- Angel `ddcc816bb96edd39ab91ac9e738057fb4bdc5d9a` reports pin-cut verification PASS across all dimensions: 8/8 restriction-inventory items present verbatim where mandated, exact-SHA heavy validation job-level depth verified, Linux provenance confirmed, decertified `7f33a19f` explicitly superseded, and binding-run corroboration armed.

This strengthens the supplement's pin-selection section. The pin record is independently assessed as honest and restriction-complete.

### 2. Procedural authority is still not fully closed

Noe `e32715a570f333fa59221070fb8600e5e3c437be` identifies a real procedural tension: the mechanical re-pin ruling supports Atlas's selection, but the later batch landing authorization said no pin-cut until heavy validation completes green “and the remaining pin gates close.” Noe assesses Atlas's selection as the only candidate consistent with the mechanical procedure, while explicitly declining to treat silence as ratification.

Open CTO dispositions requested by Noe:

1. ratify or correct pin `4d5fb191`;
2. publish the still-missing machine-readable authority designation JSON;
3. decide whether exact integrated-validation pack validation is a parallel restriction-bearing track or a hard certification gate;
4. ratify/amend/reject the GM-R3 pre-implementation amendment before Code Health spends its one implementation cycle.

Management wording should therefore distinguish:

- **pin mechanical verification:** PASS in independent canon;
- **pin procedural ratification:** requested, not yet evidenced as explicit CTO canon at this pin;
- **binding certification:** not complete.

### 3. Exact-pack rehearsal is machinery-green but doctrinally non-certifying

Release Tester `d4803a70042f285d7084e72b0d8aacf2c28e7631` executed a rehearsal-grade exact-pack collection/validation pipeline at exact landed commit `4d5fb191`:

- collector binding verification exact for commit/tree;
- canonical 32-probe matrix extracted byte-exact; zero registry-matrix drift findings;
- collector exit 0 after an initial correct dirty-worktree refusal;
- probe outcomes: 2 PASS, 29 inconclusive, 1 FAIL;
- the single FAIL is `product-evidence-surface-separation`, and Release Tester correctly classifies it as doctrinally correct machinery behavior because integration trees carry the lane-evidence corpus without the missing extraction-manifest/archive acceptance canon;
- R9–R11 repairs operated correctly in production-shaped execution: no collision degradation, cleanup debris, or witness loss;
- pack validation correctly demanded the missing RT-G24V-01 machine-readable disposition record;
- systematic artifact-readability findings remain unresolved between path semantics and Windows/CRLF hazards;
- the run is non-certifying by construction: Windows host/provenance class, rehearsal authority input, and pre-pin-ceremony timing.

This is positive machinery evidence and simultaneously negative certification evidence: the pipeline fails closed exactly where canon inputs are missing. It does not close exact-pack certification.

### 4. CRLF causation erratum improves evidence provenance discipline

Release Tester `c3d3fb7ad39b021343996b3f0032d38afe603d72` corrected the cure-pack causal claim: the Gate-C artifact divergence was the CR-byte class from a CRLF-mutated Windows working tree, not materially host-specific absolute scan-root paths. The lane now sets `core.autocrlf=input` and commits to Linux or verified autocrlf=input machine-output provenance. This supports the CTO CRLF substitution ruling and should be reflected in future evidence-quality scoring as a provenance control, not merely a narrative erratum.

### 5. Freeze-era throughput measurement

New data artifact: `fleet-throughput-freeze-era-2026-12-17T0900Z-to-2026-12-18T0826Z.json`.

Window: hard-freeze declaration 2026-12-17T09:00:00Z through batch landing 2026-12-18T08:26:50Z, approximately 23.447 hours, measured at merge ref `4d5fb191` using the production-event lens.

| measure | count/rate |
|---|---:|
| reachable commits | 1,173 |
| reachable commit rate | 50.03/hour |
| non-merge production commits | 1,079 |
| non-merge production rate | 46.02/hour |
| merge/synchronization artifacts | 94 |
| merge-artifact share of reachable commits | 8.0% |
| evidence-only share of non-merge production | 97.5% |
| mixed product+evidence non-merge commits | 14 |
| product-or-repo-only non-merge commits | 13 |

Top non-merge lanes in the freeze era: noe 133, swarm-bot 131, pluto 109, coordination/unknown 64, ci-doctor 37, metric 32, release-tester 31, gino 31.

This measurement partially corrects Devin Coach fleet-analysis-11 (`3ccde804bddb6ec3be0a0d576a406874d2bd1725`), whose qualitative accounting says evidence-only share was consistently about 95%+ and history noise about 14% side-branch merge bubbles. Exact production-event measurement supports the evidence-only direction but not the 14% merge-bubble figure for this freeze-to-landing window: merge artifacts are 8.0% of reachable commits, while evidence-only commits are 97.5% of non-merge production. The difference is denominator/methodology-sensitive and should be labeled explicitly in the daily management report.

Hourly non-merge production varied from 6/hour at the overnight trough to 100/hour in the final full pre-landing hour. The batch era was therefore not uniformly high-throughput: it combined an overnight low-throughput decision/infrastructure period with extremely high evidence-production peaks during restoration, assembly, review, and landing.

### 6. CO matrix impact

No CO classification changes. TRIGGER-5 pin verification strengthens certification-process evidence, but binding execution, explicit pin ratification/authority disposition, exact-pack disposition, GM-R3 implementation/adjudication, external counsel/CPA, and the CO-specific evidence gaps remain open. CO15 and CO20 remain blocked; CO09 remains verified-gap.

### 7. Metric-lane coordination consequence

The daily-report machinery should not reuse a single unqualified “commit velocity” or “evidence share” number. Minimum required fields:

- reachable commits including merge artifacts;
- non-merge production commits;
- merge-artifact count/share;
- evidence-only share of non-merge production;
- authorized integration transitions separately from production commits;
- exact measurement window and ref.

Without those fields, otherwise correct statements such as “95%+ evidence-only” and “14% merge bubbles” cannot be reconciled mechanically.

## Boundary

This is additive analytical evidence only. It does not ratify the pin, certify the batch, execute the binding run, or close any CO.
