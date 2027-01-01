# Discontinuity Exposure Refinement — Conditional Not Actual
Lane: gino | Date: 2026-12-31 | Sharpens canon-discontinuity-registration.md with byte-verified machinery census

## The refinement

The discontinuity registration framed the exposure as protections absent from mainline.
Byte-census sharpens this materially: the current mainline (bac6b5831 bytes = Dec-29 base)
contains ZERO negative-balance machinery at all — zero negative_balance references in
settlement actions, zero recovery-capacity derivation, zero negative-balance migrations.
The entire plane entered the estate through the post-Dec-29 merge train.

Consequence: the current line is NOT exposed to the over-recovery vector — it lacks the
vulnerable machinery entirely, not merely the repair. The exposure is CONDITIONAL, and the
condition is precise: it materializes only if the negative-balance machinery re-lands
WITHOUT the wave-2B posting-integrity repair accompanying it. Partial re-landing is the
danger shape — the machinery arriving through one merge path while the repair (migration
0295 + invocation + advisory locking) arrives through another, or not at all.

## Surveillance watch refinement — the exact firing condition

The re-landing watch refines accordingly. Any appearance of negative_balance content in
mainline migrations or settlement actions fires an immediate census: (1) migration
0295-equivalent assertion present? (2) invocation inside posting transaction present?
(3) advisory-lock pair present in both creation and posting lanes? All three are the
extraction-verified repair shape; the atoms (NBR-1..6 full-PASS verdict) stand as the
acceptance specification. Machinery-present-repair-absent is immediate escalation —
the exact exposure the three-lane census documented, reconstituted. Machinery-and-repair
co-landing is byte-confirmation against the extraction-verified hashes — one-cycle closure
per the re-pin architecture. Neither present: steady state, current line verified.

## Honest scope note

This refinement does not reduce the discontinuity's significance — the merge train carried
much more than the negative-balance plane (refusal-narration module, reconciliation control,
disclosure lines, provisioning repairs). Each carries its own conditional-exposure shape.
The negative-balance plane is singled out here because it is the only machinery whose absence
is protective AND whose partial return is dangerous — the asymmetric genus. Other absent
content is simply absent: its loss is protection-loss, not vulnerability-creation.
