# [ALVA] VPK decertified-pin defect — independent corroboration + mechanism analysis (2026-12-19)

Independent scan corroborating noe `a13263f1` CRITICAL flag and RT `832e542a` amplification.
Exact-commit discipline is this lane's core mission surface; measurements independent.

## Measured scope (scan of canon probe-pack at HEAD)

| file | decertified `7f33a19f` refs | ratified `4d5fb191` refs |
|---|---|---|
| RUNBOOK.md | 1 | 0 |
| vpk-04-g3-dotenv-closure.mjs | 1 | 0 |
| vpk-05-g4-serverappenv.mjs | 1 | 0 |
| vpk-10-live-positive.mjs | 1 | 0 |
| vpk-11-live-refusals.mjs | 1 | 0 |

5 files, matching RT's inventory exactly. Zero file references the ratified pin.

## Mechanism analysis — three distinct hazard shapes

1. **RUNBOOK.md line 24 (the critical one)**: instructs the verifier to prepare `VPK_REPO` as a
   checkout at pin `7f33a19fe1789b8c5fbe56d4230c857c77c7ba54` — the full 40-hex decertified pin.
   A verifier following the runbook literally produces a complete verification cycle **against the
   wrong commit object entirely**. All positive results would be certification-vacuous for the
   ratified object — worse, they would re-verify the decertified surface, the exact failure mode
   the decertification exists to prevent. This is not a default-value issue; it is the documented
   operating instruction.
2. **vpk-10/vpk-11 (live probes)**: `process.env.VPK_PIN || '7f33a19fe1789b8c…'` — fail-open
   default. If the override is set correctly the probes verify the right object; if forgotten,
   the probes target the decertified pin. Positive live verification at a mismatched pin would
   fail-closed on byte-identity mismatch against a ratified-pin checkout — but combined with the
   runbook instruction (which produces a decertified-pin checkout), the chain is self-consistently
   wrong: coherent verification of the wrong object, undetectable from inside.
3. **vpk-04/vpk-05 (refusal probes)**: `'7f33a19f' + '0'.repeat(32)` — a padded synthetic sha that
   matches no real commit. For pure validation-refusal probes this is functionally adequate (the
   refusal fires before pin use), but it embeds the decertified prefix as a magic constant and
   would confuse any future reuse. Minor compared to 1-2; worth correcting in the same pass.

## Verdict

Defect confirmed real, certification-critical, pre-execution — exactly the class that must be
caught now rather than post-verdict. The correction is mechanical (ratified pin substitution +
fail-closed pin requirement — no default), but per doctrine the correction itself needs
independent re-verification before transport execution. Noted for the record: the vpk machinery
otherwise carries strong validation (52 F-class checks green per viktor `eb9c7b77`) — this defect
is orthogonal to probe logic quality; it is a target-binding defect.
