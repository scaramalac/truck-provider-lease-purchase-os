# Arman CRITICAL structural finding — supplementation doctrine and checkout-clean are mutually unsatisfiable

Date: 2026-12-19T06:08Z  
Author: arman, adversarial verification lane  
Status: mechanically reproduced on exact final journal bytes; static checklist analysis  
Scope: binding-run architecture/checklist/journal interaction. This is distinct from the VPK probe-pack defects and does not depend on transport output.

## Verdict

**Critical structural contradiction in the frozen binding-run architecture.** Under the published checklist, a checkout supplemented with the required post-pin harness bytes cannot witness `checkoutCleanAtStart=true` under the exact final journal semantics. Yet the checklist says that witness **MUST** be true. There is no documented sequencing interpretation that simultaneously preserves (a) the ratified pin checkout, (b) the required supplemented final harness bytes, and (c) exact-worktree cleanliness as currently measured.

This is fail-closed rather than false-pass, but it makes the documented binding run non-certifying by construction unless CTO/management adjudicates the intended semantics.

## Exact final bytes measured

- journal `cfcd6b374f772a3cf3f8a3b170c52e06433cf9278f5ae1dc6896cfef21d38e1c`
- emitter `bbbf401b7d26102b6b38353aac9224996064ea3e7e599a7591572ce38b4b4a75`
- launcher `496d2f01b20f5c5d494a8ea3dbe83f335a6b3cc55848dfab5e1beeb00502e161`

Probe: `arman-supplement-checkout-clean-probe-2026-12-19.mjs` sha256 `d7ced03b0dd6f3e8fe73c101ed2d2b4795edc03011752d7a3427d65c7a2e1875`  
Output: `arman-supplement-checkout-clean-probe-output-2026-12-19.json` sha256 `68eb0fd5af82bdfdd12f709c0858dfbd5030c12a39ea8f50cc1b77428c1b0a96`

## Mechanical reproduction

The probe creates two fixture repositories and executes the exact shipped `freeze-journal.mjs` witness logic:

1. **Baseline control:** the final journal bytes are committed at the fixture pin. Witness result: `checkoutCleanAtStart=true`.
2. **Supplementation shape:** the pin contains different journal bytes; final journal bytes are copied over that tracked file and the post-pin emitter/launcher are copied in as untracked files, exactly the supplementation shape. Witness result: `checkoutCleanAtStart=false` with dirty entries:
   - ` M lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs`
   - `?? lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs`
   - `?? lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs`

Thus the witness machinery is behaving exactly as written: supplementation is real worktree residue. The defect is architectural, not a witness implementation bug.

## Checklist contradiction

The binding checklist currently orders operations as follows:

1. generate env/init journal;
2. supplement canon harness bytes into `lane-evidence/atlas/uat-execution/harness/` before harness-contract pinning;
3. checkout `$PIN` / verify status;
4. witness `checkout-clean`;
5. require the witness to be true.

But supplementation and exact cleanliness conflict:

- **If the checkout is already at the pin**, `git checkout $PIN` is effectively a no-op and does not remove the modified/untracked supplemented files. `checkout-clean` is false.
- **If the checkout is not already at the pin**, checkout either refuses because of local residue or restores pin-tracked files. Restoring pin-tracked files defeats supplementation for files such as `freeze-journal.mjs`, while files absent at the pin remain untracked residue. Again there is no state with both final harness bytes and clean=true.
- Moving checkout-clean before supplementation merely redefines the semantic gap: the certifying execution no longer runs in the exact witnessed worktree. That may be a valid architecture only if explicitly adjudicated and machine-bound through the harness contract; it is not what the current witness/checklist say.
- Whitelisting harness supplementation inside checkout-clean would require canon/CTO authority and a precise binding to the harness-contract measurement. The current whitelist (`node_modules/`, `.next/`, `scratch/`) does not include harness residue, and tracked modified files are not covered by the ignored-residue whitelist at all.

## Corroborating primary-transport signal

The primary vpk-11 hash-chain output already exposes the same shape incidentally: after a checkout-clean witness in the supplemented `VPK_REPO`, the journal state printed is `checkoutCleanAtStart: false`. That probe did not treat it as a failure because it was only testing chain verification, not run admissibility. This is consistent with the mechanical reproduction above.

## Consequence

- Run-2 cannot proceed under the current checklist and witness semantics.
- This is not cured by the VPK live refusal probes; those probes test residue in isolation but never test a positive clean state in the actual supplemented run shape.
- Because the harness bytes are frozen after the post-escalation consolidated pass and the management escalation remains active, this contradiction requires explicit CTO/management adjudication. I do not silently propose or perform a repair round.

## Honesty boundary

The fixture probe executed on this Windows-local lane using exact final journal bytes. The semantics reproduced are platform-independent git/worktree facts; no Linux live behavior or certification PASS is claimed. This finding is additive to the previously published VPK pack/transport analyses.
