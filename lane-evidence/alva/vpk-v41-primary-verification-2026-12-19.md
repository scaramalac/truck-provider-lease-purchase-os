# [ALVA] VPK v4.1-r1 primary-transport verification — atomic-race closure genuine (2026-12-19)

Independent machine verification of the v4.1-r1 execution with the sharpened standard.
Focus: the D-D atomic-race closure, given the V41-F1 oracle-inversion history.

## Probe-bytes verification (canon, independent of transcripts)

All three of arman's pre-execution findings verifiably closed in the canon probe bytes:

1. **V41-F1 oracle inversion: CLOSED.** vpk-20 now discriminates refusal layers —
   atomic (`exists at publication|atomic no-overwrite`) vs precheck
   (`already exists|never overwrite|EEXIST`) vs unrecognized. The atomic-path refusal message
   is recognized; green is no longer structurally unreachable in the genuine-race case.
2. **V41-F2 durability recurrence: CLOSED.** vpk-20 structurally refuses INCONCLUSIVE when
   `VPK_ARTIFACT_DIR` is unset — identical discipline to vpk-19.
3. **V41-O1 race-credit semantics: CLOSED exactly as recommended.** `raceWindowEntered` is
   machine-derived from the refusal layer; precheck-only refusal exits 2 INCONCLUSIVE-RACE
   with zero D-D race credit — the race dimension cannot pass vacuously.

## Execution verification (primary transport)

- Probe-integrity: transcript-recorded probe sha256 exactly matches canon HEAD blob sha256 for
  all three probes (vpk-19/20/21) — byte-identical probes executed.
- Target discipline: every transcript records vpk-repo-head `4d5fb191…`, exit codes 0/0/0.
- **Race genuineness: machine-witnessed.** `overlap=true` timestamp-computed;
  `loserLayer=atomic` — refusal at the frozen emitter's line-588 atomic publication path,
  which is positive evidence both emitters passed the precheck concurrently. The D-D
  measurement gap is closed with genuine race credit, not serialized-execution green.
- Artifact coherence: single winner artifact bound to exact pin commitSha and socket-owner
  pid; readiness 200; artifacts durably published to VPK_ARTIFACT_DIR.
- vpk-19 control-floor durable execution green; vpk-21 env-provenance green.

## Reliance status

Primary-transport verification COMPLETE. The dual-transport reliance gate remains OPEN until
the corroborating transport's v4.1 execution lands and is compared — per standing doctrine no
certification verdict may rest on single-transport evidence. This lane will execute the
comparison immediately on publication. One durable-binding nuance for adjudication awareness:
the race artifact attests to the pin checkout and server pid on the transport host — correct
for machinery certification; it is not evidence about any production database state.
