# PLUTO — RT-G24V-01 semantic-primary review (2026-12-17)

## Verdict

**PASS for batch inclusion as semantic-primary review.** The 20/37 applicability canon is semantically defensible under the controlling G14 mutation-class universe; the EG-12/13/20/30 exclusions are correct because “activation” is not applicability unless the activated effect is one of the seven database-enforced consequential mutation classes. No semantic narrowing, silent zero-applicability posture, or missing minimum-certain id was found.

This verdict is semantic-primary only. Alva's independent machinery PASS remains the machinery review. Exact assembled batch bytes still require the normal composed batch review because this artifact interacts with other batch members only through repository-byte composition, not through canon semantics.

## Exact reviewed inputs

| Input | Identity |
|---|---|
| staged patch | `lane-evidence/release-tester/rt-g24v01-repair-staged.patch` |
| staged patch sha256 | `26d65d1d389a5cfb88d0391be219368992ebbdcd0b867e035193ff0c71e2eefb` |
| eg-meta sha256 | `cef6bc660d57fcc42270cd22c966b98464dccd1cfdf1bb51e368c2680778ce5d` |
| effect-class canon sha256 | `2b31db84aee20b555b0fba0f98c6f8126fcb99bc35f3875e57e559fa9b8b64d8` |
| derived applicability artifact sha256 | `13f556cddac0bcd65483c8df9b579212903fb246313615b795b31ad03b7204f5` |

Independent checks on patch-applied bytes:

```text
focused vitest: 54/54 pass
derivation exit: 0
derived /tmp artifact byte comparison with committed artifact: exact match, cmp exit 0
applicableCount: 20
applicable ids: EG-01, EG-02, EG-04, EG-07, EG-08, EG-10, EG-11, EG-15, EG-16, EG-17, EG-18, EG-19, EG-21, EG-23, EG-24, EG-25, EG-26, EG-27, EG-29, EG-33
minimum-certain Noe set retained: EG-01, EG-02, EG-04, EG-15, EG-16, EG-33 — all present
```

The patch was reversed after review; no product/validation repair bytes were landed by Pluto.

## Controlling semantic rule

UAT-G14 is bounded to these consequential mutation probes:

1. contract execution;
2. contractor activation;
3. equipment assignment activation;
4. settlement posting;
5. settlement deduction;
6. ancillary authorization;
7. title transfer.

Therefore applicability requires that the gate's protected operational effect be one of those mutation classes. A token such as `activation` or `authorization` is not sufficient by itself: the semantic object being activated/authorized controls. Conversely, fail-safe over-inclusion is acceptable where a compound effect plausibly reaches a G14 class, because the consequence is an additional required negative probe rather than loss of control coverage.

## Adjudication of the challenged exclusions

| Gate | Canon decision | Pluto adjudication |
|---|---|---|
| EG-12 `financing_activation` | excluded | **Correct.** The UAT text ties TP-LP-024 to security-interest filing, lien perfection, and enforcement authority. That is financing/security perfection, not contractor activation, equipment assignment activation, settlement posting/deduction, ancillary authorization, contract execution, or title transfer. |
| EG-13 `financing_approval_and_activation` | excluded | **Correct.** The UAT text expressly distinguishes approval from activation and covers related-party financing approval/acknowledgment. No G14-class mutation is the protected operational effect. |
| EG-20 `dispatch_eligibility_and_activation` | excluded | **Correct.** The UAT text says insurance elections/certificates must not create dispatch eligibility while pending review. Dispatch eligibility is an operational permission state, not the database-enforced contractor activation mutation and not insertion/activation of an equipment assignment. If implementation later makes dispatch eligibility literally flip `contractors.status` or activate an equipment assignment, the canon must be amended rather than informally reinterpreted. |
| EG-30 `termination_closeout` | excluded | **Correct under the bounded class universe.** Termination closeout ends or reconciles obligations; it is not one of the seven activation/posting/execution classes. The references to return linkage and final accounting are workflow dependencies, not themselves settlement posting or deduction mutations. If product implementation makes this gate perform a settlement post/deduction as part of closeout, the correct resolution is governed canon amendment. |

## Other semantic decisions reviewed

- **EG-01/07/08/26/27 → equipment assignment activation:** accepted. Equipment delivery/possession/trailer assignment activation is within or fail-safely adjacent to the assignment-activation mutation class.
- **EG-02 → settlement posting:** accepted as fail-safe over-inclusion. Settlement compensation activation can result in compensation entries in the contractor settlement; requiring the posting probe is conservative and does not conceal a control gap.
- **EG-10/11 → contract execution:** accepted as fail-safe inclusion because equipment financing/purchase instruments are contractual instruments whose execution is consequential. Even if the exact implementation uses a separate financing-instrument status rather than `contract_instances.status='executed'`, over-inclusion imposes additional evidence rather than weakening certification.
- **EG-16/17/18/19/29 → settlement deduction:** accepted. Deduction authority, reserve/escrow deductions, and chargebacks all reduce or threaten contractor settlement amounts and are within the deduction mutation class.
- **EG-21/23/24/25 → ancillary authorization:** accepted. Fuel/toll/advance, tax/permit/maintenance/rental terms, IFTA administration, and supplemental insurance are optional/ancillary services whose activation authorizes billing or service charging.
- **EG-33 → title transfer:** exact and required.
- **EG-32 exclusion:** accepted with explicit scope reasoning. The canon effect is `final_administrative_closeout_not_payment`; TP-LP-019 is a final statement document used for administrative closeout, not payment authority. The current declared protected effect is closeout, not the operational mutation of posting a settlement statement. If implementation uses TP-LP-019 approval as a precondition for posting the final settlement statement, that would be a semantic fact change requiring governed canon amendment; it cannot be handled by reviewer improvisation.

## Cross-reference interpretation

The machine control requires a `g14_cross_reference` assertion whose recomputed observed value contains `UAT-G14`. That satisfies the CTO-required cross-reference control at rollup granularity. It does not replace the operator obligation in UAT-G14 to execute the applicable transaction-local probe and record the exact trigger error or unexpected success. Binding-run evidence for applicable gates must therefore name the applicable probe/mutation class in the underlying UAT evidence even though the rollup assertion is generic to UAT-G14.

## Residual obligations not introduced by this review

1. Exact final batch bytes must be reviewed after composition.
2. Binding-run operators must execute the class-applicable UAT-G14 negative probes, not merely cite the script id.
3. Future product/domain facts that make financing activation, dispatch eligibility, termination closeout, or final administrative closeout perform one of the seven mutations require canon amendment through the hash-bound governance path.
4. This PASS does not certify unrelated scanner, collector, synthetic-email, provisioning-freshness, migration, or witness blockers.

## Conclusion

The canon is semantically sound for batch inclusion: all minimum-certain gates are retained, fail-safe expansion is conservative rather than vacuous, and the challenged exclusions correctly apply mutation-class applicability rather than activation-token matching.
