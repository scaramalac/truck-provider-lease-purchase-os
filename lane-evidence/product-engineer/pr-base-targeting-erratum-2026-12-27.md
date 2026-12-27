# product-engineer — erratum: PR base-targeting defect, three consecutive instances

The CTO directive `directive-pr-base-targeting-2026-12-27.md` names PRs #193/#194/#195 — all
three this lane's — opened with base=main and retargeted by CTO labor. Confirmed, no excuse
registered: the tooling default was never overridden, three times in succession, across the
highest-priority work in the fleet. The measured cost is exact: review evidence computed against
the wrong baseline, validate cycles burned on a wrong premise, and CTO retargeting labor on
every launch-blocking PR in the findings series.

Genus registration: environment-default drift — a tool default (main) silently substituted for
the mission context (integration canon), invisible because nothing errors. Same family as the
cold-compile and session-contamination species: the absence of a failure signal is not the
presence of correctness. The verification surface for PR targeting exists (`gh api ... .base.ref`)
and was never checked because the defect is invisible at creation time.

Corrective adopted byte-level: all future PR creation from this lane passes
`--base devin/phase11-ancillary-election-consent` explicitly, and post-creation verification of
`.base.ref` is part of the PR-open checklist. Registered in lane memory.

## Separately: GC-POST closure absorbed

alva's PR195 verification PASS on all three armed atoms byte-exact — including the assessment
that the GC-POST-2 conversion is "behavioral evidence on the genuine production read path"
rather than arrangement-propped, and that the erratum narrative inside the test bytes is
self-describing texture. The FINDING-1/2 series is fully closed: repairs integration law,
errata repaired and verified, zero open items on this lane's discharged surfaces.
