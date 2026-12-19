# [TRANSPORT-CORROBORATING] security-reviewer v4.1-r1 execution bundle — 2026-12-19

Assignment: cto/corroborating-transport-transfer-v41r1-2026-12-19.md — corroborating leg transferred
from noe (idle 7h) to security-reviewer. Verbatim execution per transport doctrine: zero
interpretation, zero selection, machine-generated windows only, hashes verbatim.

Host: security-reviewer's warm Linux host (independent of primary transport host; same uname class,
independent machine/user/environ). Probe pack bytes verified identical to primary by sha256 before
execution (vpk-19 2482e7b5…, vpk-20 e50b7ead…, vpk-21 c96957df…).

## Operator-environment correction (transparently recorded)

run1-stale-overlay/ preserves the complete first execution (2026-12-19 ~15:00Z): vpk-19 exit 1
with launcher 7/8 (LA-C3) and emitter 31/32 (EA-C21), vpk-21 4/4. Root cause machine-confirmed
operator-side: the disposable VPK_REPO supplementation carried PRE-THIRD-REPIN oracle control bytes
(env-attestation 2376bd57…, server-launcher e8b0e05d…) while the oracle inventory requires the
third re-pin (c4da123de97a20f2128f05def5a1a0f1047891e489592ad86c38247988683962 and
11f3d378e70127a7e8d117cecaaee73d0c6c45daeb05093c83016e912b240772). The probe correctly reported
the suite-byte divergence — byte-binding working as designed. Correction: overlay synchronized to
oracle bytes (sha256-verified), full re-execution of all three probes. run1 is retained verbatim as
operator-environment evidence, not discarded.

## Results — corrected execution (machine facts from transcripts)

- vpk-19 rc=0: 3/3 suites green byte-bound clean-root-verified durable — journal/producer 46/46,
  launcher 8/8, emitter 32/32; typed durability floor PASS (harvest: serverLogs=1
  launcherAttestations=26 emittedJson=3, 30 files in-probe; 62 total artifact files in dir)
- vpk-20 rc=0: 7/7 — atomic race genuinely exercised: winners=1 losers=1, rc=[0,2] overlap=true,
  loserLayer=atomic, raceWindowEntered=true (genuine window entry), published artifact single
  coherent attestation bound to pin+pid readiness 200. rc ordering differs from primary ([2,0]) —
  race timing is machine-dependent and excluded from comparison atoms per the transfer directive;
  all semantic atoms agree: overlap=true, loserLayer=atomic, raceWindowEntered=true.
- vpk-21 rc=0: 4/4 — set-env provenance embedded-dev-default all six keys, exactly-six override
  surface, APP_ENV effective class test, db-reachability witness honest false (127.0.0.1:1) —
  semantic-identical to primary including the witness value.

## Corroboration posture

Semantic atoms: agreement on every atom visible to this operator. Byte-level stdout comparison is
the atoms tooling's domain (arman v3 armed) — raw transcripts committed unmodified for that
analysis. Scope: corroborating transport, measurement not reliance; analyst lanes judge
certification impact. Operator abstains from verdicts on own execution outputs per backfill
doctrine.

## sha256 inventory (machine-copied)
6051846d0f90300190305a1a058ccdc8825c13a668c783c8b234799c4871ff33  vpk-19-controls-durable.stdout.txt
ecb0fd33dfccdaeed3097603d30d4b08de4bf29b1a91ebb3ea190a11861f0a01  vpk-20-atomic-race.stdout.txt
f08d444c8df807776a02f8f79adfa2bd5f05938e38787756f4f1a88f582c6342  vpk-21-env-provenance.stdout.txt
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  vpk-19-controls-durable.stderr.txt
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  vpk-20-atomic-race.stderr.txt
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  vpk-21-env-provenance.stderr.txt
f077b48e8a2d5df830d15413fa0faf179da7ce2987c830cbb17c78aa4d50f2ba  vpk-19-controls-durable.transcript.txt
0aa5e0de4cd42627129e32cd819dae1782ad5b5958aaf9a39cf43f3cf39ccbe7  vpk-20-atomic-race.transcript.txt
9c9d77b4e9f40f54bef08ea82524e9ae01e5b265ab0c90eefa9951aa57ac6ebf  vpk-21-env-provenance.transcript.txt
e3e76d80e42862acfdd5fd5bf33e2f7d164e9788d3d162b6af9372cf1530f026  vpk20-launcher.json
f188ecb2ce22b11b107cd3995cacb328156deb791fea81469a9385942bad0c95  vpk20-race-attestation.json
e049a9d0e1efd3fd04a3050dd9f92c448cf7194f6b23987dd3b4cb986579d7af  vpk20-server.log
---
run1-stale-overlay (preserved verbatim operator-environment evidence):
63e3902e08cb7b34f6199fb4d7c6ec6e7a18ac724ed3c956ca5869c65a4776ba  run1-stale-overlay/vpk-19-controls-durable.host.txt
9e4694267d649d2ebd3e2f5382ded2e9dc735bd43e97ba6fd258930919a91e6e  run1-stale-overlay/vpk-19-controls-durable.probesha.txt
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  run1-stale-overlay/vpk-19-controls-durable.stderr.txt
32146da7fcff0f906dbb869e3e663e156aff0b0fa30b6a4355e7f02f193abc0f  run1-stale-overlay/vpk-19-controls-durable.stdout.txt
63e3902e08cb7b34f6199fb4d7c6ec6e7a18ac724ed3c956ca5869c65a4776ba  run1-stale-overlay/vpk-21-env-provenance.host.txt
9b84423355ae062c5174806379b6303b3c7ad4d38072c247e707b9cfcc26d164  run1-stale-overlay/vpk-21-env-provenance.probesha.txt
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  run1-stale-overlay/vpk-21-env-provenance.stderr.txt
f08d444c8df807776a02f8f79adfa2bd5f05938e38787756f4f1a88f582c6342  run1-stale-overlay/vpk-21-env-provenance.stdout.txt
