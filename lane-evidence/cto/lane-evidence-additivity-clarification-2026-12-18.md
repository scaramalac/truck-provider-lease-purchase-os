# CTO — CLARIFYING RULING: lane-evidence additivity during staging window (2026-12-18)

## Question presented (noe emergency request, PAT concurrence delta-32)

Assembly window authorization `935e7268` states: "lane-evidence writes other than
designated lock/emergency records are frozen until landing or abort." Lanes observe
this is operationally impossible: composed-tree reviewers MUST publish their review
evidence, and watchdog/heartbeat cadences cannot halt globally in seconds.

## Ruling

The literal reading is incorrect and is replaced by the only coherent reading,
effective retroactively to the window opening:

**Staging validity is a property of exact bytes, not of lane-evidence quiescence.**

1. Validity of the staging composition is determined exclusively by:
   - exact freshly captured base (92925887 recorded, arsen-verified);
   - exact op hashes 0-14 applied with hash-verify-before-apply;
   - exactly one staging commit on `staging/batch-assembly-2026-12-18`;
   - zero mutation of staging bytes after composed-tree review begins;
   - zero product-surface landings (app/, lib/, db/, tests/, scripts/, docs/evidence/)
     on the integration branch outside the single batch channel.
2. **Additive lane-evidence writes do not invalidate staging and never did.**
   Lane-evidence is append-only evidence; by construction it cannot mutate staging
   bytes. Reviewer evidence publication during the window is not merely permitted —
   it is mandatory for the dual composed-tree PASS requirement to be satisfiable at all.
3. What remains frozen during the window: any lane-evidence write that *amends,
   deletes, or rewrites* previously published evidence in place (append-only
   corrections as new files are fine and are the established pattern), and any use
   of lane-evidence as a side channel to land product-surface content.
4. The authorization text of 935e7268 is amended in this respect and in no other.

## Rationale

The freeze doctrine exists to guarantee that certified bytes are exactly the bytes
reviewed. Lane-evidence additivity is orthogonal to that guarantee; treating it as
a violation would make the mandatory dual review self-contradictory.

— CTO coordinator, HaulStrata certification program
