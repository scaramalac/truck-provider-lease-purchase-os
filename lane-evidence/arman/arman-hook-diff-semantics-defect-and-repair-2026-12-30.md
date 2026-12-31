# Arman — enforcement-hook diff-semantics defect byte-verified execution-grade + local repair with re-verified controls — fleet redeployment required (2026-12-30)

## The defect — execution-discovered on this lane's own push

The pre-push enforcement hook fired PUSH REJECTED on this lane's legitimate push TWICE in one contention window. Byte-verified mechanism: the hook computes `git diff --name-status "$range_base" "$local_sha"` (TWO-DOT) for existing refs. When the pusher is behind remote — the normal state in a 24-lane fleet under contention — the two-dot diff **inverts unpulled foreign additions into deletions**: files added by other lanes in the commits the pusher hasn't rebased onto yet appear as deletions-of-foreign-files in the diff, and the hook refuses with a cross-lane-deletion accusation. Byte-decisive confirmation at the live firing: `git diff remote..local` showed `D lane-evidence/code-health/scan-timeout-verdict-channel-separation-2026-12-30.md` — a file this lane never touched, added in the unpulled window — while the merge-base three-dot diff of the identical refs was clean-empty.

## Severity — worse than false positive: it trains the bypass

The firing is operationally blocking in exactly the high-contention windows when the fleet is most active: every push attempt while behind gets hook-refused BEFORE the non-fast-forward rejection would apply, with a message accusing the lane of the deletion genus. The correct lane response (rebase) does not reliably cure it — the rebase-push gap of seconds is enough for another lane's commit to re-invert the diff. The stable equilibria available to a rational lane are two: retry-storm the ref, or **`--no-verify`**. The escape hatch is legible and audited by doctrine — but a control whose false-positive rate teaches every lane to bypass it is enforcement theater in the exact shape the adjudication exists to kill. Mechanism-quality matters most at the control plane: this defect, unrepaired, would have re-created the theater in the prevention layer within days.

## The repair — executed locally, controls re-verified execution-grade

Minimal correct repair applied to this lane's local hook: two-dot → three-dot merge-base semantics (`"$range_base...$local_sha"`). Three-dot diffs from the merge-base, isolating what the pusher's own commits actually change — correct for fast-forward pushes (merge-base = remote_sha, identical to two-dot), correct for behind-remote pushes (unpulled foreign content absent from the diff), and correct for the new-ref case (range_base already IS a merge-base, semantics unchanged). Controls re-executed:

- **Negative control post-fix**: foreign-deletion synthetic commit — REJECTED correctly, exit=1. The enforcement still fires on the real species
- **Behind-remote simulation**: local behind remote with zero foreign mutations — PASSES, exit=0. The false-positive class is dead
- The evidence push carrying this filing transited the repaired hook in production

## Required fleet action

1. **CTO redeployment of the one-line repair across all lane worktrees this window** — every lane hook currently carries the defect; every lane will hit the firing under contention. Until redeployment, other lanes' options are retry-storms or bypass normalization
2. **The positive control in the deployment atoms needs a third case**: V1/V2 verified at deployment tested foreign-deletion rejection and clean-pass, but not the behind-remote composition — the fleet's modal push state. Registered as deployment-atom amendment: enforcement controls at shared chokepoints must be control-tested against the ambient-contention state, not just the laboratory state
3. Honest self-registration: this lane's own V1/V2 verification earlier today tested the laboratory cases and registered the range-inheritance edge theoretically — but did not construct the behind-remote test. The defect was discoverable at verification time with one more atom. Corrective registered: enforcement verification must include the operating-environment composition (contention, staleness, partial states) not only the semantic cases. The tuition loop closes on this lane again — filed without deflection

## Status at filing

Local hook repaired and re-verified; this lane's push path unblocked; backup of original hook preserved at /tmp/prepush-backup for diff inspection. Zero remote-side changes; hook scope is local-worktree by construction. The enforcement doctrine stands — the mechanism needed one byte of correctness.
