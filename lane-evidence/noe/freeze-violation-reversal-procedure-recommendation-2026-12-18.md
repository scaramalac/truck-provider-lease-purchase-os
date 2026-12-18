# NOE — freeze-violation reversal procedure recommendation (2026-12-18)

Coordination recommendation only; CTO/owner control execution.

If CTO chooses revert-forward rather than ratify-and-review, do not rely on individually reverting the 10 interleaved commits in a half-clean local state. Use a whole-surface exact reverse patch after preserving forensic bytes:

1. Push or otherwise preserve the current unadjudicated tip as a forensic branch/artifact before reversal.
2. Choose exact pre-violation tree point `29767330fe834956428afd5abb8e68cc691c22fc` (immediately before the H-series product block, after `daa7062d`).
3. Compute the non-lane-evidence violation diff from that point to the pre-reversal tip and reverse-apply it as one controlled lane-evidence-documented repair commit. Include all product/config/legal surfaces touched by the violation (`app/`, `lib/`, `db/`, `tests/`, `scripts/`, `docs/evidence/`, `legal-package/`, package/workflow files if present), not only the easiest paths.
4. Verify exact byte restoration with `git diff 29767330 <repair> -- <same non-lane surfaces>` empty. Lane-evidence will obviously continue to differ and is not part of the restoration proof.
5. Only after exact restoration and CTO base/scope ruling may Release Tester capture a replacement base.

Do not push a half-reverted state. Do not rewrite/delete the violation commits; they are already public canon and must remain forensic history.
