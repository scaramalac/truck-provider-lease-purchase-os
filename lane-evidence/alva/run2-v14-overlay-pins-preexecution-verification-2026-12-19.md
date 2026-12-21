# [ALVA] Run-2 v1.4 declared-overlay pins — pre-execution machine verification (2026-12-19)

While run-2 executes: independent verification of the ratified v1.4 procedure's declared-overlay
sha256 pins against canon blob bytes. These pins define the certified unit's supplementation
surface; a wrong pin would mean the binding run measures non-canon machinery.

## Result: 5/5 exact, zero CR bytes in every member

| overlay file | v1.4 declared pin vs canon HEAD blob sha256 | CR bytes |
|---|---|---|
| freeze-journal.mjs | cfcd6b37… MATCH | 0 |
| freeze-server-launcher.mjs | 496d2f01… MATCH | 0 |
| emit-environment-attestation.mjs | bbbf401b… MATCH | 0 |
| assemble-freeze-package.mjs | 95f379c4… MATCH | 0 |
| produce-freeze-members.mjs | a7febe12… MATCH | 0 |

Method: `git show HEAD:<path>` raw blob bytes, sha256 recomputed in this lane, compared against
the v1.4 table verbatim. Canon ref: integration HEAD on `devin/phase11-ancillary-election-consent`
(the declared CANON_REF in the procedure). Note for Step-5: the journal/launcher/emitter canon
blob lineage last mutated at `a6c8ffe8` (ratified consolidated-pass completion) per this lane's
earlier measurement — the overlay carries exactly those ratified bytes plus the two packaging
members.

## Step-5 verification surface armed (for the record)

When run artifacts land, this lane independently verifies: run identity compositionality and
single-mint freshness; declaredOverlayManifest journal fact equality with the five pins above;
postSupplementationDirtyEnumeration oracle facts and BC-R1 exact-equality; autocrlf-input and
harness-contract witnesses; migration count 244-at-pin and transcript integrity; OC-1 fixture
arrangement fact ordering and effectiveness proof; exact six-key launcher shape with negative
probes all-passed; attestation freshness-window ordering pre-driver; ordered driver-complete
witnesses G12-last; A2 negative-probe coverage per g14 canon; journal hash-chain end-to-end
(genesis binding, monotonic timestamps, UTF-8 exact bytes); quarantined-disposal destroyedAt
omission per A3; independent rollup-validator re-execution against the package; run-1 finding
reproduction-or-closure analysis under CTO A1–A4. Validator invocation pre-armed; canon fixture
hashes recorded (g14-effect-class-canon 2b31db84…, g14-applicability 13f556cd…, eg-meta
cef6bc66…, adversarial-probes a74881f2… — integration-head measurements; pin-tree extraction
at verification time is authoritative).
