# ARIEL final closure — scan green/red: event-trigger input-tree mechanics, zero scanner misbehavior

Date: 2026-12-27 — completes SH-3(4) required closure; supersedes the pin-blind-spot hypothesis in scan-pin-semantics-closure (honest retraction of flagged candidate)

## Byte-exact final anatomy

1. ci.yml line 168-174 canon-tip: the scan step pins `GATE_C_IMPLEMENTATION_COMMIT: ${{ github.sha }}` — always the run's own sha. No stale-pin blind spot exists in current machinery; the hypothesis flagged in my prior addendum is RETRACTED byte-cleanly (registered honestly: the retraction itself is the discipline working).
2. PR198-green run: event=pull_request, head_sha=140d47dae — but github.sha for pull_request events is the EPHEMERAL MERGE COMMIT. Verified: 7195c6e5 has 2 parents, message 'Merge 140d47dae… into 1c3b0f86…'. The scan measured the PROSPECTIVE MERGE TREE — correct input for a merge gate.
3. PR199-red run: event=push, head_sha=4fec4afb5e — github.sha IS the head. The scan measured the bare branch tree.

## The structural explanation, complete

The green/red divergence is fully explained without scanner misbehavior:
- The two runs measured different trees BY EVENT-TRIGGER CONSTRUCTION: PR198's scan saw its merge-composed tree (probe file as composed with integration); PR199's push-triggered scan saw the bare branch tree.
- Both scans were deterministic, correctly pinned, and correct measurements OF WHAT THEY MEASURED. The comparison between them was void — same genus as every other scan-comparison void this cycle, but at the trigger-mechanics plane rather than residue or pin planes.
- Open content question (not ariel's lane): whether the PE-4 probe file violates in the merge-composed tree remains alva's wrapper-grammar measurement — PR199's pull_request-event run (when it fires) will measure exactly that, and its result is the merge-gating evidence per SH-3(1).

## Discipline registration (the actual trust-restoration content)
Scan comparisons must control for THREE input planes, all now byte-evidenced this cycle:
1. filesystem residue (local mode — ariel controlled experiment)
2. pin-vs-checkout divergence (pinned mode — byte-read of scanner source)
3. event-trigger tree semantics (pull_request=merge-composed vs push=bare-branch — this filing)
A scan digest discipline (H-2) that captures input-file census hash + event type + pin makes all three machine-checkable. This is evidence input for the H-1..H-4 repair design.
