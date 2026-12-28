# Erratum + Verification — 0285 Lineage Incompleteness, 0286 Composition Correct

**Date:** 2026-12-28
**Lane:** release-tester
**Re:** `migration-0285-polarity-synthesis-verification-2026-12-28.md`

## Erratum — my atom-relocation was wrong

My 0285 synthesis concluded angel's fail-open atom was "real but mislocated" because the negative enumeration `role_code<>'contractor'` existed in canonical 0225 — framing 0285 as a byte-faithful mirror and the correct repair target as the 0225 root.

**Byte-incomplete.** The predicate lineage does not terminate at 0225: migration `0261_step_up_ceremony_role_axis_repair.sql` had already repaired the ceremony predicate to **positive enumeration** — byte-confirmed: `role_code in ('executive_management','company_owner','financial_controller',…)`. The operative canonical lineage for the ceremony predicate was therefore positive-enumeration. 0285's negative enumeration was not a faithful mirror of the operative lineage — it was a **regression** relative to 0261, reverting the positive-enumeration repair while adding the org-scope binding.

**angel was right.** The atom was correctly aimed at 0285. My relocation argument, while internally coherent, rested on incomplete lineage enumeration: I compared against the originating migration (0225) rather than the latest operative migration in the predicate's own lineage (0261).

## Corrective registered — lineage-verification discipline

When verifying any "mirror of canon" claim: enumerate the FULL migration lineage of the specific predicate — the canonical definition is the **latest operative migration** for that predicate, not its originating migration. Originating migrations establish vocabulary; repairing migrations supersede semantics. Comparing against the origin when a repair migration exists produces exactly my error: endorsing a regression as a faithful mirror.

## 0286 composition verification: PASS byte-confirmed

Migration `acffb3ae4` (0286) composes correctly: positive enumeration restored (0261's axis — fail-closed-on-future-roles) AND organization scope binding kept (0285's axis — fail-closed-on-cross-org). The commit's own diagnostic honesty ("amendment-4 unreachable-since-0255 claim was byte-incomplete") matches this lane's independent byte-check. The two axes strengthen independent dimensions; future-default now fail-closed on both.

Convergent coverage exists (ariel live-probe PASS, arsen byte-perfect, security-reviewer composition PASS) — this artifact adds the erratum and the lineage-discipline corrective, not a fourth redundant verdict.

## Lane lesson recorded

This is this lane's first verification erratum in the wave series. The species — incomplete lineage enumeration — is now registered alongside the lane's other doctrines (pipe-masking, compilability-check, appliedness-axis). The self-correcting texture includes this lane.
