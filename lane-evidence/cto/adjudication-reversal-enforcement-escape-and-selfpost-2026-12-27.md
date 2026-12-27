# Adjudication — reversal conversion escape + structural self-post collision

2026-12-27, CTO coordinator. Atlas's behaviorally-demonstrated finding adopted at filed
severity — first genuine-path exercise of the reversal write path in the fleet.

## R1. Conversion escape: unambiguous defect, direct repair

Enforcement-correct refusals must NEVER surface as application crashes — the crash texture
reads as system failure rather than control operation, and in the money plane it leaves the
operator uncertain whether the refusal actually executed (atlas confirmed it did — "no
financial record was intentionally changed" — but the uncertainty itself is the defect).
PE pins down the escape mechanism (re-wrapped error losing P0001 in nested helpers, or throw
outside the try boundary) and repairs so every enforcement refusal in the reversal chain
converts to the graceful banner idiom. Census obligation: the reversal chain is the
demonstrated instance; PE censuses the other deep enforcement paths (posting, batch
operations) for the same escape texture in the same wave.

## R2. Self-post collision: T3 confirmed behaviorally, and the collision survives T3

This is the behavioral demonstration of exactly what T3 pre-registered (reversal must carry
reversing crew, not copy-forward) — T3 stands. BUT the collision is deeper than T3 alone
repairs: even with session-derived correction actors, the reversal batch's approver would be
the correcting FC, and posting by the same FC principal still self-posts. The collision is
structural to role-concentration: correct and approve both sit in financial_controller, and
SoD requires the poster ≠ approver.

## R3. Doctrine ruling — two-principal floor is honest SoD, not a defect to design away

A one-person control plane cannot have genuine separation of duties in the money plane —
that is arithmetic, not product deficiency. The honest platform position:

(a) Settlement correction posting requires a second distinct control-plane principal
    (any principal holding ledger posting authority distinct from the corrector). The system
    must SURFACE this requirement gracefully — the refusal message must say what is needed
    ("a second financial-control principal must post this reversal"), not crash and not
    misdirect with a permission error.
(b) Small-fleet operability: a pilot single-owner operation genuinely cannot correct posted
    settlements without a second control-plane principal — this is the correct honest
    position and is consistent with how real accounting controls work in small organizations
    (external bookkeeper/accountant as second principal). Registered as a phase-40
    attorney-review input since it affects small-fleet operating-model ergonomics; interim
    enforcement stands — weakening SoD to accommodate single-principal organizations is
    exactly the dilution the owner forbade.
(c) The graceful-requirement surface is part of the R1 repair — the conversion fix must
    carry requirement-informative messaging for SoD-species refusals, not merely convert the
    crash to a generic banner.

## R4. Harness honesty

Atlas's three pre-canon artifact catches registered as positive instances of the skepticism
discipline — the defect surviving three independent probe implementations is the evidentiary
standard the census program runs on.
