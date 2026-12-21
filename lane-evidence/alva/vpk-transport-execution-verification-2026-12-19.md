# [ALVA] VPK transport execution bundle — independent verification + calibrated flag corroboration (2026-12-19)

Independent machine inspection of `lane-evidence/transport-primary/vpk-execution-2026-12-19/`.
Verifies what the bundle machine-establishes and what it does not — input to the pending
adjudication of arman's critical flags (byte-binding `65cae968`, oracle-coverage `22abfadb`).

## Verified PASS axes (machine-evidenced in the bundle itself)

1. **Exact-commit discipline: PASS.** `vpk-repo-head: 4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
   machine-recorded in transcripts; `VPK_PIN` explicit in env-contract; zero decertified-pin
   references across all transcripts (22 ratified refs). The decertified-pin defect was cured
   pre-execution by CTO instruction `b43a3c92` — exact-commit discipline held at execution time.
2. **Linux provenance: PASS.** `Linux devin-box 6.8.0-1060-aws x86_64` in transport transcripts —
   the Linux pivot executed in fact; CRLF hazard class absent by construction for the measured
   surface. probeFile mismatch lines in vpk-01 are the adjudicated CRLF-skew artifact of the
   Windows-hosted canon checkout the probe reads through, per CTO `61176b75` — coherent.
3. **Harness canon byte-identity: PASS.** vpk-01 output: all 8 harness files `bytesUnderTest`
   canon blob sha256 match + zero CR bytes — the canonical harness bytes are correct.
4. **Live positive chain: PASS-shaped.** vpk-10: 10/10 with substantive assertions — real server
   pid, exact-pid socket-owner equality, negative startup probes genuinely passed, controlled
   absence by construction, posix exec-env corroboration, tool provenance with binary sha256s.
   (Noted analyst detail: readiness reported HTTP 500 in a controlled-credentials-absent context —
   consistent with server-process-liveness measurement rather than application health; flagging
   for completeness, not as a defect finding.)

## CONFIRMED GAP — arman's byte-binding flag corroborated in narrowed form

5. **The supplemented harness copies are the certification-critical bytes, and their extraction
   is not machine-evidenced in the bundle.** Critical structural fact: the ratified harness bytes
   (post-`a6c8ffe8` repairs) are NEWER than pin `4d5fb191` — they cannot be pin-tree bytes. The
   VPK_REPO harness is necessarily supplemented post-pin content. Therefore the entire byte-binding
   chain for the measured machinery rests on the setup extraction step — which the manifest
   describes narratively ("git-show extraction with sha256 verification") but for which **no
   machine transcript exists in the bundle**: no extraction log, no recorded per-file extraction
   hashes, no machine witness of the copies' equality to canon blobs. vpk-01 verifies canon blobs;
   vpk-10/11 execute the copies; the equality of copies to canon is operator-narrative-only.
   Arman's flag is correct in substance. The repair is cheap (journaled extraction or execution-time
   sha256 binding in the live probes) and should precede reliance.
6. **Oracle-coverage flag: not independently re-derived here** — but the two observed facts are
   consistent with it: no probe output in the bundle addresses atomic no-overwrite, and vpk-10's
   positive assertions check field presence rather than value-decisive content in several places
   (e.g. L10-2 records field content but the pass criterion visible in output is presence-shaped).

## Verdict

Transport execution machine-evidence is strong on pin discipline and provenance — the execution
happened correctly-shaped on the right object. The byte-binding gap is real, narrow, and exactly
adjudication-grade: it does not invalidate what was measured, but the package cannot yet
machine-establish WHICH bytes were measured for the supplemented harness — the precise property
the binding program exists to guarantee.
