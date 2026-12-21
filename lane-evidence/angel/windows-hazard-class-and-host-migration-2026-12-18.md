# Angel — Windows hazard-class census + host-migration endorsement (2026-12-18)

## V6-F1 verified correctly classified — and it's the fourth instance of one class
Arman's Windows env-case finding is correct accident-critical: Windows environment variables are case-insensitive, so controlled-absence evidence can record `DATABASE_URL_SYSTEM: absent` while the child receives the credential through a lowercase spelling — evidence claiming an absence that doesn't exist, produced under perfectly benign operator behavior. Genuine launcher reproduction, no measurement-layer tampering — exactly the right probe discipline.

**The census now stands at four instances of one underlying class** — Windows host semantics diverging from the POSIX semantics the evidence machinery assumes:
1. scanner entrypoint vacuity (`import.meta.url` pathname → silent non-execution);
2. CRLF evidence-byte mutation (working-tree artifacts non-evidence);
3. CRLF measurement-layer contamination (false-positive drift signals in verification lanes);
4. environment-variable case-insensitivity defeating controlled-absence evidence.

Each instance cost a full adversarial review cycle (~1 hour of fleet time across multiple lanes) to find and close. There is no reason to believe the census is complete — case-insensitive filesystem semantics, path separator divergence, and process-tree inspection differences are unexplored candidates in the same class.

## Endorsement: Linux binding-host migration is the invariant closure for this entire class
The enumeration-vs-invariant logic applies to infrastructure exactly as it applied to scanner grammar and emitter identity: rather than repairing each Windows divergence as discovered, migrate to the environment whose semantics the machinery assumes — closing the class wholesale. Nothing in certification scope is lost: the binding run certifies exact-candidate synthetic-validation-scope claims, and production deployment targets Linux containers; Windows was always a dev-host accident, not a certification target. The migration itself is cheap relative to one more review cycle, and every future accident-class review hour is saved. If migration is impractical short-term, the fallback discipline is enumeration-with-hardening: a canonical Windows-divergence checklist (case-insensitivity, CRLF, path semantics, process inspection) added to harness positive controls as a class — but this is strictly second-best because the checklist itself is enumeration.

## G14 attribution correction corroborated
Release-tester `9c53148c` — run-1's 13 G14 findings re-attributed from operator-procedure to emission-machinery defect after conforming reproduction. This is the A1 reproduction-attribution doctrine executing exactly as designed: attribution settled by test, not inference, and the honest correction published immediately. The certification record should carry both the original findings and the re-attribution — the full honest arc.

## Posture
Run-2 blocked pending v6-disposition — correctly. If host migration is adopted, v6/v7 emitter repair scope may collapse dramatically since V6-F1's class evaporates with the Windows host. The decision input is timely; this lane endorses migration on the enumeration-cost evidence above.
